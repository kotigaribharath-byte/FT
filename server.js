import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { COUNTRIES, getCountryByCode } from './countries.js';
import {
  registerUser,
  loginUser,
  requestOtp,
  verifyOtp,
  normalizePhone,
  createGuestUser,
  getUserBySessionToken,
  deleteSession,
  updateUserProfile,
  changeUserPassword,
  getCategories,
  getTransactions,
  createTransaction,
  deleteTransaction,
  getSummary,
} from './db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.join(__dirname, 'public');
const PORT = Number(process.env.PORT) || 3000;
const SESSION_COOKIE = 'ft_session';

const CONTENT_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml; charset=utf-8',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};

function sendJson(res, status, data, extraHeaders = {}) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    ...extraHeaders,
  });
  res.end(JSON.stringify(data));
}

function parseCookies(req) {
  const header = req.headers.cookie || '';
  const cookies = {};
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = decodeURIComponent(part.slice(idx + 1).trim());
    cookies[key] = val;
  }
  return cookies;
}

function sessionCookieHeader(req, token, maxAgeSeconds = 60 * 60 * 24 * 30) {
  const isHttps = req.headers['x-forwarded-proto'] === 'https';
  const secureFlag = isHttps ? '; Secure' : '';
  return `${SESSION_COOKIE}=${encodeURIComponent(token)}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${maxAgeSeconds}${secureFlag}`;
}

async function readJsonBody(req) {
  // Vercel's Node runtime may pre-parse JSON into req.body.
  if (req.body && typeof req.body === 'object') {
    return req.body;
  }
  if (typeof req.body === 'string') {
    return req.body ? JSON.parse(req.body) : {};
  }

  const chunks = [];
  let totalBytes = 0;

  for await (const chunk of req) {
    totalBytes += chunk.length;
    if (totalBytes > 1_000_000) {
      throw new Error('Request body too large');
    }
    chunks.push(chunk);
  }

  const raw = Buffer.concat(chunks).toString('utf-8');
  return raw ? JSON.parse(raw) : {};
}

function validateProfileFields(countryCode, role) {
  if (!getCountryByCode(countryCode)) {
    return 'Please select a valid country';
  }
  if (role !== 'student' && role !== 'employee') {
    return 'Role must be "student" or "employee"';
  }
  return null;
}

function validateTransactionInput(body) {
  const { type, amount_cents, category_id, description = '', date } = body;

  if (type !== 'income' && type !== 'expense') {
    return 'type must be "income" or "expense"';
  }
  if (!Number.isInteger(amount_cents) || amount_cents <= 0) {
    return 'amount_cents must be a positive integer';
  }
  if (!Number.isInteger(Number(category_id)) || Number(category_id) <= 0) {
    return 'category_id must be a valid category ID';
  }
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return 'date must be in YYYY-MM-DD format';
  }
  if (typeof description !== 'string') {
    return 'description must be a string';
  }
  return null;
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[ch]));
}

async function sendOtpEmail({ to, name, code }) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    if (process.env.VERCEL) {
      throw new Error('Email OTP is not configured yet: add RESEND_API_KEY in Vercel Environment Variables.');
    }
    console.log(`[DEV OTP] Code for ${to}: ${code}`);
    return { delivered: false };
  }

  const from = process.env.RESEND_FROM || 'Finance Tracker <onboarding@resend.dev>';
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from,
      to: [to],
      subject: `${code} is your Finance Tracker login code`,
      html: `
        <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;max-width:460px;margin:0 auto;padding:24px;color:#0f172a;">
          <h2 style="margin:0 0 8px;">Finance Tracker Login Code</h2>
          <p style="margin:0 0 18px;color:#475569;">Hi ${escapeHtml(name)}, use this one-time code to sign in. It expires in 5 minutes.</p>
          <div style="font-size:32px;font-weight:800;letter-spacing:8px;padding:16px 20px;background:#f1f5f9;border-radius:12px;text-align:center;">
            ${code}
          </div>
          <p style="margin:18px 0 0;font-size:12px;color:#94a3b8;">If you didn't request this code, you can safely ignore this email.</p>
        </div>
      `,
    }),
  });

  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    throw new Error(errBody.message || 'Failed to send OTP email via Resend');
  }
  return { delivered: true };
}

/**
 * Handle public authentication & metadata endpoints. Returns true if handled.
 */
async function handleAuthRoutes(req, res, pathname, sessionToken, currentUser) {
  if (req.method === 'GET' && pathname === '/api/countries') {
    sendJson(res, 200, COUNTRIES);
    return true;
  }

  if (req.method === 'GET' && pathname === '/api/auth/me') {
    sendJson(res, 200, { user: currentUser });
    return true;
  }

  if (req.method === 'POST' && pathname === '/api/auth/logout') {
    await deleteSession(sessionToken);
    sendJson(res, 200, { ok: true }, { 'Set-Cookie': sessionCookieHeader(req, '', 0) });
    return true;
  }

  if (req.method === 'POST' && pathname === '/api/auth/register') {
    let body;
    try {
      body = await readJsonBody(req);
    } catch {
      sendJson(res, 400, { error: 'Invalid JSON body' });
      return true;
    }

    const { name = '', username = '', email = '', phone = '', password = '', country_code, role } = body;
    if (name.trim().length < 2) {
      sendJson(res, 400, { error: 'Name must be at least 2 characters' });
      return true;
    }
    if (username.trim().length < 3) {
      sendJson(res, 400, { error: 'Username must be at least 3 characters' });
      return true;
    }
    const cleanEmail = email.trim().toLowerCase();
    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      sendJson(res, 400, { error: 'Enter a valid email address' });
      return true;
    }
    const cleanPhone = normalizePhone(phone);
    if (cleanPhone && !/^\+?\d{7,15}$/.test(cleanPhone)) {
      sendJson(res, 400, { error: 'Enter a valid mobile number (7–15 digits)' });
      return true;
    }
    if (typeof password !== 'string' || password.length < 4) {
      sendJson(res, 400, { error: 'Password must be at least 4 characters' });
      return true;
    }
    const profileErr = validateProfileFields(country_code, role);
    if (profileErr) {
      sendJson(res, 400, { error: profileErr });
      return true;
    }

    try {
      const { user, token } = await registerUser({
        name,
        username,
        email: cleanEmail,
        phone: cleanPhone,
        password,
        countryCode: country_code,
        role,
      });
      sendJson(res, 201, { user }, { 'Set-Cookie': sessionCookieHeader(req, token) });
    } catch (err) {
      sendJson(res, 400, { error: err.message });
    }
    return true;
  }

  if (req.method === 'POST' && pathname === '/api/auth/login') {
    let body;
    try {
      body = await readJsonBody(req);
    } catch {
      sendJson(res, 400, { error: 'Invalid JSON body' });
      return true;
    }

    const identifier = body.identifier ?? body.username ?? '';
    const password = body.password ?? '';
    try {
      const { user, token } = await loginUser({ identifier, password });
      sendJson(res, 200, { user }, { 'Set-Cookie': sessionCookieHeader(req, token) });
    } catch (err) {
      sendJson(res, 401, { error: err.message });
    }
    return true;
  }

  if (req.method === 'POST' && pathname === '/api/auth/otp/send') {
    let body;
    try {
      body = await readJsonBody(req);
    } catch {
      sendJson(res, 400, { error: 'Invalid JSON body' });
      return true;
    }

    const identifier = (body.identifier || '').trim();
    if (!identifier) {
      sendJson(res, 400, { error: 'Enter your email, username, or mobile number first' });
      return true;
    }

    try {
      const result = await requestOtp(identifier);
      const delivery = await sendOtpEmail({
        to: result.email,
        name: result.name,
        code: result.code,
      });

      const payload = {
        delivered: delivery.delivered,
        target: result.maskedEmail,
        cooldown_seconds: result.cooldownSeconds,
        message: delivery.delivered
          ? `OTP sent to ${result.maskedEmail} — check your inbox (valid 5 min)`
          : `Local dev mode: OTP is ${result.code} (set RESEND_API_KEY to email ${result.maskedEmail})`,
      };
      sendJson(res, 200, payload);
    } catch (err) {
      sendJson(res, err.statusCode || 400, { error: err.message });
    }
    return true;
  }

  if (req.method === 'POST' && pathname === '/api/auth/otp/verify') {
    let body;
    try {
      body = await readJsonBody(req);
    } catch {
      sendJson(res, 400, { error: 'Invalid JSON body' });
      return true;
    }

    const identifier = (body.identifier || '').trim();
    const otp = (body.otp || '').trim();
    if (!identifier || !otp) {
      sendJson(res, 400, { error: 'Enter both your username/mobile and the 6-digit OTP' });
      return true;
    }

    try {
      const { user, token } = await verifyOtp({ identifier, otp });
      sendJson(res, 200, { user }, { 'Set-Cookie': sessionCookieHeader(req, token) });
    } catch (err) {
      sendJson(res, 401, { error: err.message });
    }
    return true;
  }

  if (req.method === 'POST' && pathname === '/api/auth/guest') {
    let body;
    try {
      body = await readJsonBody(req);
    } catch {
      sendJson(res, 400, { error: 'Invalid JSON body' });
      return true;
    }

    const { name = 'Guest', country_code = 'IN', role = 'student' } = body;
    const profileErr = validateProfileFields(country_code, role);
    if (profileErr) {
      sendJson(res, 400, { error: profileErr });
      return true;
    }

    const { user, token } = await createGuestUser({
      name,
      countryCode: country_code,
      role,
    });
    sendJson(res, 201, { user }, { 'Set-Cookie': sessionCookieHeader(req, token) });
    return true;
  }

  return false;
}

/**
 * Route all /api/* endpoints. Returns true if handled.
 */
async function handleApi(req, res, url) {
  const { pathname, searchParams } = url;
  const cookies = parseCookies(req);
  const sessionToken = cookies[SESSION_COOKIE];
  const currentUser = await getUserBySessionToken(sessionToken);

  if (await handleAuthRoutes(req, res, pathname, sessionToken, currentUser)) {
    return true;
  }

  if (!pathname.startsWith('/api/')) {
    return false;
  }

  const isProtectedRoute =
    pathname === '/api/profile' ||
    pathname === '/api/profile/password' ||
    pathname === '/api/categories' ||
    pathname === '/api/transactions' ||
    pathname.startsWith('/api/transactions/') ||
    pathname === '/api/summary';

  if (!isProtectedRoute) {
    sendJson(res, 404, { error: `API route not found: ${pathname}` });
    return true;
  }

  if (!currentUser) {
    sendJson(res, 401, { error: 'Please log in or continue as guest first' });
    return true;
  }

  if (req.method === 'PATCH' && pathname === '/api/profile') {
    let body;
    try {
      body = await readJsonBody(req);
    } catch {
      sendJson(res, 400, { error: 'Invalid JSON body' });
      return true;
    }

    const countryCode = body.country_code || currentUser.country_code;
    const role = body.role || currentUser.role;
    const profileErr = validateProfileFields(countryCode, role);
    if (profileErr) {
      sendJson(res, 400, { error: profileErr });
      return true;
    }

    const fields = { countryCode, role };

    if (body.name !== undefined) {
      if (typeof body.name !== 'string' || body.name.trim().length < 2) {
        sendJson(res, 400, { error: 'Name must be at least 2 characters' });
        return true;
      }
      fields.name = body.name;
    }

    if (body.age !== undefined) {
      if (body.age === null || body.age === '') {
        fields.age = null;
      } else {
        const parsedAge = Number(body.age);
        if (!Number.isInteger(parsedAge) || parsedAge < 10 || parsedAge > 120) {
          sendJson(res, 400, { error: 'Age must be a whole number between 10 and 120' });
          return true;
        }
        fields.age = parsedAge;
      }
    }

    if (body.email !== undefined) {
      const cleanEmail = String(body.email).trim().toLowerCase();
      if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        sendJson(res, 400, { error: 'Enter a valid email address' });
        return true;
      }
      fields.email = cleanEmail;
    }

    if (body.phone !== undefined) {
      const cleanPhone = normalizePhone(String(body.phone));
      if (cleanPhone && !/^\+?\d{7,15}$/.test(cleanPhone)) {
        sendJson(res, 400, { error: 'Enter a valid mobile number (7–15 digits)' });
        return true;
      }
      fields.phone = cleanPhone;
    }

    if (body.bio !== undefined) {
      if (typeof body.bio !== 'string' || body.bio.length > 160) {
        sendJson(res, 400, { error: 'Bio must be 160 characters or less' });
        return true;
      }
      fields.bio = body.bio;
    }

    if (body.avatar_url !== undefined) {
      if (body.avatar_url === null || body.avatar_url === '') {
        fields.avatarUrl = null;
      } else if (
        typeof body.avatar_url === 'string' &&
        body.avatar_url.startsWith('data:image/') &&
        body.avatar_url.length <= 450_000
      ) {
        fields.avatarUrl = body.avatar_url;
      } else {
        sendJson(res, 400, { error: 'Invalid or oversized profile photo (max ~300 KB)' });
        return true;
      }
    }

    try {
      const updatedUser = await updateUserProfile(currentUser.id, fields);
      sendJson(res, 200, { user: updatedUser });
    } catch (err) {
      sendJson(res, 400, { error: err.message });
    }
    return true;
  }

  if (req.method === 'POST' && pathname === '/api/profile/password') {
    let body;
    try {
      body = await readJsonBody(req);
    } catch {
      sendJson(res, 400, { error: 'Invalid JSON body' });
      return true;
    }

    const { current_password = '', new_password = '' } = body;
    if (typeof new_password !== 'string' || new_password.length < 4) {
      sendJson(res, 400, { error: 'New password must be at least 4 characters' });
      return true;
    }

    try {
      await changeUserPassword(currentUser.id, {
        currentPassword: current_password,
        newPassword: new_password,
      });
      sendJson(res, 200, { ok: true });
    } catch (err) {
      sendJson(res, 400, { error: err.message });
    }
    return true;
  }

  if (req.method === 'GET' && pathname === '/api/categories') {
    const type = searchParams.get('type') || undefined;
    sendJson(res, 200, await getCategories({ type, role: currentUser.role }));
    return true;
  }

  if (req.method === 'GET' && pathname === '/api/transactions') {
    const type = searchParams.get('type') || undefined;
    const categoryId = searchParams.get('categoryId') || undefined;
    sendJson(res, 200, await getTransactions(currentUser.id, { type, categoryId }));
    return true;
  }

  if (req.method === 'GET' && pathname === '/api/summary') {
    sendJson(res, 200, await getSummary(currentUser.id));
    return true;
  }

  if (req.method === 'POST' && pathname === '/api/transactions') {
    let body;
    try {
      body = await readJsonBody(req);
    } catch {
      sendJson(res, 400, { error: 'Invalid JSON body' });
      return true;
    }

    const validationError = validateTransactionInput(body);
    if (validationError) {
      sendJson(res, 400, { error: validationError });
      return true;
    }

    try {
      const created = await createTransaction(currentUser.id, {
        type: body.type,
        amountCents: body.amount_cents,
        categoryId: body.category_id,
        description: body.description,
        date: body.date,
      });
      sendJson(res, 201, created);
    } catch (err) {
      sendJson(res, 400, { error: err.message });
    }
    return true;
  }

  const deleteMatch = pathname.match(/^\/api\/transactions\/(\d+)$/);
  if (req.method === 'DELETE' && deleteMatch) {
    const deleted = await deleteTransaction(currentUser.id, deleteMatch[1]);
    if (!deleted) {
      sendJson(res, 404, { error: 'Transaction not found' });
      return true;
    }
    sendJson(res, 200, { deleted: true });
    return true;
  }

  sendJson(res, 404, { error: 'API route not found' });
  return true;
}

async function serveStatic(res, pathname) {
  const relativePath = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
  const fullPath = path.resolve(PUBLIC_DIR, relativePath);

  if (!fullPath.startsWith(PUBLIC_DIR + path.sep)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  try {
    const data = await fs.readFile(fullPath);
    const ext = path.extname(fullPath);
    res.writeHead(200, { 'Content-Type': CONTENT_TYPES[ext] || 'application/octet-stream' });
    res.end(data);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not found');
  }
}

export async function requestHandler(req, res) {
  try {
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    const handled = await handleApi(req, res, url);
    if (!handled) {
      await serveStatic(res, url.pathname);
    }
  } catch (err) {
    console.error('Server error:', err);
    sendJson(res, 500, { error: 'Internal server error' });
  }
}

export default requestHandler;

export function createServer() {
  return http.createServer(requestHandler);
}

if (
  !process.env.VERCEL &&
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const server = createServer();
  server.listen(PORT, () => {
    console.log(`Finance Tracker running at http://localhost:${PORT}`);
  });
}

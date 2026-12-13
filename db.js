import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getCountryByCode } from './countries.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const USE_POSTGRES = Boolean(process.env.DATABASE_URL);

let adapter = null;
let initPromise = null;
let cachedCategories = null;

function toPgPlaceholders(sql) {
  let index = 0;
  return sql.replace(/\?/g, () => `$${++index}`);
}

async function createSqliteAdapter() {
  const { DatabaseSync } = await import('node:sqlite');
  const dbPath = process.env.DB_PATH || path.join(__dirname, 'finance.db');
  const sqlite = new DatabaseSync(dbPath);
  sqlite.exec('PRAGMA foreign_keys = ON;');

  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      username TEXT UNIQUE,
      email TEXT,
      phone TEXT,
      age INTEGER,
      bio TEXT,
      avatar_url TEXT,
      password_hash TEXT,
      country_code TEXT NOT NULL DEFAULT 'IN',
      role TEXT NOT NULL DEFAULT 'student' CHECK(role IN ('student', 'employee')),
      is_guest INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS otp_codes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      code TEXT NOT NULL,
      expires_at INTEGER NOT NULL,
      used INTEGER NOT NULL DEFAULT 0,
      attempts INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      type TEXT NOT NULL CHECK(type IN ('income', 'expense')),
      color TEXT NOT NULL DEFAULT '#6366f1',
      audience TEXT NOT NULL DEFAULT 'all' CHECK(audience IN ('all', 'student', 'employee'))
    );

    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      type TEXT NOT NULL CHECK(type IN ('income', 'expense')),
      amount_cents INTEGER NOT NULL CHECK(amount_cents > 0),
      category_id INTEGER NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      date TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (category_id) REFERENCES categories(id)
    );
  `);

  // Safe migrations for existing local finance.db files
  const userCols = sqlite.prepare('PRAGMA table_info(users)').all();
  if (!userCols.some((c) => c.name === 'phone')) {
    sqlite.exec('ALTER TABLE users ADD COLUMN phone TEXT');
  }
  if (!userCols.some((c) => c.name === 'email')) {
    sqlite.exec('ALTER TABLE users ADD COLUMN email TEXT');
  }
  if (!userCols.some((c) => c.name === 'age')) {
    sqlite.exec('ALTER TABLE users ADD COLUMN age INTEGER');
  }
  if (!userCols.some((c) => c.name === 'bio')) {
    sqlite.exec('ALTER TABLE users ADD COLUMN bio TEXT');
  }
  if (!userCols.some((c) => c.name === 'avatar_url')) {
    sqlite.exec('ALTER TABLE users ADD COLUMN avatar_url TEXT');
  }
  sqlite.exec('CREATE UNIQUE INDEX IF NOT EXISTS idx_users_phone ON users(phone) WHERE phone IS NOT NULL');
  sqlite.exec('CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email ON users(email) WHERE email IS NOT NULL');

  const otpCols = sqlite.prepare('PRAGMA table_info(otp_codes)').all();
  if (!otpCols.some((c) => c.name === 'attempts')) {
    sqlite.exec('ALTER TABLE otp_codes ADD COLUMN attempts INTEGER NOT NULL DEFAULT 0');
  }
  if (!otpCols.some((c) => c.name === 'created_at')) {
    sqlite.exec('ALTER TABLE otp_codes ADD COLUMN created_at INTEGER NOT NULL DEFAULT 0');
  }

  const catCols = sqlite.prepare('PRAGMA table_info(categories)').all();
  if (!catCols.some((c) => c.name === 'audience')) {
    sqlite.exec(
      "ALTER TABLE categories ADD COLUMN audience TEXT NOT NULL DEFAULT 'all' CHECK(audience IN ('all', 'student', 'employee'))"
    );
  }
  const txCols = sqlite.prepare('PRAGMA table_info(transactions)').all();
  if (!txCols.some((c) => c.name === 'user_id')) {
    sqlite.exec(
      'ALTER TABLE transactions ADD COLUMN user_id INTEGER REFERENCES users(id) ON DELETE CASCADE'
    );
  }

  return {
    async all(sql, params = []) {
      return sqlite.prepare(sql).all(...params);
    },
    async get(sql, params = []) {
      return sqlite.prepare(sql).get(...params) || null;
    },
    async run(sql, params = []) {
      const info = sqlite.prepare(sql).run(...params);
      return { changes: info.changes };
    },
  };
}

function normalizeDatabaseUrl(raw) {
  if (!raw) return '';
  const match = raw.trim().match(/postgres(?:ql)?:\/\/[^\s'"]+/i);
  return match ? match[0] : raw.trim();
}

async function createPostgresAdapter() {
  const { Pool } = await import('pg');
  const connectionString = normalizeDatabaseUrl(process.env.DATABASE_URL);
  const parsedHost = new URL(connectionString).hostname;
  if (!parsedHost || parsedHost === 'base') {
    throw new Error(`Invalid DATABASE_URL host "${parsedHost}". Paste the full Neon postgresql://... URL.`);
  }
  const isLocal = parsedHost === 'localhost' || parsedHost === '127.0.0.1';

  const pool = new Pool({
    connectionString,
    max: 5,
    ssl: isLocal ? false : { rejectUnauthorized: false },
  });

  return {
    async ensureSchema() {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS users (
          id SERIAL PRIMARY KEY,
          name TEXT NOT NULL,
          username TEXT UNIQUE,
          email TEXT,
          phone TEXT,
          age INTEGER,
          bio TEXT,
          avatar_url TEXT,
          password_hash TEXT,
          country_code TEXT NOT NULL DEFAULT 'IN',
          role TEXT NOT NULL DEFAULT 'student' CHECK(role IN ('student', 'employee')),
          is_guest INTEGER NOT NULL DEFAULT 0,
          created_at TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP::TEXT)
        );

        ALTER TABLE users ADD COLUMN IF NOT EXISTS phone TEXT;
        ALTER TABLE users ADD COLUMN IF NOT EXISTS email TEXT;
        ALTER TABLE users ADD COLUMN IF NOT EXISTS age INTEGER;
        ALTER TABLE users ADD COLUMN IF NOT EXISTS bio TEXT;
        ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar_url TEXT;
        CREATE UNIQUE INDEX IF NOT EXISTS idx_users_phone ON users(phone) WHERE phone IS NOT NULL;
        CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email ON users(email) WHERE email IS NOT NULL;

        CREATE TABLE IF NOT EXISTS sessions (
          token TEXT PRIMARY KEY,
          user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          created_at TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP::TEXT)
        );

        CREATE TABLE IF NOT EXISTS otp_codes (
          id SERIAL PRIMARY KEY,
          user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          code TEXT NOT NULL,
          expires_at BIGINT NOT NULL,
          used INTEGER NOT NULL DEFAULT 0,
          attempts INTEGER NOT NULL DEFAULT 0,
          created_at BIGINT NOT NULL DEFAULT 0
        );

        ALTER TABLE otp_codes ADD COLUMN IF NOT EXISTS attempts INTEGER NOT NULL DEFAULT 0;
        ALTER TABLE otp_codes ADD COLUMN IF NOT EXISTS created_at BIGINT NOT NULL DEFAULT 0;

        CREATE TABLE IF NOT EXISTS categories (
          id SERIAL PRIMARY KEY,
          name TEXT NOT NULL UNIQUE,
          type TEXT NOT NULL CHECK(type IN ('income', 'expense')),
          color TEXT NOT NULL DEFAULT '#6366f1',
          audience TEXT NOT NULL DEFAULT 'all' CHECK(audience IN ('all', 'student', 'employee'))
        );

        CREATE TABLE IF NOT EXISTS transactions (
          id SERIAL PRIMARY KEY,
          user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
          type TEXT NOT NULL CHECK(type IN ('income', 'expense')),
          amount_cents INTEGER NOT NULL CHECK(amount_cents > 0),
          category_id INTEGER NOT NULL REFERENCES categories(id),
          description TEXT NOT NULL DEFAULT '',
          date TEXT NOT NULL,
          created_at TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP::TEXT)
        );
      `);
    },
    async all(sql, params = []) {
      const res = await pool.query(toPgPlaceholders(sql), params);
      return res.rows;
    },
    async get(sql, params = []) {
      const res = await pool.query(toPgPlaceholders(sql), params);
      return res.rows[0] || null;
    },
    async run(sql, params = []) {
      const res = await pool.query(toPgPlaceholders(sql), params);
      return { changes: res.rowCount };
    },
  };
}

const DEFAULT_CATEGORIES = [
  { name: 'Salary', type: 'income', color: '#10b981', audience: 'employee' },
  { name: 'Freelance', type: 'income', color: '#06b6d4', audience: 'employee' },
  { name: 'Other Income', type: 'income', color: '#3b82f6', audience: 'employee' },
  { name: 'Pocket Money', type: 'income', color: '#10b981', audience: 'student' },
  { name: 'Scholarship / Stipend', type: 'income', color: '#06b6d4', audience: 'student' },
  { name: 'Part-Time', type: 'income', color: '#3b82f6', audience: 'student' },
  { name: 'Food', type: 'expense', color: '#f59e0b', audience: 'all' },
  { name: 'Rent', type: 'expense', color: '#ef4444', audience: 'all' },
  { name: 'Transport', type: 'expense', color: '#8b5cf6', audience: 'all' },
  { name: 'Shopping', type: 'expense', color: '#ec4899', audience: 'all' },
  { name: 'Bills', type: 'expense', color: '#f97316', audience: 'all' },
  { name: 'Other Expense', type: 'expense', color: '#64748b', audience: 'all' },
];

async function seedDefaultCategories(instance) {
  const placeholders = DEFAULT_CATEGORIES.map(() => '(?, ?, ?, ?)').join(', ');
  const params = DEFAULT_CATEGORIES.flatMap((c) => [c.name, c.type, c.color, c.audience]);
  await instance.run(
    `
    INSERT INTO categories (name, type, color, audience)
    VALUES ${placeholders}
    ON CONFLICT(name) DO UPDATE SET audience = excluded.audience
  `,
    params
  );
}

async function getDb() {
  if (adapter) return adapter;
  if (!initPromise) {
    initPromise = (async () => {
      if (process.env.VERCEL && !USE_POSTGRES) {
        throw new Error('DATABASE_URL environment variable is not configured on Vercel');
      }
      const instance = USE_POSTGRES
        ? await createPostgresAdapter()
        : await createSqliteAdapter();

      let rows = [];
      let needsSchema = false;
      try {
        const [catRows] = await Promise.all([
          instance.all('SELECT id, name, type, color, audience FROM categories ORDER BY id'),
          instance.get('SELECT phone, email, age, bio, avatar_url FROM users LIMIT 1'),
          instance.get('SELECT attempts, created_at FROM otp_codes LIMIT 1'),
        ]);
        rows = catRows;
      } catch {
        needsSchema = true;
      }

      if (needsSchema || rows.length < DEFAULT_CATEGORIES.length) {
        if (instance.ensureSchema) {
          await instance.ensureSchema();
        }
        if (rows.length < DEFAULT_CATEGORIES.length) {
          await seedDefaultCategories(instance);
          rows = await instance.all(
            'SELECT id, name, type, color, audience FROM categories ORDER BY id'
          );
        }
      }

      cachedCategories = rows.map((row) => ({ ...row, id: Number(row.id) }));
      adapter = instance;
      return adapter;
    })();
  }
  return initPromise;
}

// --- Password & Session Helpers ---

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  const derived = crypto.scryptSync(password, salt, 64);
  const storedKey = Buffer.from(keyHex, 'hex');
  if (derived.length !== storedKey.length) return false;
  return crypto.timingSafeEqual(derived, storedKey);
}

async function createSession(db, userId) {
  const token = crypto.randomBytes(32).toString('hex');
  await db.run('INSERT INTO sessions (token, user_id) VALUES (?, ?)', [token, userId]);
  return token;
}

const OTP_SECRET = process.env.OTP_SECRET || process.env.RESEND_API_KEY || 'ft-local-otp-secret';
const OTP_COOLDOWN_MS = 30 * 1000;
const OTP_MAX_ATTEMPTS = 5;

function hashOtp(userId, code) {
  return crypto.createHmac('sha256', OTP_SECRET).update(`${userId}:${code}`).digest('hex');
}

function maskEmail(email) {
  const [local, domain] = email.split('@');
  if (!domain) return email;
  const visible = local.slice(0, Math.min(2, local.length));
  return `${visible}***@${domain}`;
}

const USER_COLUMNS =
  'id, name, username, email, phone, age, bio, avatar_url, country_code, role, is_guest, created_at';

function formatUserRow(row) {
  if (!row) return null;
  return {
    id: Number(row.id),
    name: row.name,
    username: row.username,
    email: row.email || null,
    phone: row.phone || null,
    age: row.age !== null && row.age !== undefined ? Number(row.age) : null,
    bio: row.bio || '',
    avatar_url: row.avatar_url || null,
    country_code: row.country_code,
    country: getCountryByCode(row.country_code),
    role: row.role,
    is_guest: Boolean(row.is_guest),
    created_at: row.created_at || null,
  };
}

export function normalizePhone(raw) {
  if (!raw) return '';
  return raw.trim().replace(/[\s()-]/g, '');
}

async function findUserByIdentifier(db, identifier) {
  const clean = identifier.trim();
  const cleanLower = clean.toLowerCase();
  const cleanPhone = normalizePhone(clean);
  return db.get(
    `
    SELECT ${USER_COLUMNS}, password_hash
    FROM users
    WHERE is_guest = 0 AND (LOWER(username) = ? OR LOWER(email) = ? OR phone = ?)
  `,
    [cleanLower, cleanLower, cleanPhone || '__no_phone__']
  );
}

// --- Auth & User Functions ---

export async function registerUser({ name, username, email = '', phone = '', password, countryCode, role }) {
  const db = await getDb();
  const cleanName = name.trim();
  const cleanUsername = username.trim().toLowerCase();
  const cleanEmail = email.trim().toLowerCase() || null;
  const cleanPhone = normalizePhone(phone) || null;

  const existing = await db.get('SELECT id FROM users WHERE username = ?', [cleanUsername]);
  if (existing) {
    throw new Error('Username is already taken');
  }
  if (cleanEmail) {
    const existingEmail = await db.get('SELECT id FROM users WHERE LOWER(email) = ?', [cleanEmail]);
    if (existingEmail) {
      throw new Error('Email address is already registered');
    }
  }
  if (cleanPhone) {
    const existingPhone = await db.get('SELECT id FROM users WHERE phone = ?', [cleanPhone]);
    if (existingPhone) {
      throw new Error('Mobile number is already registered');
    }
  }

  const passwordHash = hashPassword(password);
  const user = await db.get(
    `
    INSERT INTO users (name, username, email, phone, password_hash, country_code, role, is_guest)
    VALUES (?, ?, ?, ?, ?, ?, ?, 0)
    RETURNING ${USER_COLUMNS}
  `,
    [cleanName, cleanUsername, cleanEmail, cleanPhone, passwordHash, countryCode, role]
  );

  const token = await createSession(db, user.id);
  return { user: formatUserRow(user), token };
}

export async function loginUser({ identifier, password }) {
  const db = await getDb();
  const user = await findUserByIdentifier(db, identifier);

  if (!user) {
    throw new Error('User does not exist. Please check your email/username/mobile or register.');
  }
  if (!verifyPassword(password, user.password_hash)) {
    throw new Error('Incorrect password. Please try again.');
  }

  const token = await createSession(db, user.id);
  return { user: formatUserRow(user), token };
}

export async function requestOtp(identifier) {
  const db = await getDb();
  const user = await findUserByIdentifier(db, identifier);
  if (!user) {
    throw new Error('No account found for that email, username, or mobile number.');
  }
  if (!user.email) {
    throw new Error('This account has no email address. Register with an email to use Email OTP.');
  }

  const now = Date.now();
  const latest = await db.get(
    'SELECT created_at FROM otp_codes WHERE user_id = ? ORDER BY id DESC LIMIT 1',
    [user.id]
  );
  if (latest && now - Number(latest.created_at) < OTP_COOLDOWN_MS) {
    const waitSec = Math.ceil((OTP_COOLDOWN_MS - (now - Number(latest.created_at))) / 1000);
    const err = new Error(`Please wait ${waitSec}s before requesting another OTP.`);
    err.statusCode = 429;
    err.retryAfterSeconds = waitSec;
    throw err;
  }

  const code = String(crypto.randomInt(100000, 1000000));
  const codeHash = hashOtp(user.id, code);
  const expiresAt = now + 5 * 60 * 1000;

  await db.run('UPDATE otp_codes SET used = 1 WHERE user_id = ? AND used = 0', [user.id]);
  await db.run(
    'INSERT INTO otp_codes (user_id, code, expires_at, used, attempts, created_at) VALUES (?, ?, ?, 0, 0, ?)',
    [user.id, codeHash, expiresAt, now]
  );

  return {
    code,
    name: user.name,
    email: user.email,
    maskedEmail: maskEmail(user.email),
    cooldownSeconds: OTP_COOLDOWN_MS / 1000,
  };
}

export async function verifyOtp({ identifier, otp }) {
  const db = await getDb();
  const user = await findUserByIdentifier(db, identifier);
  if (!user) {
    throw new Error('No account found for that email, username, or mobile number.');
  }

  const record = await db.get(
    'SELECT id, code, expires_at, attempts FROM otp_codes WHERE user_id = ? AND used = 0 ORDER BY id DESC LIMIT 1',
    [user.id]
  );

  if (!record) {
    throw new Error('No active OTP found. Please request a new OTP.');
  }
  if (Date.now() > Number(record.expires_at)) {
    await db.run('UPDATE otp_codes SET used = 1 WHERE id = ?', [record.id]);
    throw new Error('OTP expired. Please request a new one.');
  }

  const attempts = Number(record.attempts || 0);
  if (attempts >= OTP_MAX_ATTEMPTS) {
    await db.run('UPDATE otp_codes SET used = 1 WHERE id = ?', [record.id]);
    throw new Error('Too many wrong attempts. Please request a new OTP.');
  }

  const submittedHash = Buffer.from(hashOtp(user.id, otp.trim()), 'hex');
  const storedHash = Buffer.from(record.code, 'hex');
  const isValid =
    submittedHash.length === storedHash.length &&
    crypto.timingSafeEqual(submittedHash, storedHash);

  if (!isValid) {
    const nextAttempts = attempts + 1;
    if (nextAttempts >= OTP_MAX_ATTEMPTS) {
      await db.run('UPDATE otp_codes SET attempts = ?, used = 1 WHERE id = ?', [
        nextAttempts,
        record.id,
      ]);
      throw new Error('Too many wrong attempts. Please request a new OTP.');
    }
    await db.run('UPDATE otp_codes SET attempts = ? WHERE id = ?', [nextAttempts, record.id]);
    const left = OTP_MAX_ATTEMPTS - nextAttempts;
    throw new Error(`Invalid OTP code (${left} ${left === 1 ? 'attempt' : 'attempts'} left).`);
  }

  await db.run('UPDATE otp_codes SET used = 1 WHERE id = ?', [record.id]);
  const token = await createSession(db, user.id);
  return { user: formatUserRow(user), token };
}

export async function createGuestUser({ name = 'Guest', countryCode, role }) {
  const db = await getDb();
  const cleanName = name.trim() || 'Guest';
  const user = await db.get(
    `
    INSERT INTO users (name, username, password_hash, country_code, role, is_guest)
    VALUES (?, NULL, NULL, ?, ?, 1)
    RETURNING ${USER_COLUMNS}
  `,
    [cleanName, countryCode, role]
  );

  const token = await createSession(db, user.id);
  return { user: formatUserRow(user), token };
}

export async function getUserBySessionToken(token) {
  if (!token) return null;
  const db = await getDb();
  const row = await db.get(
    `
    SELECT
      u.id, u.name, u.username, u.email, u.phone, u.age, u.bio, u.avatar_url,
      u.country_code, u.role, u.is_guest, u.created_at
    FROM sessions s
    JOIN users u ON u.id = s.user_id
    WHERE s.token = ?
  `,
    [token]
  );
  return formatUserRow(row);
}

export async function deleteSession(token) {
  if (!token) return;
  const db = await getDb();
  await db.run('DELETE FROM sessions WHERE token = ?', [token]);
}

export async function updateUserProfile(userId, fields) {
  const db = await getDb();
  const current = await db.get(`SELECT ${USER_COLUMNS} FROM users WHERE id = ?`, [userId]);
  if (!current) {
    throw new Error('User not found');
  }

  const nextName = fields.name !== undefined ? fields.name.trim() : current.name;
  const nextCountry = fields.countryCode !== undefined ? fields.countryCode : current.country_code;
  const nextRole = fields.role !== undefined ? fields.role : current.role;
  const nextAge = fields.age !== undefined ? fields.age : current.age;
  const nextBio = fields.bio !== undefined ? fields.bio.trim() : (current.bio || '');
  const nextAvatar = fields.avatarUrl !== undefined ? fields.avatarUrl : current.avatar_url;
  const nextEmail =
    fields.email !== undefined ? (fields.email.trim().toLowerCase() || null) : current.email;
  const nextPhone =
    fields.phone !== undefined ? (normalizePhone(fields.phone) || null) : current.phone;

  if (nextEmail) {
    const emailConflict = await db.get(
      'SELECT id FROM users WHERE LOWER(email) = ? AND id != ?',
      [nextEmail, userId]
    );
    if (emailConflict) {
      throw new Error('Email address is already used by another account');
    }
  }
  if (nextPhone) {
    const phoneConflict = await db.get(
      'SELECT id FROM users WHERE phone = ? AND id != ?',
      [nextPhone, userId]
    );
    if (phoneConflict) {
      throw new Error('Mobile number is already used by another account');
    }
  }

  await db.run(
    `
    UPDATE users
    SET name = ?, email = ?, phone = ?, age = ?, bio = ?, avatar_url = ?, country_code = ?, role = ?
    WHERE id = ?
  `,
    [nextName, nextEmail, nextPhone, nextAge, nextBio, nextAvatar, nextCountry, nextRole, userId]
  );

  const row = await db.get(`SELECT ${USER_COLUMNS} FROM users WHERE id = ?`, [userId]);
  return formatUserRow(row);
}

export async function changeUserPassword(userId, { currentPassword, newPassword }) {
  const db = await getDb();
  const user = await db.get(
    'SELECT id, is_guest, password_hash FROM users WHERE id = ?',
    [userId]
  );
  if (!user || user.is_guest) {
    throw new Error('Guest accounts do not have a password.');
  }
  if (!verifyPassword(currentPassword, user.password_hash)) {
    throw new Error('Current password is incorrect.');
  }
  const nextHash = hashPassword(newPassword);
  await db.run('UPDATE users SET password_hash = ? WHERE id = ?', [nextHash, userId]);
}

// --- Category & Transaction Functions ---

export async function getCategories({ type, role } = {}) {
  await getDb();
  return cachedCategories.filter((cat) => {
    if (type && cat.type !== type) return false;
    if ((role === 'student' || role === 'employee') && cat.audience !== 'all' && cat.audience !== role) {
      return false;
    }
    return true;
  });
}

const TRANSACTION_SELECT = `
  SELECT
    t.id,
    t.type,
    t.amount_cents,
    t.category_id,
    c.name AS category_name,
    c.color AS category_color,
    t.description,
    t.date,
    t.created_at
  FROM transactions t
  JOIN categories c ON c.id = t.category_id
`;

export async function getTransactions(userId, { type, categoryId } = {}) {
  const db = await getDb();
  const conditions = ['t.user_id = ?'];
  const params = [userId];

  if (type) {
    conditions.push('t.type = ?');
    params.push(type);
  }
  if (categoryId) {
    conditions.push('t.category_id = ?');
    params.push(Number(categoryId));
  }

  return db.all(
    `${TRANSACTION_SELECT} WHERE ${conditions.join(' AND ')} ORDER BY t.date DESC, t.id DESC`,
    params
  );
}

export async function createTransaction(userId, { type, amountCents, categoryId, description = '', date }) {
  const db = await getDb();
  const category = cachedCategories.find((c) => c.id === Number(categoryId));

  if (!category) {
    throw new Error('Category not found');
  }
  if (category.type !== type) {
    throw new Error(`Category belongs to ${category.type}, not ${type}`);
  }

  const inserted = await db.get(
    `
    INSERT INTO transactions (user_id, type, amount_cents, category_id, description, date)
    VALUES (?, ?, ?, ?, ?, ?)
    RETURNING id, type, amount_cents, category_id, description, date, created_at
  `,
    [userId, type, amountCents, category.id, description.trim(), date]
  );

  return {
    ...inserted,
    id: Number(inserted.id),
    amount_cents: Number(inserted.amount_cents),
    category_id: Number(inserted.category_id),
    category_name: category.name,
    category_color: category.color,
  };
}

export async function deleteTransaction(userId, id) {
  const db = await getDb();
  const result = await db.run('DELETE FROM transactions WHERE id = ? AND user_id = ?', [
    Number(id),
    userId,
  ]);
  return result.changes > 0;
}

export async function getSummary(userId) {
  const db = await getDb();
  const [totals, byCategory] = await Promise.all([
    db.get(
      `
      SELECT
        COALESCE(SUM(CASE WHEN type = 'income' THEN amount_cents ELSE 0 END), 0) AS income_cents,
        COALESCE(SUM(CASE WHEN type = 'expense' THEN amount_cents ELSE 0 END), 0) AS expense_cents
      FROM transactions
      WHERE user_id = ?
    `,
      [userId]
    ),
    db.all(
      `
      SELECT
        c.id,
        c.name,
        c.type,
        c.color,
        COALESCE(SUM(t.amount_cents), 0) AS total_cents
      FROM categories c
      JOIN transactions t ON t.category_id = c.id AND t.user_id = ?
      GROUP BY c.id, c.name, c.type, c.color
      HAVING COALESCE(SUM(t.amount_cents), 0) > 0
      ORDER BY total_cents DESC
    `,
      [userId]
    ),
  ]);

  const incomeCents = Number(totals?.income_cents || 0);
  const expenseCents = Number(totals?.expense_cents || 0);

  return {
    income_cents: incomeCents,
    expense_cents: expenseCents,
    balance_cents: incomeCents - expenseCents,
    by_category: byCategory.map((row) => ({
      ...row,
      id: Number(row.id),
      total_cents: Number(row.total_cents),
    })),
  };
}

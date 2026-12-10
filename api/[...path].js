import { requestHandler } from '../server.js';

export default function handler(req, res) {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);

  if (url.pathname.includes('[...path]')) {
    const queryPath =
      req.query?.path ??
      req.query?.['...path'] ??
      url.searchParams.get('path') ??
      url.searchParams.get('...path');

    if (queryPath) {
      const segments = Array.isArray(queryPath)
        ? queryPath.join('/')
        : String(queryPath).replace(/^\/+/, '');
      url.searchParams.delete('path');
      url.searchParams.delete('...path');
      const qs = url.searchParams.toString();
      req.url = `/api/${segments}${qs ? `?${qs}` : ''}`;
    } else if (req.headers['x-vercel-original-url']) {
      req.url = req.headers['x-vercel-original-url'];
    } else if (req.headers['x-now-route-matches']) {
      const matchParams = new URLSearchParams(req.headers['x-now-route-matches']);
      const matched = matchParams.get('1');
      if (matched) {
        req.url = `/api/${matched.replace(/^\/+/, '')}`;
      }
    }
  }

  return requestHandler(req, res);
}

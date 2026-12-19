/**
 * server.js - Flip 7 web server. Zero npm dependencies (Node 22 built-ins only).
 *
 * The app runs entirely on the phone, so the server only serves the files in
 * site/ plus a health check:
 *
 *   GET /healthz   liveness check for Fly -> { ok: true }
 *   GET /*         static files from site/ (unknown pages fall back to the app)
 *
 * Security (see docs/SECURITY.md):
 *   - files are served from a fixed allow-list built at start-up, so a URL can
 *     never reach anything outside site/ (no path traversal)
 *   - strict Content-Security-Policy and other security headers on every response
 *   - only GET and HEAD are accepted; request header and body timeouts are short
 */
import http from 'node:http';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'site');

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json',
  '.txt': 'text/plain; charset=utf-8',
};

export const SECURITY_HEADERS = {
  'Content-Security-Policy': [
    "default-src 'self'", "script-src 'self'", "style-src 'self' 'unsafe-inline'", "img-src 'self' data:",
    "font-src 'self'", "connect-src 'none'", "manifest-src 'self'", "media-src 'self' blob:", "object-src 'none'",
    "base-uri 'none'", "form-action 'none'", "frame-ancestors 'none'",
  ].join('; '),
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'X-Frame-Options': 'DENY',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Resource-Policy': 'same-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  'Strict-Transport-Security': 'max-age=31536000',
};

/** Load every servable file under site/ into memory once. Only these paths can ever be served. */
function loadStatic(dir, base = '') {
  const files = new Map();
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name);
    const rel = `${base}/${name}`;
    if (statSync(full).isDirectory()) { for (const [k, v] of loadStatic(full, rel)) files.set(k, v); continue; }
    const type = MIME[path.extname(name)];
    if (!type) continue;
    const body = readFileSync(full);
    files.set(rel, { body, type, etag: `"${createHash('sha1').update(body).digest('hex').slice(0, 16)}"` });
  }
  return files;
}

/** Build the server. Exported so tests can run it on a random port. */
export function createApp() {
  const files = loadStatic(ROOT);

  function reply(res, status, type, body, extra = {}) {
    res.writeHead(status, { ...SECURITY_HEADERS, 'Content-Type': type, 'Cache-Control': 'no-store', ...extra });
    res.end(body);
  }

  const server = http.createServer((req, res) => {
    let url;
    try { url = new URL(req.url, 'http://local'); } catch { return reply(res, 400, 'text/plain', 'Bad address'); }
    if (req.method !== 'GET' && req.method !== 'HEAD') return reply(res, 405, 'text/plain', 'Not allowed', { Allow: 'GET, HEAD' });
    if (url.pathname === '/healthz') return reply(res, 200, 'application/json', '{"ok":true}');

    let p = url.pathname === '/' ? '/index.html' : url.pathname;
    let f = files.get(p);
    if (!f && !path.extname(p)) { p = '/index.html'; f = files.get(p); } // unknown page -> the app
    if (!f) return reply(res, 404, 'text/plain', 'Not found');
    const headers = { ...SECURITY_HEADERS, 'Content-Type': f.type, ETag: f.etag,
      // Everything revalidates (cheap 304s) so updates and new icons show up straight away;
      // only fonts, which never change, are cached for a week.
      'Cache-Control': p.endsWith('.woff2') ? 'public, max-age=604800' : 'no-cache' };
    if (req.headers['if-none-match'] === f.etag) { res.writeHead(304, headers); return res.end(); }
    res.writeHead(200, { ...headers, 'Content-Length': f.body.length });
    res.end(req.method === 'HEAD' ? undefined : f.body);
  });
  server.headersTimeout = 15_000;
  server.requestTimeout = 30_000;
  return { server, close() { server.closeAllConnections?.(); server.close(); } };
}

// Run directly: node server/server.js
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const port = Number(process.env.PORT) || 8080;
  // On Fly listen on IPv6 '::' (dual-stack); elsewhere IPv4 is enough.
  const host = process.env.HOST || (process.env.FLY_APP_NAME ? '::' : '0.0.0.0');
  const app = createApp();
  app.server.listen(port, host, () => console.log(`Flip 7 listening on ${host}:${port}`));
  const stop = () => { app.close(); process.exit(0); };
  process.on('SIGTERM', stop);
  process.on('SIGINT', stop);
}

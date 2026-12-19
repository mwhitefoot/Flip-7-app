/**
 * server.js - Flip 7 web server. Zero npm dependencies (Node 22 built-ins only).
 *
 * Serves the app (site/) and the shared-game API:
 *
 *   GET  /healthz                      liveness check for Fly
 *   POST /api/rooms                    { game }        -> 201 { code, game, version }
 *   GET  /api/rooms/:code                              -> 200 { code, game, version, viewers } | 404
 *   POST /api/rooms/:code/ops          { op }          -> 200 { game, version } | 409 stale | 400 invalid
 *   POST /api/rooms/:code/seed         { game }        -> 201 created | 409 already exists
 *   GET  /api/rooms/:code/events       Server-Sent Events: "game" and "viewers"
 *
 * Security (see docs/SECURITY.md):
 *   - static files are served from a fixed allow-list built at start-up (no path traversal)
 *   - strict Content-Security-Policy and other security headers on every response
 *   - JSON only, 32 KB body limit, every game validated by rules.sanitizeGame
 *   - per-IP rate limits, caps on rooms and connections per room and per IP
 *
 * Several machines: Fly may run more than one machine and rooms live in
 * memory. If a room isn't on this machine, we ask the other machines over
 * Fly's private network and use a `fly-replay` header so the proxy re-sends
 * the request to the machine that has it. See findPeerWithRoom().
 */
import http from 'node:http';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolveTxt } from 'node:dns/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { RoomStore, CODE_RE } from './rooms.js';
import { RateLimiter } from './limiter.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'site');
const MAX_BODY = 32 * 1024;
const MAX_STREAMS_PER_IP = 20;
const INTERNAL_PORT = 8081;
const FLY = { app: process.env.FLY_APP_NAME, machine: process.env.FLY_MACHINE_ID };

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json',
};

const SECURITY_HEADERS = {
  'Content-Security-Policy': [
    "default-src 'self'", "script-src 'self'", "style-src 'self' 'unsafe-inline'", "img-src 'self' data:",
    "font-src 'self'", "connect-src 'self'", "manifest-src 'self'", "object-src 'none'", "base-uri 'none'",
    "form-action 'none'", "frame-ancestors 'none'",
  ].join('; '),
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'X-Frame-Options': 'DENY',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Resource-Policy': 'same-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  'Strict-Transport-Security': 'max-age=31536000',
};

/** Load every file under site/ into memory once. Only these paths can ever be served. */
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

/** Build the app. Exported so tests can run it on a random port. */
export function createApp() {
  const files = loadStatic(ROOT);
  const rooms = new RoomStore();
  const limits = new RateLimiter({
    create: { capacity: 10, windowMs: 10 * 60_000 },  // new rooms / seeds
    write: { capacity: 120, windowMs: 60_000 },       // moves
    read: { capacity: 300, windowMs: 60_000 },        // lookups and stream opens
  });
  const streamsPerIp = new Map();

  /** Client IP. Behind Fly the proxy sets Fly-Client-IP; elsewhere use the socket. */
  const ipOf = (req) => (FLY.app && req.headers['fly-client-ip']) || req.socket.remoteAddress || 'unknown';

  function send(res, status, body, extra = {}) {
    const data = typeof body === 'string' ? body : JSON.stringify(body);
    res.writeHead(status, { ...SECURITY_HEADERS, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...extra });
    res.end(data);
  }
  const error = (res, status, code, message, extra) => send(res, status, { error: code, message, ...extra });

  /** Read a JSON body with a size limit. Resolves to the parsed object, or null after replying with an error. */
  function readJson(req, res) {
    return new Promise((resolve) => {
      if (!/^application\/json\b/i.test(req.headers['content-type'] || '')) { error(res, 415, 'invalid', 'Send JSON'); return resolve(null); }
      let size = 0;
      const chunks = [];
      let failed = false;
      req.on('data', (c) => {
        size += c.length;
        if (size > MAX_BODY && !failed) { failed = true; error(res, 413, 'invalid', 'Too much data'); req.destroy(); resolve(null); }
        else if (!failed) chunks.push(c);
      });
      req.on('end', () => {
        if (failed) return;
        try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8'))); } catch { error(res, 400, 'invalid', 'Bad JSON'); resolve(null); }
      });
      req.on('error', () => { if (!failed) { failed = true; resolve(null); } });
    });
  }

  /**
   * Room not on this machine: ask the others over Fly's private network.
   * Returns the machine id that has it, or null. Only used on Fly, and never
   * for a request the proxy has already replayed (prevents loops).
   */
  async function findPeerWithRoom(req, code) {
    if (!FLY.app || !FLY.machine || req.headers['fly-replay-src']) return null;
    let ids = [];
    try {
      const txt = (await resolveTxt(`vms.${FLY.app}.internal`)).flat().join(',');
      ids = txt.split(',').map((s) => s.trim().split(' ')[0]).filter((id) => /^[a-z0-9]+$/.test(id) && id !== FLY.machine);
    } catch { return null; }
    const hits = await Promise.all(ids.map(async (id) => {
      try {
        const r = await fetch(`http://${id}.vm.${FLY.app}.internal:${INTERNAL_PORT}/rooms/${code}`, { signal: AbortSignal.timeout(800) });
        return r.status === 200 ? id : null;
      } catch { return null; }
    }));
    return hits.find(Boolean) || null;
  }

  /** Look up a room here, or replay the request to the machine that has it. Returns room or null (reply sent). */
  async function roomOr404(req, res, code) {
    const room = rooms.get(code);
    if (room) return room;
    const peer = await findPeerWithRoom(req, code);
    if (peer) send(res, 409, { error: 'elsewhere' }, { 'fly-replay': `instance=${peer}` });
    else error(res, 404, 'missing', 'No game with that code');
    return null;
  }

  async function api(req, res, url) {
    const ip = ipOf(req);
    const parts = url.pathname.split('/').filter(Boolean); // ['api','rooms',code?,action?]
    if (parts.length > 4 || parts[1] !== 'rooms') return error(res, 404, 'missing', 'Not found');
    const [, , code, action] = parts;

    // POST /api/rooms - create
    if (!code) {
      if (req.method !== 'POST') return error(res, 405, 'invalid', 'Use POST');
      if (!limits.take('create', ip)) return error(res, 429, 'limited', 'Too many new games, try again in a few minutes');
      const body = await readJson(req, res);
      if (!body) return;
      const room = rooms.create(body.game);
      if (!room) return error(res, 503, 'full', 'The server is busy, try again later');
      if (!room.game.started) { rooms.rooms.delete(room.code); return error(res, 400, 'invalid', 'Deal a game before sharing it'); }
      return send(res, 201, rooms.view(room));
    }
    if (!CODE_RE.test(code)) return error(res, 404, 'missing', 'No game with that code');

    // GET /api/rooms/:code
    if (!action && req.method === 'GET') {
      if (!limits.take('read', ip)) return error(res, 429, 'limited', 'Slow down a little');
      const room = await roomOr404(req, res, code);
      if (room) send(res, 200, rooms.view(room));
      return;
    }

    // POST /api/rooms/:code/ops
    if (action === 'ops' && req.method === 'POST') {
      if (!limits.take('write', ip)) return error(res, 429, 'limited', 'Slow down a little');
      const room = await roomOr404(req, res, code);
      if (!room) return;
      const body = await readJson(req, res);
      if (!body) return;
      const r = rooms.apply(room, body.op);
      if (!r.ok) return error(res, r.error === 'stale' ? 409 : 400, r.error, r.message, { game: room.game, version: room.version });
      return send(res, 200, { game: room.game, version: room.version });
    }

    // POST /api/rooms/:code/seed - recreate after a server restart
    if (action === 'seed' && req.method === 'POST') {
      if (!limits.take('create', ip)) return error(res, 429, 'limited', 'Too many new games, try again in a few minutes');
      if (!rooms.get(code)) {
        const peer = await findPeerWithRoom(req, code);
        if (peer) return send(res, 409, { error: 'elsewhere' }, { 'fly-replay': `instance=${peer}` });
      }
      const body = await readJson(req, res);
      if (!body) return;
      const r = rooms.seed(code, body.game);
      if (!r) return error(res, 503, 'full', 'The server is busy, try again later');
      return send(res, r.created ? 201 : 409, { ...rooms.view(r.room), error: r.created ? undefined : 'exists' });
    }

    // GET /api/rooms/:code/events - live updates
    if (action === 'events' && req.method === 'GET') {
      if (!limits.take('read', ip)) return error(res, 429, 'limited', 'Slow down a little');
      if ((streamsPerIp.get(ip) || 0) >= MAX_STREAMS_PER_IP) return error(res, 429, 'limited', 'Too many open connections');
      const room = await roomOr404(req, res, code);
      if (!room) return;
      res.writeHead(200, { ...SECURITY_HEADERS, 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-store', 'X-Accel-Buffering': 'no', Connection: 'keep-alive' });
      if (!rooms.subscribe(room, res)) { res.end('event: full\ndata: {}\n\n'); return; }
      streamsPerIp.set(ip, (streamsPerIp.get(ip) || 0) + 1);
      res.write(`retry: 3000\nevent: game\ndata: ${JSON.stringify(rooms.view(room))}\n\n`);
      const ping = setInterval(() => res.write(': ping\n\n'), 20_000);
      req.on('close', () => {
        clearInterval(ping);
        rooms.unsubscribe(room, res);
        const n = (streamsPerIp.get(ip) || 1) - 1;
        if (n <= 0) streamsPerIp.delete(ip); else streamsPerIp.set(ip, n);
      });
      return;
    }
    return error(res, 405, 'invalid', 'Not allowed');
  }

  function serveStatic(req, res, url) {
    if (req.method !== 'GET' && req.method !== 'HEAD') return error(res, 405, 'invalid', 'Not allowed');
    let p = url.pathname === '/' ? '/index.html' : url.pathname;
    let f = files.get(p);
    if (!f && !path.extname(p)) { p = '/index.html'; f = files.get(p); } // unknown page -> app
    if (!f) return error(res, 404, 'missing', 'Not found');
    const headers = { ...SECURITY_HEADERS, 'Content-Type': f.type, ETag: f.etag,
      // HTML and manifest always revalidate so updates show up; fonts and icons can be cached.
      'Cache-Control': /\.(woff2|png)$/.test(p) ? 'public, max-age=604800' : 'no-cache' };
    if (req.headers['if-none-match'] === f.etag) { res.writeHead(304, headers); return res.end(); }
    res.writeHead(200, { ...headers, 'Content-Length': f.body.length });
    res.end(req.method === 'HEAD' ? undefined : f.body);
  }

  const server = http.createServer(async (req, res) => {
    let url;
    try { url = new URL(req.url, 'http://local'); } catch { return error(res, 400, 'invalid', 'Bad address'); }
    try {
      if (url.pathname === '/healthz') return send(res, 200, { ok: true, rooms: rooms.size });
      if (url.pathname.startsWith('/api/')) return await api(req, res, url);
      return serveStatic(req, res, url);
    } catch (e) {
      console.error('request failed', e);
      if (!res.headersSent) error(res, 500, 'error', 'Something went wrong');
      else res.end();
    }
  });
  server.headersTimeout = 15_000;
  server.requestTimeout = 30_000;

  /** Private listener for other machines' room lookups (Fly private network only, not exposed publicly). */
  const internal = http.createServer((req, res) => {
    const m = /^\/rooms\/([A-Z0-9]{5})$/.exec(req.url || '');
    res.writeHead(m && rooms.get(m[1]) ? 200 : 404).end();
  });

  return {
    server, internal, rooms,
    close() { rooms.stop(); limits.stop(); server.closeAllConnections?.(); server.close(); internal.close(); },
  };
}

// Run directly: node server/server.js
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const port = Number(process.env.PORT) || 8080;
  const app = createApp();
  // On Fly listen on IPv6 '::' (dual-stack) so the private network can reach us; elsewhere IPv4 is enough.
  const host = process.env.HOST || (FLY.app ? '::' : '0.0.0.0');
  app.server.listen(port, host, () => console.log(`Flip 7 listening on ${host}:${port}`));
  if (FLY.app) app.internal.listen(INTERNAL_PORT, '::');
  const stop = () => { console.log('shutting down'); app.close(); process.exit(0); };
  process.on('SIGTERM', stop);
  process.on('SIGINT', stop);
}

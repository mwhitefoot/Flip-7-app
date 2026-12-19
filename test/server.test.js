/**
 * Server tests: run the real static server on a random port.
 * Run: npm test
 */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../server/server.js';

let app, base;
before(async () => {
  app = createApp();
  await new Promise((r) => app.server.listen(0, '127.0.0.1', r));
  base = `http://127.0.0.1:${app.server.address().port}`;
});
after(() => app.close());

test('serves the app with security headers', async () => {
  const r = await fetch(base + '/');
  assert.equal(r.status, 200);
  assert.match(r.headers.get('content-type'), /text\/html/);
  assert.match(r.headers.get('content-security-policy'), /script-src 'self'/);
  assert.match(r.headers.get('content-security-policy'), /frame-ancestors 'none'/);
  assert.equal(r.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(r.headers.get('x-frame-options'), 'DENY');
});

test('serves every module, font and icon the page needs', async () => {
  const html = await (await fetch(base + '/')).text();
  const css = await (await fetch(base + '/css/app.css')).text();
  // Paths are relative (so the same files also work as a Claude artifact): resolve them like a browser would.
  const refs = [...html.matchAll(/(?:src|href)="([^"#:]+)"/g)].map((m) => new URL(m[1], base + '/').pathname)
    .concat([...css.matchAll(/url\(([^)"]+)\)/g)].map((m) => new URL(m[1], base + '/css/').pathname));
  for (const js of ['app.js', 'store.js', 'rules.js', 'odds.js', 'themes/index.js', 'themes/kit.js', 'themes/christmas.js', 'sound.js', 'fx.js', 'art.js',
    'ui/dom.js', 'ui/theme.js', 'ui/setup.js', 'ui/board.js', 'ui/sheet.js', 'ui/settings.js', 'ui/win.js']) refs.push(`/js/${js}`);
  const manifest = await (await fetch(base + '/manifest.webmanifest')).json();
  for (const i of manifest.icons) refs.push(new URL(i.src, base + '/').pathname);
  assert.ok(refs.length > 15);
  for (const ref of refs) assert.equal((await fetch(base + ref)).status, 200, ref);
});

test('cannot read files outside the site', async () => {
  for (const p of ['/../server/server.js', '/%2e%2e/package.json', '/js/../../package.json', '/server/server.js', '/.git/config']) {
    const text = await (await fetch(base + p)).text();
    assert.ok(!text.includes('createApp') && !text.includes('"scripts"') && !text.includes('[core]'), `leaked ${p}`);
  }
});

test('only GET and HEAD are allowed', async () => {
  assert.equal((await fetch(base + '/', { method: 'POST', body: 'x' })).status, 405);
  assert.equal((await fetch(base + '/', { method: 'HEAD' })).status, 200);
});

test('the old online-play API is gone', async () => {
  const r = await fetch(base + '/api/rooms', { method: 'POST' });
  assert.equal(r.status, 405);
  assert.equal((await fetch(base + '/api/rooms/ABCDE')).status, 200); // falls back to the app page, no API
});

test('ETag revalidation returns 304', async () => {
  const a = await fetch(base + '/js/rules.js');
  const r = await fetch(base + '/js/rules.js', { headers: { 'If-None-Match': a.headers.get('etag') } });
  assert.equal(r.status, 304);
});

test('health check', async () => {
  assert.deepEqual(await (await fetch(base + '/healthz')).json(), { ok: true });
});

/**
 * Integration tests: run the real server on a random port and use its API.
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

const json = (method, path, body) => fetch(base + path, { method, headers: { 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) });
const dealt = { players: [{ n: 'Ann' }, { n: 'Bo' }], target: 200, rounds: [], started: true };
const hand = (o = {}) => ({ nums: [], mods: [], x2: false, bust: false, manual: '', ...o });

test('serves the app with security headers', async () => {
  const r = await fetch(base + '/');
  assert.equal(r.status, 200);
  assert.match(r.headers.get('content-type'), /text\/html/);
  assert.match(r.headers.get('content-security-policy'), /script-src 'self'/);
  assert.equal(r.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(r.headers.get('x-frame-options'), 'DENY');
});

test('cannot read files outside the site', async () => {
  for (const p of ['/../server/server.js', '/%2e%2e/package.json', '/js/../../package.json', '/server/rooms.js']) {
    const r = await fetch(base + p);
    const text = await r.text();
    assert.ok(!text.includes('createApp') && !text.includes('"scripts"'), `leaked ${p}`);
  }
});

test('ETag revalidation returns 304', async () => {
  const a = await fetch(base + '/js/rules.js');
  const r = await fetch(base + '/js/rules.js', { headers: { 'If-None-Match': a.headers.get('etag') } });
  assert.equal(r.status, 304);
});

test('create, read, move, conflict', async () => {
  const c = await json('POST', '/api/rooms', { game: dealt });
  assert.equal(c.status, 201);
  const { code, game } = await c.json();
  assert.match(code, /^[A-Z2-9]{5}$/);
  assert.equal(game.players[0].n, 'Ann');

  const ok = await json('POST', `/api/rooms/${code}/ops`, { op: { t: 'bank', at: 0, entries: [hand({ nums: [5] }), hand({ bust: true })] } });
  assert.equal(ok.status, 200);
  assert.equal((await ok.json()).game.rounds.length, 1);

  const dup = await json('POST', `/api/rooms/${code}/ops`, { op: { t: 'bank', at: 0, entries: [hand(), hand()] } });
  assert.equal(dup.status, 409);
  assert.equal((await dup.json()).error, 'stale');

  const bad = await json('POST', `/api/rooms/${code}/ops`, { op: { t: 'nope' } });
  assert.equal(bad.status, 400);

  const g = await (await fetch(`${base}/api/rooms/${code}`)).json();
  assert.equal(g.game.rounds.length, 1);
});

test('refuses to share an undealt game', async () => {
  const r = await json('POST', '/api/rooms', { game: { players: [] } });
  assert.equal(r.status, 400);
});

test('names are cleaned and colours forced to the palette', async () => {
  const r = await json('POST', '/api/rooms', { game: { ...dealt, players: [{ n: '<img src=x onerror=alert(1)>', c: 'url(javascript:1)' }, { n: 'B' }] } });
  const { game } = await r.json();
  assert.equal(game.players[0].n.length <= 18, true);
  assert.match(game.players[0].c, /^#[0-9a-f]{6}$/);
});

test('rejects non-JSON and oversized bodies', async () => {
  const a = await fetch(base + '/api/rooms', { method: 'POST', body: 'x' });
  assert.equal(a.status, 415);
  const b = await json('POST', '/api/rooms', { game: dealt, pad: 'x'.repeat(40_000) });
  assert.equal(b.status, 413);
});

test('unknown and malformed codes are 404', async () => {
  assert.equal((await fetch(`${base}/api/rooms/ZZZZZ`)).status, 404);
  assert.equal((await fetch(`${base}/api/rooms/abc`)).status, 404);
});

test('seed recreates a lost room once, then reports it exists', async () => {
  const a = await json('POST', '/api/rooms/QWERT/seed', { game: dealt });
  assert.equal(a.status, 201);
  const b = await json('POST', '/api/rooms/QWERT/seed', { game: { ...dealt, players: [{ n: 'X' }, { n: 'Y' }] } });
  assert.equal(b.status, 409);
  assert.equal((await b.json()).game.players[0].n, 'Ann');
});

test('live events stream pushes moves to other phones', async () => {
  const { code } = await (await json('POST', '/api/rooms', { game: dealt })).json();
  const ctrl = new AbortController();
  const res = await fetch(`${base}/api/rooms/${code}/events`, { signal: ctrl.signal });
  assert.match(res.headers.get('content-type'), /text\/event-stream/);
  const reader = res.body.getReader();
  let text = '';
  const readUntil = async (pred) => {
    while (!pred(text)) text += new TextDecoder().decode((await reader.read()).value);
  };
  await readUntil((t) => t.includes('event: game'));
  await json('POST', `/api/rooms/${code}/ops`, { op: { t: 'bank', at: 0, entries: [hand({ nums: [9] }), hand()] } });
  await readUntil((t) => t.includes('"rounds":[[{"nums":[9]'));
  ctrl.abort();
});

test('rate limits room creation', async () => {
  let limited = false;
  for (let i = 0; i < 15; i++) {
    const r = await json('POST', '/api/rooms', { game: dealt });
    if (r.status === 429) { limited = true; break; }
  }
  assert.ok(limited);
});

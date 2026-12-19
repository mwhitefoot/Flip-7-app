/**
 * sync.js - Client for shared game rooms (several phones, one game).
 *
 * How it works
 *   - A room is identified by a 5-character code, e.g. "KT7QM".
 *   - Phones receive the room's game live over Server-Sent Events
 *     (GET /api/rooms/:code/events), which reconnect by themselves.
 *   - Moves are POSTed as ops (see rules.applyOp). The server applies them
 *     with the same rules and broadcasts the new game to every phone.
 *   - The server keeps rooms in memory. If it restarts (Fly stops idle
 *     machines), the first phone to reconnect re-seeds the room from its own
 *     last copy, so a game survives a restart.
 *
 * Every game received from the network is passed through rules.sanitizeGame
 * before the app sees it.
 */
import { sanitizeGame } from './rules.js';

/** Room codes avoid look-alike characters (no 0/O, 1/I/L). */
export const CODE_RE = /^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{5}$/;
export const normaliseCode = (s) => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);

/** POST JSON and return {status, body}. Network failures come back as status 0. */
async function post(url, body) {
  try {
    const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    return { status: res.status, body: await res.json().catch(() => ({})) };
  } catch {
    return { status: 0, body: { message: 'No connection' } };
  }
}

/** Create a room seeded with `game`. Resolves to {code, game} or throws Error(message). */
export async function createRoom(game) {
  const r = await post('/api/rooms', { game });
  if (r.status !== 201) throw new Error(r.body.message || 'Could not create a room');
  return { code: r.body.code, game: sanitizeGame(r.body.game) };
}

/** Look up a room. Resolves to {code, game} or null if it doesn't exist; throws on network errors. */
export async function fetchRoom(code) {
  let res;
  try { res = await fetch(`/api/rooms/${code}`); } catch { throw new Error('No connection'); }
  if (res.status === 404) return null;
  if (!res.ok) throw new Error('Could not reach the room');
  const body = await res.json();
  return { code, game: sanitizeGame(body.game), viewers: body.viewers | 0 };
}

/**
 * A live connection to one room.
 *   onGame(game)        new game state from the server
 *   onStatus(status)    'live' | 'reconnecting' | 'gone'
 *   onViewers(n)        number of phones connected
 *   getBackup()         returns this phone's last copy, used to re-seed
 */
export class RoomLink {
  constructor(code, { onGame, onStatus, onViewers, getBackup }) {
    Object.assign(this, { code, onGame, onStatus, onViewers, getBackup });
    this.es = null;
    this.closed = false;
    this.retry = 0;
    this.timer = 0;
  }

  /** Open the live event stream. */
  connect() {
    if (this.closed) return;
    this.es?.close();
    const es = new EventSource(`/api/rooms/${this.code}/events`);
    this.es = es;
    es.addEventListener('game', (e) => {
      this.retry = 0;
      this.onStatus('live');
      try {
        const msg = JSON.parse(e.data);
        this.onGame(sanitizeGame(msg.game));
        this.onViewers(msg.viewers | 0);
      } catch { /* ignore a malformed message */ }
    });
    es.addEventListener('viewers', (e) => this.onViewers(parseInt(e.data, 10) || 0));
    es.onerror = () => {
      this.onStatus('reconnecting');
      // EventSource retries by itself unless the server refused (e.g. 404 after a restart).
      if (es.readyState === EventSource.CLOSED) this.recover();
    };
  }

  /** The stream was refused: re-seed the room if it vanished, then reconnect with backoff. */
  async recover() {
    clearTimeout(this.timer);
    if (this.closed) return;
    const wait = Math.min(15000, 1000 * 2 ** this.retry++);
    try {
      const room = await fetchRoom(this.code);
      if (!room) {
        const r = await post(`/api/rooms/${this.code}/seed`, { game: this.getBackup() });
        if (r.status !== 201 && r.status !== 409) throw new Error('seed failed');
      }
      this.connect();
    } catch {
      this.timer = setTimeout(() => this.recover(), wait);
    }
  }

  /**
   * Send a move. Resolves to {ok:true, game} or {ok:false, error, message, game?}.
   * error is 'stale' when another phone changed the game first.
   */
  async send(op, retried = false) {
    const r = await post(`/api/rooms/${this.code}/ops`, { op });
    if (r.status === 200) return { ok: true, game: sanitizeGame(r.body.game) };
    if (r.status === 404 && !retried) {
      // Server restarted and lost the room: re-seed it, then retry the move once.
      const s = await post(`/api/rooms/${this.code}/seed`, { game: this.getBackup() });
      if (s.status === 201 || s.status === 409) {
        this.connect();
        return this.send(op, true);
      }
    }
    return {
      ok: false,
      error: r.body.error || (r.status === 0 ? 'offline' : 'error'),
      message: r.body.message || 'Could not reach the room. Check your connection.',
      game: r.body.game ? sanitizeGame(r.body.game) : null,
    };
  }

  /** Stop listening (leaving the room). */
  close() {
    this.closed = true;
    clearTimeout(this.timer);
    this.es?.close();
  }
}

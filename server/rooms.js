/**
 * rooms.js - In-memory store of shared games ("rooms").
 *
 * A room = { code, game, version, touched, subscribers:Set<res> }.
 * Moves are validated and applied with the same reducer the phones use
 * (site/js/rules.js), so the server is the referee for shared games.
 *
 * Rooms live in memory only. Fly stops idle machines, which wipes them; the
 * phones keep their own copy and re-seed the room when they reconnect
 * (see seed() and site/js/sync.js). Idle rooms expire after ROOM_TTL_MS.
 */
import { randomInt } from 'node:crypto';
import { applyOp, sanitizeGame } from '../site/js/rules.js';

export const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const CODE_RE = /^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{5}$/;
const ROOM_TTL_MS = 24 * 60 * 60_000;   // forget a room a day after its last activity
const MAX_ROOMS = 5_000;
const MAX_SUBSCRIBERS = 50;              // phones per room

export class RoomStore {
  constructor() {
    this.rooms = new Map();
    this.sweep = setInterval(() => this.expire(), 10 * 60_000);
    this.sweep.unref();
  }

  get size() { return this.rooms.size; }

  newCode() {
    for (let tries = 0; tries < 50; tries++) {
      let code = '';
      for (let i = 0; i < 5; i++) code += CODE_ALPHABET[randomInt(CODE_ALPHABET.length)];
      if (!this.rooms.has(code)) return code;
    }
    throw new Error('No free room codes');
  }

  /** Create a room from a game. Returns the room, or null when full. */
  create(rawGame) {
    if (this.rooms.size >= MAX_ROOMS) return null;
    const code = this.newCode();
    return this.put(code, rawGame);
  }

  /**
   * Re-create a room that this server lost (e.g. after a restart), using a
   * phone's copy. Only allowed when the code is free.
   * @returns {{room, created:boolean}|null}
   */
  seed(code, rawGame) {
    const existing = this.rooms.get(code);
    if (existing) return { room: existing, created: false };
    if (this.rooms.size >= MAX_ROOMS) return null;
    return { room: this.put(code, rawGame), created: true };
  }

  put(code, rawGame) {
    const room = { code, game: sanitizeGame(rawGame), version: 1, touched: Date.now(), subscribers: new Set() };
    this.rooms.set(code, room);
    return room;
  }

  get(code) { return this.rooms.get(code) || null; }

  /** Apply a move and broadcast it. Returns the applyOp result. */
  apply(room, op) {
    const r = applyOp(room.game, op);
    if (!r.ok) return r;
    room.game = r.game;
    room.version += 1;
    room.touched = Date.now();
    this.broadcast(room, 'game', JSON.stringify(this.view(room)));
    return r;
  }

  /** What phones receive about a room. */
  view(room) {
    return { code: room.code, version: room.version, viewers: room.subscribers.size, game: room.game };
  }

  /** Attach a Server-Sent Events response. Returns false if the room is full. */
  subscribe(room, res) {
    if (room.subscribers.size >= MAX_SUBSCRIBERS) return false;
    room.subscribers.add(res);
    room.touched = Date.now();
    this.broadcast(room, 'viewers', String(room.subscribers.size));
    return true;
  }

  unsubscribe(room, res) {
    room.subscribers.delete(res);
    this.broadcast(room, 'viewers', String(room.subscribers.size));
  }

  broadcast(room, event, data) {
    for (const res of room.subscribers) res.write(`event: ${event}\ndata: ${data}\n\n`);
  }

  /** Drop rooms nobody has touched for a day and nobody is watching. */
  expire() {
    const cutoff = Date.now() - ROOM_TTL_MS;
    for (const [code, room] of this.rooms) {
      if (room.touched < cutoff && room.subscribers.size === 0) this.rooms.delete(code);
    }
  }

  stop() { clearInterval(this.sweep); }
}

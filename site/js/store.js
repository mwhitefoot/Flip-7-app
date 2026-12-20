/**
 * store.js - The app's state, saved on this phone, and the one way to change the game.
 *
 *   S.game    the game (see rules.js for its shape). Only changes through dispatch(op).
 *   S.prefs   this phone's settings: mute, skin (theme id), odds (show the odds
 *             helper), track (odds count earlier rounds until a reshuffle),
 *             anim (characters move; faces change either way)
 *   S.draft   the round being scored: { e: Entry[], cur: index|'rev', edit: roundIndex|null, at }
 *
 * Views call dispatch(); subscribers (app.js) re-render and play effects.
 * Everything is kept in localStorage under STORE_KEY on this phone only:
 * nothing is ever sent anywhere (see docs/PRIVACY.md). Data read back is
 * always re-validated with rules.sanitizeGame / sanitizeEntry.
 */
import * as R from './rules.js';

export const STORE_KEY = 'flip7.v4';
/** Keys used by earlier versions; read once to migrate, removed by wipe(). */
const OLD_KEYS = ['flip7.v3', 'flip7v2', 'flip7'];

export const S = {
  game: R.newGame(),
  prefs: { mute: false, skin: 'cats', odds: false, track: true, anim: true },
  draft: null,
};

const listeners = new Set();
/** Run fn({prev, game, op}) after every accepted move. */
export const subscribe = (fn) => listeners.add(fn);

export function save() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify({ G: S.game, local: { ...S.prefs, draft: S.draft } })); } catch { /* private mode or full */ }
}

/** Load and validate saved state, migrating earlier versions. */
export function load(isTheme) {
  let raw = null;
  for (const key of [STORE_KEY, 'flip7.v3']) {
    try { raw = JSON.parse(localStorage.getItem(key)); } catch { raw = null; }
    if (raw && raw.G) break;
  }
  if (!raw || !raw.G) {
    try { // the single-file versions stored the game at the top level
      const v2 = JSON.parse(localStorage.getItem('flip7v2'));
      if (v2 && v2.players) raw = { G: v2, local: { mute: v2.mute } };
    } catch { /* ignore */ }
  }
  if (!raw || !raw.G) return;
  const l = raw.local || {};
  S.game = R.sanitizeGame(raw.G);
  S.prefs = {
    mute: l.mute === true,
    skin: isTheme(l.skin) ? l.skin : 'cats',
    odds: l.odds === true,
    track: l.track !== false,
    anim: l.anim !== false,
  };
  const d = l.draft;
  if (d && Array.isArray(d.e) && d.e.length === S.game.players.length && S.game.started) {
    S.draft = {
      e: d.e.map(R.sanitizeEntry),
      cur: d.cur === 'rev' ? 'rev' : Math.max(0, Math.min(S.game.players.length - 1, d.cur | 0)),
      edit: Number.isInteger(d.edit) && d.edit < S.game.rounds.length ? d.edit : null,
      at: S.game.rounds.length,
    };
  }
}

/**
 * Apply a move with the shared rules. Notifies subscribers on success.
 * @returns {{ok:boolean, message?:string}}
 */
export function dispatch(op) {
  const r = R.applyOp(S.game, op);
  if (!r.ok) return r;
  const prev = S.game;
  S.game = r.game;
  save();
  listeners.forEach((fn) => fn({ prev, game: S.game, op }));
  return r;
}

/** Change a setting and save it. */
export function setPref(key, value) { S.prefs[key] = value; save(); }

/** Replace the round being scored (null to clear) and save it. */
export function setDraft(d) { S.draft = d; save(); }

/** Edit players and target on the setup screen, before the game is dealt. */
export function editSetup(fn) { fn(S.game); S.game = R.sanitizeGame({ ...S.game, started: false }); save(); }

/** Start over with no players or scores (settings are kept). */
export function resetGame() { S.game = R.newGame(); S.draft = null; save(); }

/** Privacy: remove everything this app has stored on this phone, including old versions' data. */
export function wipe() {
  for (const k of [STORE_KEY, ...OLD_KEYS]) { try { localStorage.removeItem(k); } catch { /* ignore */ } }
  S.game = R.newGame();
  S.prefs = { mute: false, skin: 'cats', odds: false, track: true, anim: true };
  S.draft = null;
}

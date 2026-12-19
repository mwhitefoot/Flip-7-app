/**
 * rules.js - Flip 7 scoring rules, validation and the game-state reducer.
 *
 * This module is the single source of truth for the game. It is pure (no DOM,
 * no I/O), so the app (site/js/app.js) and the tests (test/rules.test.js) use
 * exactly the same code.
 *
 * Game state shape (plain JSON, safe to store and send):
 *   {
 *     players: [{ n: "Matt", c: "#ff7a3d" }],   // name, colour from COLORS
 *     target:  200,                              // one of TARGETS
 *     rounds:  [[Entry, Entry, ...], ...],       // one Entry per player per round
 *     started: true,                             // false = still on the setup screen
 *     done:    false,                            // true once someone has won
 *     deckFrom: 0                                // round the current deck started (odds helper, see odds.js)
 *   }
 *
 * Entry (one player's hand in one round):
 *   { nums: [3,7,11], mods: [4], x2: false, bust: false, manual: "",
 *     acts: { freeze: 0, flip3: 0, second: 1 }, bustOn: null, dupes: [7] }
 *   manual: "" = scored from cards; a digit string = score typed in directly.
 *   The last three never change the score. They record cards that left the
 *   deck without scoring, so the odds helper can count them (odds.js):
 *   acts    action cards that ended up in front of this player this round
 *   bustOn  the duplicate number that bust them (null if not known or no bust)
 *   dupes   duplicate numbers they threw away by using a Second Chance
 */

/** Number cards run 0..12. */
export const MAX_CARD = 12;
/** Score modifier cards (+2 .. +10). */
export const MODIFIERS = [2, 4, 6, 8, 10];
/** Bonus for holding seven different number cards. */
export const FLIP7_BONUS = 15;
/** Cards needed for a Flip 7 (the round ends immediately). */
export const FLIP7_CARDS = 7;
/** Allowed win targets; 200 is the official rule. */
export const TARGETS = [100, 150, 200, 250, 300];
/** Action cards: three copies of each. Keys are what Entry.acts stores. */
export const ACTIONS = { freeze: 'Freeze', flip3: 'Flip Three', second: 'Second Chance' };
export const ACTION_COPIES = 3;
/** Player colours. Only these are accepted, so a colour is always safe to put in CSS. */
export const COLORS = ['#ff7a3d', '#4d8cf5', '#9b6cf0', '#20b487', '#ef4a8a', '#e8a400', '#18a6c0', '#7d8c2a', '#c0563e', '#5a6bd8', '#d65ab4', '#3e9e5a'];

export const LIMITS = { players: 12, name: 18, rounds: 300, manual: 999 };

/** A fresh, empty hand. */
export const blankEntry = () => ({ nums: [], mods: [], x2: false, bust: false, manual: '', acts: { freeze: 0, flip3: 0, second: 0 }, bustOn: null, dupes: [] });

/** A fresh game with no players. */
export const newGame = () => ({ players: [], target: 200, rounds: [], started: false, done: false, deckFrom: 0 });

/** True when the score was typed in rather than built from cards. */
export const isTyped = (e) => e.manual !== '' && e.manual != null;

/** True when the player went bust (typed scores are never busts). */
export const isBust = (e) => !isTyped(e) && !!e.bust;

/** True when the player made a Flip 7. */
export const isFlip7 = (e) => !isTyped(e) && !e.bust && e.nums.length === FLIP7_CARDS;

/**
 * Score one hand using the official rules:
 *   bust            -> 0
 *   otherwise       -> (sum of number cards) x2 if the x2 card is held
 *                      + modifier cards (not doubled)
 *                      + 15 for a Flip 7 (not doubled)
 */
export function scoreEntry(e) {
  if (isTyped(e)) return clampInt(e.manual, 0, LIMITS.manual);
  if (e.bust) return 0;
  const sum = e.nums.reduce((a, b) => a + b, 0);
  const mods = e.mods.reduce((a, b) => a + b, 0);
  return sum * (e.x2 ? 2 : 1) + mods + (e.nums.length === FLIP7_CARDS ? FLIP7_BONUS : 0);
}

/** Running totals per player, optionally only counting the first `upto` rounds. */
export function totals(game, upto = game.rounds.length) {
  return game.players.map((_, i) =>
    game.rounds.slice(0, upto).reduce((sum, round) => sum + (round[i] ? scoreEntry(round[i]) : 0), 0));
}

/**
 * Who has won? Checked at the end of a round.
 * @returns {number} player index, -1 if nobody has reached the target,
 *                   or -2 if the top players are tied (the rules say play on).
 */
export function winnerIndex(game) {
  if (!game.players.length) return -1;
  const t = totals(game);
  const max = Math.max(...t);
  if (max < game.target) return -1;
  const leaders = t.flatMap((v, i) => (v === max ? [i] : []));
  return leaders.length === 1 ? leaders[0] : -2;
}

/** Who deals round k (0-based): the deal passes left each round. */
export const dealerOf = (game, k) => game.players[k % Math.max(1, game.players.length)];

/* ------------------------------------------------------------------ */
/* Validation: everything from storage or the network passes through  */
/* these, so bad data is dropped or corrected, never trusted.         */
/* ------------------------------------------------------------------ */

function clampInt(v, lo, hi) {
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : lo;
}

/** Clean one hand. Never throws; unknown or invalid fields are dropped. */
export function sanitizeEntry(raw) {
  const e = blankEntry();
  if (!raw || typeof raw !== 'object') return e;
  if (Array.isArray(raw.nums)) {
    for (const n of raw.nums) {
      if (Number.isInteger(n) && n >= 0 && n <= MAX_CARD && !e.nums.includes(n) && e.nums.length < FLIP7_CARDS) e.nums.push(n);
    }
  }
  if (Array.isArray(raw.mods)) {
    for (const m of raw.mods) if (MODIFIERS.includes(m) && !e.mods.includes(m)) e.mods.push(m);
  }
  e.x2 = raw.x2 === true;
  e.bust = raw.bust === true;
  if (raw.acts && typeof raw.acts === 'object') {
    for (const k of Object.keys(ACTIONS)) e.acts[k] = clampInt(raw.acts[k], 0, ACTION_COPIES);
  }
  const card = (n) => Number.isInteger(n) && n >= 0 && n <= MAX_CARD;
  // A duplicate always matches a card the player holds.
  if (e.bust && card(raw.bustOn) && e.nums.includes(raw.bustOn)) e.bustOn = raw.bustOn;
  if (Array.isArray(raw.dupes)) {
    for (const n of raw.dupes) if (card(n) && e.nums.includes(n) && e.dupes.length < e.acts.second) e.dupes.push(n);
  }
  if (raw.manual !== '' && raw.manual != null && /^\s*\d{1,4}\s*$/.test(String(raw.manual))) {
    e.manual = String(clampInt(raw.manual, 0, LIMITS.manual));
  }
  return e;
}

/** Clean a player name: strip control characters, collapse spaces, cap length. */
export function cleanName(s) {
  return String(s ?? '').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069]/g, '')
    .replace(/\s+/g, ' ').trim().slice(0, LIMITS.name);
}

/** Clean the player list. Colours must come from COLORS; missing ones are assigned. */
export function sanitizePlayers(raw) {
  if (!Array.isArray(raw)) return [];
  const out = [];
  for (const p of raw.slice(0, LIMITS.players)) {
    const n = cleanName(p && p.n);
    if (!n) continue;
    const used = out.map((q) => q.c);
    const c = COLORS.includes(p.c) && !used.includes(p.c) ? p.c : COLORS.find((x) => !used.includes(x));
    out.push({ n, c });
  }
  return out;
}

/** Clean a whole game. Always returns a valid game. */
export function sanitizeGame(raw) {
  const g = newGame();
  if (!raw || typeof raw !== 'object') return g;
  g.players = sanitizePlayers(raw.players);
  g.target = TARGETS.includes(raw.target) ? raw.target : 200;
  if (Array.isArray(raw.rounds)) {
    g.rounds = raw.rounds.slice(0, LIMITS.rounds).filter(Array.isArray)
      .map((r) => g.players.map((_, i) => sanitizeEntry(r[i])));
  }
  g.started = raw.started === true && g.players.length >= 2;
  g.done = g.started && winnerIndex(g) >= 0;
  g.deckFrom = Number.isInteger(raw.deckFrom) ? Math.max(0, Math.min(g.rounds.length, raw.deckFrom)) : 0;
  return g;
}

/* ------------------------------------------------------------------ */
/* Reducer: every change to a game is an "op" applied here. Keeping   */
/* all changes in one pure function makes them easy to test and means */
/* bad input can never corrupt a saved game.                          */
/* ------------------------------------------------------------------ */

/**
 * Apply a move to a game.
 *
 * Ops:
 *   { t: 'setup',   players, target }  deal a new game with these players
 *   { t: 'bank',    at, entries }      add round `at` (must be the next round)
 *   { t: 'edit',    i, entries }       replace round i (fixing a mistake)
 *   { t: 'undo',    at }               remove the last round (`at` = current round count)
 *   { t: 'rematch' }                   clear scores, keep players
 *   { t: 'lobby' }                     back to the setup screen
 *   { t: 'shuffle' }                   the deck was reshuffled (odds helper restarts its count)
 *
 * `at` makes bank/undo idempotent: a double tap, or a stale round sheet left
 * open, is rejected as 'stale' instead of creating a duplicate round.
 *
 * @returns {{ok: true, game}} or {{ok: false, error: 'invalid'|'stale', message}}
 */
export function applyOp(game, op) {
  const g = structuredClone(game);
  const bad = (message) => ({ ok: false, error: 'invalid', message });
  const stale = (message) => ({ ok: false, error: 'stale', message });
  if (!op || typeof op !== 'object') return bad('Missing move');
  const entriesFor = (raw) => (Array.isArray(raw) && raw.length === g.players.length ? raw.map(sanitizeEntry) : null);

  switch (op.t) {
    case 'setup': {
      const players = sanitizePlayers(op.players);
      if (players.length < 2) return bad('Need at least 2 players');
      Object.assign(g, { players, target: TARGETS.includes(op.target) ? op.target : 200, rounds: [], started: true, deckFrom: 0 });
      break;
    }
    case 'bank': {
      if (!g.started) return bad('Game has not started');
      if (g.done) return stale('This game is already over');
      if (op.at !== g.rounds.length) return stale(`Round ${op.at + 1} was already scored`);
      if (g.rounds.length >= LIMITS.rounds) return bad('Too many rounds');
      const entries = entriesFor(op.entries);
      if (!entries) return bad('Scores do not match the players');
      g.rounds.push(entries);
      break;
    }
    case 'edit': {
      if (!Number.isInteger(op.i) || op.i < 0 || op.i >= g.rounds.length) return stale('That round no longer exists');
      const entries = entriesFor(op.entries);
      if (!entries) return bad('Scores do not match the players');
      g.rounds[op.i] = entries;
      break;
    }
    case 'undo': {
      if (!g.rounds.length) return stale('Nothing to undo');
      if (op.at !== g.rounds.length) return stale('Scores changed, so nothing was undone');
      g.rounds.pop();
      g.deckFrom = Math.min(g.deckFrom, g.rounds.length);
      break;
    }
    case 'rematch':
      g.rounds = [];
      g.deckFrom = 0;
      g.started = g.players.length >= 2;
      break;
    case 'lobby':
      g.started = false;
      g.rounds = [];
      g.deckFrom = 0;
      break;
    case 'shuffle':
      if (!g.started) return bad('Game has not started');
      g.deckFrom = g.rounds.length;
      break;
    default:
      return bad('Unknown move');
  }
  g.done = g.started && winnerIndex(g) >= 0;
  return { ok: true, game: g };
}

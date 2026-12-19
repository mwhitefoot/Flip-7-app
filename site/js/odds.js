/**
 * odds.js - The odds helper: what's left in the deck, and the chance of what
 * comes next. Pure functions (no DOM), unit-tested in test/odds.test.js.
 *
 * The official Flip 7 deck has 94 cards:
 *   79 number cards   one 0, one 1, two 2s, three 3s ... twelve 12s
 *    6 modifiers      one each of +2, +4, +6, +8, +10 and x2
 *    9 action cards   three each of Freeze, Flip Three and Second Chance
 *
 * Every card that has left the deck is taken out, as far as it's entered:
 *   - number cards and modifiers each player kept;
 *   - the duplicate that bust a player (Entry.bustOn);
 *   - duplicates thrown away with a Second Chance (Entry.dupes);
 *   - action cards (Entry.acts);
 *   - optionally, all of the above from earlier rounds back to the last
 *     reshuffle (the real deck is only reshuffled when it runs out).
 * A player holding an unused Second Chance can't bust on their next card:
 * a duplicate just uses up the Second Chance.
 * Anything not entered is assumed still in the deck, so the answers are
 * estimates, and the app says so.
 */
import { MAX_CARD, MODIFIERS, ACTIONS, ACTION_COPIES } from './rules.js';

/** Copies of each number card: value n has n copies, and there is one 0. */
export const NUMBER_COPIES = Array.from({ length: MAX_CARD + 1 }, (_, n) => Math.max(1, n));
export const MODIFIER_CARDS = MODIFIERS.length; // +2 .. +10, one each
export const X2_CARDS = 1;
export const ACTION_CARDS = Object.keys(ACTIONS).length * ACTION_COPIES; // 9
export const DECK_SIZE = NUMBER_COPIES.reduce((a, b) => a + b, 0) + MODIFIER_CARDS + X2_CARDS + ACTION_CARDS; // 94

/** Count every card the hands say has left the deck. */
export function countSeen(entries) {
  const seen = { nums: NUMBER_COPIES.map(() => 0), mods: 0, x2: 0, acts: Object.fromEntries(Object.keys(ACTIONS).map((k) => [k, 0])) };
  for (const e of entries) {
    if (!e || (e.manual !== '' && e.manual != null)) continue; // typed scores carry no card details
    for (const n of e.nums) seen.nums[n] += 1;
    if (e.bust && e.bustOn != null) seen.nums[e.bustOn] += 1;
    for (const n of e.dupes || []) seen.nums[n] += 1;
    seen.mods += e.mods.length;
    if (e.x2) seen.x2 += 1;
    for (const k of Object.keys(ACTIONS)) seen.acts[k] += e.acts?.[k] || 0;
  }
  return seen;
}

/**
 * What's left in the deck after the seen cards are removed.
 * `over` names cards entered more times than the deck holds ("12s",
 * "Freeze cards"), which means the deck must have been reshuffled since
 * the counting started.
 */
export function deckLeft(seen) {
  const over = [];
  const nums = NUMBER_COPIES.map((copies, n) => {
    if (seen.nums[n] > copies) over.push(`${n}s`);
    return Math.max(0, copies - seen.nums[n]);
  });
  const mods = Math.max(0, MODIFIER_CARDS - seen.mods);
  if (seen.mods > MODIFIER_CARDS) over.push('+ cards');
  const x2 = Math.max(0, X2_CARDS - seen.x2);
  if (seen.x2 > X2_CARDS) over.push('×2 cards');
  let actions = 0;
  for (const [k, name] of Object.entries(ACTIONS)) {
    const n = seen.acts?.[k] || 0;
    if (n > ACTION_COPIES) over.push(`${name} cards`);
    actions += Math.max(0, ACTION_COPIES - n);
  }
  const total = nums.reduce((a, b) => a + b, 0) + mods + x2 + actions;
  return { nums, mods, x2, actions, total, over };
}

/**
 * The hands whose cards are out of the deck: everyone's hand this round, plus
 * (when tracking) every hand from earlier rounds since the last reshuffle.
 * @param {object} game         the game (rounds, deckFrom)
 * @param {object[]} current    this round's hands (the round being scored)
 * @param {boolean} trackEarlier count earlier rounds too
 * @param {number} upto         rounds before this index count as "earlier" (defaults to all)
 */
export function handsOut(game, current, trackEarlier, upto = game.rounds.length) {
  const earlier = trackEarlier ? game.rounds.slice(Math.min(game.deckFrom || 0, upto), upto).flat() : [];
  return [...earlier, ...current];
}

/** True when the player holds a Second Chance they haven't used yet. */
export const hasSecondChance = (entry) => (entry.acts?.second || 0) > (entry.dupes?.length || 0);

/**
 * Odds for one player's next flip.
 * @returns {{bust:number, dupe:number, saved:boolean, flip7:number|null, next:(n:number)=>number}}
 *   dupe   chance the next card is a number they already hold
 *   saved  they hold an unused Second Chance, so a duplicate won't bust them
 *   bust   chance the next card busts them: dupe, or 0 when saved
 *   flip7  chance the next card completes a Flip 7 (only when they hold 6), else null
 *   next   chance the next card is number n
 */
export function handOdds(entry, deck) {
  const total = deck.total || 1;
  const dupe = entry.nums.reduce((p, n) => p + deck.nums[n], 0) / total;
  const saved = hasSecondChance(entry);
  const flip7 = entry.nums.length === 6
    ? deck.nums.reduce((p, left, n) => p + (entry.nums.includes(n) ? 0 : left), 0) / total
    : null;
  return { bust: saved ? 0 : dupe, dupe, saved, flip7, next: (n) => deck.nums[n] / total };
}

/**
 * The chance of busting if the player keeps flipping: within 1, 2, 3 ...
 * more cards, and before reaching a Flip 7. Exact (no simulation): it walks
 * every order the next cards could come in, drawing without replacement.
 *
 * Simplifications, all stated in the help text:
 *   - modifiers and action cards count as safe flips (a Freeze or Flip
 *     Three drawn changes who flips next, which we can't know);
 *   - an unused Second Chance held now absorbs the first duplicate (that
 *     duplicate and the Second Chance are discarded); one drawn later isn't
 *     counted on.
 *
 * @returns {{within:number[], beforeFlip7:number}}
 *   within[k-1]  chance of busting within k more cards (k = 1 .. cards to a Flip 7)
 *   beforeFlip7  chance of busting before reaching seven different numbers
 */
export function keepFlipping(entry, deck) {
  const need = 7 - entry.nums.length; // new numbers still needed for a Flip 7
  if (need <= 0) return { within: [], beforeFlip7: 0 };
  const left0 = deck.nums;
  const held0 = new Set(entry.nums);
  const numLeft = left0.reduce((a, b) => a + b, 0);
  const saved0 = hasSecondChance(entry);

  /**
   * Chance of busting within `k` more cards from a deck of `numLeft` number
   * cards plus `safe0` cards that can't bust anyone.
   * State: numbers newly drawn (bitmask), safe cards drawn, whether the Second
   * Chance is still unused, and the duplicate it absorbed (or -1).
   */
  function run(safe0, k0) {
    const memo = new Map();
    const total0 = numLeft + safe0;
    function bust(mask, safeDrawn, saved, dupe, k) {
      if (k === 0) return 0;
      let fresh = 0;
      for (let m = mask; m; m &= m - 1) fresh++;
      if (fresh >= need) return 0; // Flip 7: the round ends, no more flips
      const key = ((((mask * 16 + safeDrawn) * 2 + (saved ? 1 : 0)) * 14 + (dupe + 1)) * 32) + k;
      const hit = memo.get(key);
      if (hit !== undefined) return hit;
      const total = total0 - fresh - safeDrawn - (dupe >= 0 ? 1 : 0);
      if (total <= 0) return 0;
      let p = 0;
      for (let n = 0; n < left0.length; n++) {
        const isNew = (mask >> n) & 1;
        const copies = left0[n] - isNew - (dupe === n ? 1 : 0);
        if (copies <= 0) continue;
        const q = copies / total;
        if (held0.has(n) || isNew) p += q * (saved ? bust(mask, safeDrawn, false, n, k - 1) : 1);
        else p += q * bust(mask | (1 << n), safeDrawn, saved, dupe, k - 1);
      }
      const safe = safe0 - safeDrawn;
      if (safe > 0) p += (safe / total) * bust(mask, safeDrawn + 1, saved, dupe, k - 1);
      memo.set(key, p);
      return p;
    }
    return (k) => bust(0, 0, saved0, -1, k);
  }
  const withSafe = run(deck.total - numLeft, 3);
  const within = Array.from({ length: Math.min(need, 3) }, (_, i) => withSafe(i + 1));
  // Safe cards only delay the next number card, so they can't change whether a
  // bust comes before a Flip 7: leave them out. need + 1 number cards always settle it.
  const beforeFlip7 = run(0, need + 1)(need + 1);
  return { within, beforeFlip7 };
}

/** A percentage for display: "23%", "<1%" for tiny non-zero chances. */
export function pct(p) {
  if (p <= 0) return '0%';
  if (p < 0.01) return '<1%';
  return `${Math.round(p * 100)}%`;
}

/** Plain-words level for a bust chance, used for colour and the screen-reader label. */
export const riskLevel = (p) => (p < 0.15 ? 'low' : p < 0.35 ? 'medium' : 'high');

/**
 * odds.js - The odds helper: what's left in the deck, and the chance of what
 * comes next. Pure functions (no DOM), unit-tested in test/odds.test.js.
 *
 * The official Flip 7 deck has 94 cards:
 *   79 number cards   one 0, one 1, two 2s, three 3s ... twelve 12s
 *    6 modifiers      one each of +2, +4, +6, +8, +10 and x2
 *    9 action cards   three each of Freeze, Flip Three and Second Chance
 *
 * We can only remove cards people have entered in the app, so:
 *   - number and modifier cards entered this round are removed;
 *   - optionally, cards from earlier rounds are removed too, back to the last
 *     reshuffle (the real deck is only reshuffled when it runs out);
 *   - action cards are never entered, so all 9 are assumed still in the deck;
 *   - a bust's duplicate card isn't entered, so it stays counted in the deck.
 * The answers are therefore good estimates, not certainties, and the app says so.
 */
import { MAX_CARD, MODIFIERS } from './rules.js';

/** Copies of each number card: value n has n copies, and there is one 0. */
export const NUMBER_COPIES = Array.from({ length: MAX_CARD + 1 }, (_, n) => Math.max(1, n));
export const MODIFIER_CARDS = MODIFIERS.length; // +2 .. +10, one each
export const X2_CARDS = 1;
export const ACTION_CARDS = 9;
export const DECK_SIZE = NUMBER_COPIES.reduce((a, b) => a + b, 0) + MODIFIER_CARDS + X2_CARDS + ACTION_CARDS; // 94

/** Count the number and modifier cards in a list of hands. */
export function countSeen(entries) {
  const seen = { nums: NUMBER_COPIES.map(() => 0), mods: 0, x2: 0 };
  for (const e of entries) {
    if (!e || (e.manual !== '' && e.manual != null)) continue; // typed scores carry no card details
    for (const n of e.nums) seen.nums[n] += 1;
    seen.mods += e.mods.length;
    if (e.x2) seen.x2 += 1;
  }
  return seen;
}

/**
 * What's left in the deck after the seen cards are removed.
 * `over` lists card values entered more times than the deck holds, which
 * means the deck must have been reshuffled since the counting started.
 */
export function deckLeft(seen) {
  const over = [];
  const nums = NUMBER_COPIES.map((copies, n) => {
    if (seen.nums[n] > copies) over.push(n);
    return Math.max(0, copies - seen.nums[n]);
  });
  const mods = Math.max(0, MODIFIER_CARDS - seen.mods);
  const x2 = Math.max(0, X2_CARDS - seen.x2);
  const total = nums.reduce((a, b) => a + b, 0) + mods + x2 + ACTION_CARDS;
  return { nums, mods, x2, actions: ACTION_CARDS, total, over };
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

/**
 * Odds for one player's next flip.
 * @returns {{bust:number, safe:number, flip7:number|null, next:(n:number)=>number}}
 *   bust   chance the next card is a number they already hold
 *   flip7  chance the next card completes a Flip 7 (only when they hold 6), else null
 *   next   chance the next card is number n
 */
export function handOdds(entry, deck) {
  const total = deck.total || 1;
  const bust = entry.nums.reduce((p, n) => p + deck.nums[n], 0) / total;
  const flip7 = entry.nums.length === 6
    ? deck.nums.reduce((p, left, n) => p + (entry.nums.includes(n) ? 0 : left), 0) / total
    : null;
  return { bust, safe: 1 - bust, flip7, next: (n) => deck.nums[n] / total };
}

/** A percentage for display: "23%", "<1%" for tiny non-zero chances. */
export function pct(p) {
  if (p <= 0) return '0%';
  if (p < 0.01) return '<1%';
  return `${Math.round(p * 100)}%`;
}

/** Plain-words level for a bust chance, used for colour and the screen-reader label. */
export const riskLevel = (p) => (p < 0.15 ? 'low' : p < 0.35 ? 'medium' : 'high');

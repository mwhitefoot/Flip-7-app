/**
 * odds.js - The odds helper: what's left in the deck, and the chance of what
 * comes next. Pure functions (no DOM), unit-tested in test/odds.test.js and
 * checked against full simulated games by tools/odds_calibration.mjs.
 *
 * The official Flip 7 deck has 94 cards:
 *   79 number cards   one 0, one 1, two 2s, three 3s ... twelve 12s
 *    6 modifiers      one each of +2, +4, +6, +8, +10 and x2
 *    9 action cards   three each of Freeze, Flip Three and Second Chance
 *
 * HOW THE DRAW PILE IS WORKED OUT (deckNow)
 * Official rule: cards from finished rounds are set aside, and the pile is
 * only reshuffled when it runs out. On a reshuffle, cards in front of players
 * stay where they are. So the engine walks the rounds in order, taking each
 * round's cards out of the pile, and:
 *   - when a round needs more cards than the pile had, the pile must have run
 *     out during that round: start again from a full deck minus that round's
 *     cards. Nobody has to tell the app the deck was reshuffled;
 *   - when the pile is empty right now, the next card comes from a reshuffle.
 *
 * WHAT IT DOES ABOUT CARDS NOBODY ENTERED
 *   - Action cards are never entered. They are spread evenly through the
 *     deck, so the pile is assumed to hold them in the usual proportion
 *     (9 to every 85 other cards).
 *   - A bust with no bust card picked: the duplicate must match a number the
 *     player held, so it is shared between those numbers by how many copies
 *     are still unaccounted for.
 *   - A bust with no cards at all, or a typed score: a typical hand's worth of
 *     unknown cards is taken out evenly. That keeps the percentages fair and
 *     the reshuffle timing about right, and the deck is marked `rough`.
 * Only cards actually entered can prove a reshuffle. The guesses above are
 * worked out afresh each time from the latest counts, so a wrong guess can
 * never make the app think the deck has run out.
 *
 * A player holding an unused Second Chance can't bust on their next card:
 * a duplicate just uses up the Second Chance.
 */
import { MAX_CARD, MODIFIERS, isTyped } from './rules.js';

/** Copies of each number card: value n has n copies, and there is one 0. */
export const NUMBER_COPIES = Array.from({ length: MAX_CARD + 1 }, (_, n) => Math.max(1, n));
export const MODIFIER_CARDS = MODIFIERS.length; // +2 .. +10, one each
export const X2_CARDS = 1;
export const ACTION_CARDS = 9; // three each of Freeze, Flip Three and Second Chance
const OTHER_CARDS = NUMBER_COPIES.reduce((a, b) => a + b, 0) + MODIFIER_CARDS + X2_CARDS; // 85
export const DECK_SIZE = OTHER_CARDS + ACTION_CARDS; // 94
/** Action cards per other card in a shuffled deck. */
const ACTION_SHARE = ACTION_CARDS / OTHER_CARDS;
/** Typical hand sizes (not counting action cards), measured by tools/odds_calibration.mjs. */
const BUST_HAND = 4.3;  // a busted hand, including the duplicate
const TYPED_HAND = 3.7; // a banked hand
/** Counts can be fractions (see above), so "ran out" allows half a card of slack. */
const SLACK = 0.5;
/** A reshuffle with more than this many cards still unplayed wasn't the deck running out. */
const EARLY = 12;

const sum = (list) => list.reduce((a, b) => a + b, 0);

/**
 * What is known about the pile while walking the rounds:
 *   nums, mods, x2  cards left going only by cards actually entered (whole numbers)
 *   guesses         busts with no card picked: for each, the numbers that player held
 *   unknown         cards that are out but could be anything (hands with no cards entered)
 */
const fullPile = () => ({ nums: [...NUMBER_COPIES], mods: MODIFIER_CARDS, x2: X2_CARDS, guesses: [], unknown: 0 });

/** Take one round's hands out of a pile. Entered cards are exact; the rest is noted for later. */
function takeOut(from, entries) {
  const pile = { nums: [...from.nums], mods: from.mods, x2: from.x2, guesses: [...from.guesses], unknown: from.unknown };
  for (const e of entries) {
    if (!e) continue;
    if (isTyped(e)) { pile.unknown += TYPED_HAND; continue; }
    for (const n of e.nums) pile.nums[n] -= 1;
    for (const n of e.dupes || []) pile.nums[n] -= 1;
    pile.mods -= e.mods.length;
    if (e.x2) pile.x2 -= 1;
    if (!e.bust) continue;
    if (e.bustOn != null) pile.nums[e.bustOn] -= 1;
    else if (e.nums.length) pile.guesses.push([...e.nums]);
    else pile.unknown += BUST_HAND;
  }
  return pile;
}

/** True when entered cards alone show more copies of something than the deck holds. */
const impossible = (pile) => pile.mods < 0 || pile.x2 < 0 || pile.nums.some((n) => n < 0);
/** Cards left (not counting action cards), allowing for the ones nobody entered. */
const sizeOf = (pile) => sum(pile.nums.map((n) => Math.max(0, n))) + Math.max(0, pile.mods) + Math.max(0, pile.x2) - pile.guesses.length - pile.unknown;

/**
 * Turn what is known into the best estimate of the pile, and add the action
 * cards a pile of that size would hold.
 */
function estimate(pile) {
  const nums = pile.nums.map((n) => Math.max(0, n));
  let unknown = pile.unknown;
  // A bust with no card picked: the duplicate matched a number that player held.
  // Share it between those numbers by how many copies are still unaccounted for.
  for (const held of pile.guesses) {
    const all = sum(held.map((n) => nums[n]));
    if (all < 1) { unknown += 1; continue; }
    for (const n of held) nums[n] -= nums[n] / all;
  }
  // Cards that could be anything: take them out evenly, which leaves the mix unchanged.
  let mods = Math.max(0, pile.mods);
  let x2 = Math.max(0, pile.x2);
  const known = sum(nums) + mods + x2;
  const keep = known > 0 ? Math.max(0, 1 - unknown / known) : 0;
  const left = nums.map((n) => n * keep);
  mods *= keep;
  x2 *= keep;
  const numsLeft = sum(left);
  const actions = (numsLeft + mods + x2) * ACTION_SHARE;
  return { nums: left, mods, x2, actions, numsLeft, total: numsLeft + mods + x2 + actions };
}

/**
 * The draw pile right now, as far as the hands entered can tell.
 * @param {object} game        the game (rounds, deckFrom)
 * @param {object[]} current   this round's hands (the round being scored)
 * @param {object} [opts]
 * @param {boolean} [opts.carry=true] official rule: the pile carries over between rounds.
 *                              false = the group shuffles every round, so only this round counts
 * @param {number} [opts.upto]  rounds before this index are "earlier" (defaults to all)
 * @returns {{nums:number[], mods:number, x2:number, actions:number, numsLeft:number, total:number,
 *            since:number, auto:boolean, early:boolean, rough:boolean, refill:object}}
 *   nums[n]  copies of number n left (can be a fraction when estimated)
 *   total    cards left, including the estimated action cards
 *   since    the round (0-based) this pile has been counted from
 *   auto     true when the engine worked out for itself that the deck was reshuffled
 *   early    true when a card came round again long before the deck could have run out:
 *            the group shuffled early, perhaps every round
 *   rough    true when some hands had no card details
 *   refill   the pile the next reshuffle would make: a full deck minus the cards in front of players
 */
export function deckNow(game, current, { carry = true, upto = game.rounds.length } = {}) {
  const first = carry ? Math.min(game.deckFrom || 0, upto) : upto;
  const rounds = [...game.rounds.slice(first, upto), current];
  let pile = fullPile();
  let since = first;
  let auto = false;
  let early = false;
  rounds.forEach((entries, k) => {
    let next = takeOut(pile, entries);
    const isCurrent = k === rounds.length - 1;
    // The pile ran out during this round if a card turned up that had already gone, or the
    // round needed more cards than were left. For the round in play, an empty pile counts
    // too: the next card will come from a reshuffle.
    const cameBack = impossible(next);
    if (cameBack || sizeOf(next) < (isCurrent ? SLACK : -SLACK)) {
      early = cameBack && sizeOf(next) > EARLY;
      next = takeOut(fullPile(), entries); // reshuffled: this round's cards stay in front of the players
      auto = true;
      since = first + k;
    }
    pile = next;
  });
  const refill = estimate(takeOut(fullPile(), current));
  return { ...estimate(pile), since, auto, early, rough: pile.unknown > 0, refill };
}

/** True when the player holds a Second Chance they haven't used yet. */
export const hasSecondChance = (entry) => (entry.second || 0) > (entry.dupes?.length || 0);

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
  const total = deck.total > 0 ? deck.total : 1;
  const dupe = entry.nums.reduce((p, n) => p + deck.nums[n], 0) / total;
  const saved = hasSecondChance(entry);
  const flip7 = entry.nums.length === 6
    ? deck.nums.reduce((p, left, n) => p + (entry.nums.includes(n) ? 0 : left), 0) / total
    : null;
  return { bust: saved ? 0 : dupe, dupe, saved, flip7, next: (n) => deck.nums[n] / total };
}

/**
 * The chance of busting if the player keeps flipping: within 1, 2, 3 more
 * cards, and before reaching a Flip 7. Worked out exactly (no simulation): it
 * walks every order the next cards could come in, drawing without replacement.
 * If the pile runs out part-way, the rest come from the reshuffled deck.
 *
 * Simplifications, all stated in the help text:
 *   - modifiers and action cards count as safe flips (a Freeze or Flip
 *     Three drawn changes who flips next, which we can't know);
 *   - an unused Second Chance held now absorbs the first duplicate (that
 *     duplicate and the Second Chance are discarded); one drawn later isn't
 *     counted on.
 *
 * @returns {{within:number[], beforeFlip7:number}}
 *   within[k-1]  chance of busting within k more cards (k = 1 .. 3, fewer if a Flip 7 is nearer)
 *   beforeFlip7  chance of busting before reaching seven different numbers
 */
export function keepFlipping(entry, deck) {
  const need = 7 - entry.nums.length; // new numbers still needed for a Flip 7
  if (need <= 0) return { within: [], beforeFlip7: 0 };
  const held = new Set(entry.nums);
  const saved0 = hasSecondChance(entry);
  const refill = deck.refill || deck;

  /**
   * Chance of busting within `k` more cards. The pile holds pileNums plus
   * `pileSafe` cards that can't bust anyone; once it's used up, cards come
   * from the refill. Every card drawn here ends up in front of the player, so
   * it is missing from the refill too.
   * State: numbers newly drawn (bitmask), safe cards drawn, whether the Second
   * Chance is still unused, and the duplicate it absorbed (or -1).
   */
  function run(pileNums, pileSafe, refNums, refSafe) {
    const memo = new Map();
    const pileAll = sum(pileNums) + pileSafe;
    const refAll = sum(refNums) + refSafe;
    function bust(mask, safeDrawn, saved, dupe, k) {
      if (k === 0) return 0;
      let fresh = 0;
      for (let m = mask; m; m &= m - 1) fresh++;
      if (fresh >= need) return 0; // Flip 7: the round ends, no more flips
      const key = ((((mask * 16 + safeDrawn) * 2 + (saved ? 1 : 0)) * 14 + (dupe + 1)) * 32) + k;
      const hit = memo.get(key);
      if (hit !== undefined) return hit;
      const drawn = fresh + safeDrawn + (dupe >= 0 ? 1 : 0);
      const fromPile = drawn < pileAll - SLACK;
      const nums = fromPile ? pileNums : refNums;
      const total = (fromPile ? pileAll : refAll) - drawn;
      const safe = (fromPile ? pileSafe : refSafe) - safeDrawn;
      if (total <= 0) return 0;
      let p = 0;
      for (let n = 0; n < nums.length; n++) {
        const isNew = (mask >> n) & 1;
        const copies = nums[n] - isNew - (dupe === n ? 1 : 0);
        if (copies <= 0) continue;
        const q = copies / total;
        if (held.has(n) || isNew) p += q * (saved ? bust(mask, safeDrawn, false, n, k - 1) : 1);
        else p += q * bust(mask | (1 << n), safeDrawn, saved, dupe, k - 1);
      }
      if (safe > 0) p += (safe / total) * bust(mask, safeDrawn + 1, saved, dupe, k - 1);
      memo.set(key, Math.min(1, p));
      return Math.min(1, p);
    }
    return (k) => bust(0, 0, saved0, -1, k);
  }
  const safeIn = (d) => d.total - d.numsLeft;
  const withSafe = run(deck.nums, safeIn(deck), refill.nums, safeIn(refill));
  const within = Array.from({ length: Math.min(need, 3) }, (_, i) => withSafe(i + 1));
  // Safe cards only delay the next number card, so they can't change whether a
  // bust comes before a Flip 7: leave them out. need + 1 number cards always settle it.
  const beforeFlip7 = run(deck.nums, 0, refill.nums, 0)(need + 1);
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

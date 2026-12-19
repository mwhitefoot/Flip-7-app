/**
 * Odds helper tests: the draw pile and the probabilities.
 * Run: npm test    (tools/odds_calibration.mjs checks the same engine against full simulated games)
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NUMBER_COPIES, DECK_SIZE, deckNow, handOdds, keepFlipping, pct, riskLevel } from '../site/js/odds.js';
import { blankEntry, applyOp, newGame, sanitizeEntry } from '../site/js/rules.js';

const e = (o) => ({ ...blankEntry(), ...o });
const near = (a, b, slack = 1e-9) => assert.ok(Math.abs(a - b) < slack, `${a} != ${b}`);
/** A game whose earlier rounds are the given lists of hands. */
const game = (rounds = [], deckFrom = 0) => ({ ...newGame(), rounds, deckFrom });
/** The pile with only this round's hands on the table. */
const deckOf = (...hands) => deckNow(game(), hands);
/** Cards in a pile once `out` numbers and modifiers have left it: action cards stay in proportion (9 to 85). */
const cardsLeft = (out) => (85 - out) * 94 / 85;

/**
 * Earlier rounds that use up every number and modifier except the numbers in
 * `keep`. Each hand holds up to seven different numbers, like a real one.
 */
function roundsUsingAllBut(keep) {
  const left = [...NUMBER_COPIES];
  for (const n of keep) left[n] -= 1;
  const rounds = [[e({ mods: [2, 4, 6, 8, 10], x2: true })]];
  while (left.some((c) => c > 0)) {
    const nums = left.map((c, n) => [c, n]).filter(([c]) => c > 0).sort((a, b) => b[0] - a[0]).slice(0, 7).map(([, n]) => n);
    for (const n of nums) left[n] -= 1;
    rounds.push([e({ nums })]);
  }
  return rounds;
}

// ---- The deck ----

test('the deck is the official 94 cards', () => {
  assert.equal(DECK_SIZE, 94);
  assert.equal(NUMBER_COPIES.reduce((a, b) => a + b, 0), 79);
  assert.equal(NUMBER_COPIES[0], 1);
  assert.equal(NUMBER_COPIES[12], 12);
});

test('a full deck: 94 cards, and the chance of a 12 is 12 in 94', () => {
  const d = deckOf();
  near(d.total, 94);
  near(d.actions, 9);
  near(handOdds(e({}), d).next(12), 12 / 94);
});

test("the user's example: one 12 out leaves 11 twelves, about 11 in 93", () => {
  const hand = e({ nums: [12] });
  const d = deckOf(hand);
  assert.equal(d.nums[12], 11);
  near(handOdds(hand, d).bust, 11 / cardsLeft(1));
  near(handOdds(hand, d).bust, 11 / 93, 0.001);
});

test('bust chance adds up every number the player holds', () => {
  const hand = e({ nums: [3, 7, 11] });
  const d = deckOf(hand, e({ nums: [7, 9] }));
  // left: 3s 2, 7s 5, 11s 10
  near(handOdds(hand, d).bust, (2 + 5 + 10) / cardsLeft(5));
});

test('no cards means no bust risk', () => {
  assert.equal(handOdds(e({}), deckOf()).bust, 0);
});

test('Flip 7 chance only shows with six cards', () => {
  const six = e({ nums: [0, 1, 2, 3, 4, 5] });
  const d = deckOf(six);
  const o = handOdds(six, d);
  near(o.flip7, (6 + 7 + 8 + 9 + 10 + 11 + 12) / d.total);
  near(o.bust + o.flip7 + (d.mods + d.x2 + d.actions) / d.total, 1);
  assert.equal(handOdds(e({ nums: [1] }), d).flip7, null);
});

test('modifiers and x2 leave the deck', () => {
  const d = deckOf(e({ mods: [2, 10], x2: true }));
  assert.equal(d.mods, 3);
  assert.equal(d.x2, 0);
  near(d.total, cardsLeft(3));
  assert.equal(d.rough, false);
});

test('percentages and risk levels read well', () => {
  assert.equal(pct(0), '0%');
  assert.equal(pct(0.004), '<1%');
  assert.equal(pct(0.234), '23%');
  assert.equal(riskLevel(0.1), 'low');
  assert.equal(riskLevel(0.2), 'medium');
  assert.equal(riskLevel(0.5), 'high');
});

// ---- Earlier rounds and reshuffles ----

test('earlier rounds count, unless the group shuffles every round', () => {
  const g = game([[e({ nums: [12, 11] }), e({ nums: [12], mods: [4] })]]);
  const d = deckNow(g, [e({ nums: [12] })]);
  assert.equal(d.nums[12], 9);
  near(d.total, cardsLeft(5));
  assert.equal(d.since, 0);
  assert.equal(d.auto, false);
  const fresh = deckNow(g, [e({ nums: [12] })], { carry: false });
  assert.equal(fresh.nums[12], 11);
  near(fresh.total, cardsLeft(1));
});

test('tapping "We\'ve just shuffled" starts the count from this round', () => {
  let g = applyOp(newGame(), { t: 'setup', players: [{ n: 'A' }, { n: 'B' }] }).game;
  g = applyOp(g, { t: 'bank', at: 0, entries: [e({ nums: [12] }), e({ nums: [12] })] }).game;
  assert.equal(deckNow(g, []).nums[12], 10);
  g = applyOp(g, { t: 'shuffle' }).game;
  assert.equal(g.deckFrom, 1);
  const d = deckNow(g, [e({ nums: [12] })]);
  assert.equal(d.nums[12], 11);
  assert.equal(d.since, 1);
  assert.equal(d.auto, false);
  g = applyOp(g, { t: 'undo', at: 1 }).game;
  assert.equal(g.deckFrom, 0);
});

test('a card that had already gone means the deck was reshuffled', () => {
  // The only 1 was played in round 1. It turns up again in round 2, so the deck must be a new one.
  const d = deckNow(game([[e({ nums: [1, 12] })]]), [e({ nums: [1] })]);
  assert.equal(d.auto, true);
  assert.equal(d.since, 1);
  assert.equal(d.nums[1], 0);
  assert.equal(d.nums[12], 12, 'round 1 is back in the deck');
  near(d.total, cardsLeft(1));
});

test('when the deck runs out between rounds, the next round starts from a full deck', () => {
  const rounds = roundsUsingAllBut([]);
  const start = deckNow(game(rounds), []);
  assert.equal(start.auto, true);
  assert.equal(start.since, rounds.length);
  near(start.total, 94);
  const d = deckNow(game(rounds), [e({ nums: [12] })]);
  assert.equal(d.nums[12], 11);
  near(d.total, cardsLeft(1));
});

test('when the deck runs out mid-round, cards on the table stay out of the new deck', () => {
  // One card is left, a 12. A takes it; B's 5 can only have come from a reshuffle.
  const rounds = roundsUsingAllBut([12]);
  const before = deckNow(game(rounds), []);
  assert.equal(before.auto, false);
  near(before.numsLeft, 1);
  const d = deckNow(game(rounds), [e({ nums: [12] }), e({ nums: [5] })]);
  assert.equal(d.auto, true);
  assert.equal(d.since, rounds.length);
  assert.equal(d.nums[12], 11);
  assert.equal(d.nums[5], 4);
  near(d.total, cardsLeft(2));
});

test('a later round carries on from the reshuffled deck', () => {
  const rounds = [...roundsUsingAllBut([12]), [e({ nums: [12] }), e({ nums: [5] })]];
  const d = deckNow(game(rounds), [e({ nums: [5, 9] })]);
  assert.equal(d.since, rounds.length - 1);
  assert.equal(d.nums[5], 3);
  assert.equal(d.nums[9], 8);
  near(d.total, cardsLeft(4));
});

// ---- Cards nobody entered ----

test('a bust removes the duplicate that caused it', () => {
  // Matt held a 12 and drew a second 12: both are out, so 10 of the twelve are left.
  const d = deckOf(e({ nums: [12, 5], bust: true, bustOn: 12 }));
  assert.equal(d.nums[12], 10);
  near(d.total, cardsLeft(3));
});

test('a bust with no card picked shares the duplicate between the numbers held', () => {
  // Held a 12 and a 5: eleven 12s and four 5s were left, so it was a 12 with chance 11 in 15.
  const d = deckOf(e({ nums: [12, 5], bust: true }));
  near(d.nums[12], 11 - 11 / 15);
  near(d.nums[5], 4 - 4 / 15);
  near(d.total, cardsLeft(3));
  assert.equal(d.rough, false);
});

test('a bust with no cards, or a typed score, takes a typical hand out evenly', () => {
  const d = deckOf(e({ bust: true }), e({ manual: '40', nums: [5] }));
  assert.equal(d.rough, true);
  near(d.total, cardsLeft(4.3 + 3.7));
  near(d.nums[5] / d.nums[12], 5 / 12); // nothing specific removed: the mix is unchanged
  const hand = e({ nums: [12] });
  near(handOdds(hand, deckOf(hand, e({ bust: true }))).bust, handOdds(hand, deckOf(hand)).bust, 0.002);
});

test('a Second Chance means the next card cannot bust them', () => {
  const hand = e({ nums: [12], second: 1 });
  const o = handOdds(hand, deckOf(hand));
  assert.equal(o.saved, true);
  assert.equal(o.bust, 0);
  near(o.dupe, 11 / cardsLeft(1));
  // Once used, the duplicate has gone too and they're exposed again.
  const used = e({ nums: [12], second: 1, dupes: [12] });
  const u = handOdds(used, deckOf(used));
  assert.equal(u.saved, false);
  near(u.bust, 10 / cardsLeft(2));
});

test('odds details are cleaned on load', () => {
  const s = sanitizeEntry({ nums: [3, 9], bust: true, bustOn: 4, second: 9, dupes: [3, 9, 9, 9, 4] });
  assert.equal(s.bustOn, null, 'a bust card must match a held number');
  assert.equal(s.second, 3);
  assert.deepEqual(s.dupes, [3, 9, 9]);
  assert.deepEqual(sanitizeEntry({ nums: [3], dupes: [3] }).dupes, [], 'no duplicates without a Second Chance');
  const old = sanitizeEntry({ nums: [3, 9], bust: true, bustOn: 9, acts: { freeze: 2, second: 1 }, dupes: [3] });
  assert.equal(old.second, 1, 'version 5.1 saved it as acts.second');
  assert.equal(old.acts, undefined);
  assert.deepEqual(old.dupes, [3]);
});

// ---- Keep flipping: the risk compounds ----

test('the chance of busting compounds over more cards', () => {
  const hand = e({ nums: [12] });
  const deck = deckOf(hand); // eleven 12s left
  const all = deck.total;
  const safe = deck.mods + deck.x2 + deck.actions;
  const k = keepFlipping(hand, deck);
  near(k.within[0], 11 / all);
  // Two cards worked by hand: bust on the first, or a safe first card then a
  // duplicate of anything held (a new number n adds its remaining copies).
  let two = 11 / all;
  for (let n = 0; n <= 11; n++) two += (deck.nums[n] / all) * ((11 + deck.nums[n] - 1) / (all - 1));
  two += (safe / all) * (11 / (all - 1));
  near(k.within[1], two);
  assert.ok(k.within[0] < k.within[1] && k.within[1] < k.within[2] && k.within[2] < k.beforeFlip7);
});

test('holding 12, 11 and 10 at the start: 33%, 58%, 76%', () => {
  const hand = e({ nums: [12, 11, 10] });
  const k = keepFlipping(hand, deckOf(hand));
  assert.deepEqual(k.within.map((p) => Math.round(p * 100)), [33, 58, 76]);
  assert.equal(Math.round(k.beforeFlip7 * 100), 94);
});

test('a Second Chance absorbs the first duplicate when flipping on', () => {
  const sc = e({ nums: [12, 11], second: 1 });
  const k = keepFlipping(sc, deckOf(sc));
  assert.equal(k.within[0], 0);
  assert.ok(k.within[1] > 0);
  const plain = e({ nums: [12, 11] });
  assert.ok(k.beforeFlip7 < keepFlipping(plain, deckOf(plain)).beforeFlip7);
});

test('six cards: before a Flip 7 is just the next number card', () => {
  const hand = e({ nums: [1, 2, 3, 4, 5, 6] });
  const deck = deckOf(hand);
  const k = keepFlipping(hand, deck);
  // Safe cards only delay things, so it's the duplicates among the number cards left.
  near(k.beforeFlip7, (0 + 1 + 2 + 3 + 4 + 5) / deck.numsLeft);
  assert.equal(keepFlipping(e({ nums: [0, 1, 2, 3, 4, 5, 6] }), deck).beforeFlip7, 0);
});

test('flipping past the end of the deck carries on into the reshuffled one', () => {
  // One card is left in the pile, an 11. The player holds a 12, so the next card is safe,
  // but the cards after it come from a fresh deck with eleven 12s and ten 11s in it.
  const hand = e({ nums: [12] });
  const deck = deckNow(game(roundsUsingAllBut([12, 11])), [hand]);
  near(deck.numsLeft, 1);
  assert.equal(deck.refill.nums[12], 11);
  const k = keepFlipping(hand, deck);
  assert.equal(k.within[0], 0);
  assert.ok(k.within[1] > 0.15 && k.within[1] < 0.3, `within two cards: ${k.within[1]}`);
  assert.ok(k.beforeFlip7 > 0.8, `before a Flip 7: ${k.beforeFlip7}`);
});

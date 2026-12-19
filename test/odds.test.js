/**
 * Odds helper tests: deck model and probabilities.
 * Run: npm test
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NUMBER_COPIES, DECK_SIZE, countSeen, deckLeft, handOdds, handsOut, keepFlipping, pct, riskLevel } from '../site/js/odds.js';
import { blankEntry, applyOp, newGame } from '../site/js/rules.js';

const e = (o) => ({ ...blankEntry(), ...o });
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} != ${b}`);

test('the deck is the official 94 cards', () => {
  assert.equal(DECK_SIZE, 94);
  assert.equal(NUMBER_COPIES.reduce((a, b) => a + b, 0), 79);
  assert.equal(NUMBER_COPIES[0], 1);
  assert.equal(NUMBER_COPIES[12], 12);
});

test('a full deck: chance of a 12 is 12/94', () => {
  const d = deckLeft(countSeen([]));
  assert.equal(d.total, 94);
  near(handOdds(e({}), d).next(12), 12 / 94);
});

test("the user's example: one 12 out, so 11 twelves left", () => {
  const d = deckLeft(countSeen([e({ nums: [12] })]));
  assert.equal(d.nums[12], 11);
  assert.equal(d.total, 93);
  near(handOdds(e({ nums: [12] }), d).bust, 11 / 93);
});

test('bust chance adds up every number the player holds', () => {
  const hand = e({ nums: [3, 7, 11] });
  const d = deckLeft(countSeen([hand, e({ nums: [7, 9] })]));
  // left: 3s 2, 7s 5, 11s 10; total 94 - 5
  near(handOdds(hand, d).bust, (2 + 5 + 10) / 89);
});

test('no cards means no bust risk', () => {
  assert.equal(handOdds(e({}), deckLeft(countSeen([]))).bust, 0);
});

test('Flip 7 chance only shows with six cards', () => {
  const six = e({ nums: [0, 1, 2, 3, 4, 5] });
  const d = deckLeft(countSeen([six]));
  const o = handOdds(six, d);
  const want = [6, 7, 8, 9, 10, 11, 12].reduce((a, n) => a + n, 0) / d.total;
  near(o.flip7, want);
  near(o.bust + o.flip7 + (d.mods + d.x2 + d.actions) / d.total, 1);
  assert.equal(handOdds(e({ nums: [1] }), d).flip7, null);
});

test('modifiers and x2 leave the deck; typed scores are ignored', () => {
  const s = countSeen([e({ mods: [2, 10], x2: true }), e({ manual: '40', nums: [5] })]);
  assert.equal(s.mods, 2);
  assert.equal(s.x2, 1);
  assert.equal(s.nums[5], 0);
});

test('entering more copies than exist flags a reshuffle', () => {
  const d = deckLeft(countSeen([e({ nums: [1] }), e({ nums: [1] })]));
  assert.deepEqual(d.over, ['1s']);
  assert.equal(d.nums[1], 0);
});

test('earlier rounds count until the deck is reshuffled', () => {
  let g = applyOp(newGame(), { t: 'setup', players: [{ n: 'A' }, { n: 'B' }] }).game;
  g = applyOp(g, { t: 'bank', at: 0, entries: [e({ nums: [12] }), e({ nums: [12] })] }).game;
  assert.equal(handsOut(g, [], true).length, 2);
  assert.equal(handsOut(g, [], false).length, 0);
  g = applyOp(g, { t: 'shuffle' }).game;
  assert.equal(g.deckFrom, 1);
  assert.equal(handsOut(g, [], true).length, 0);
  g = applyOp(g, { t: 'undo', at: 1 }).game;
  assert.equal(g.deckFrom, 0);
});

test('percentages and risk levels read well', () => {
  assert.equal(pct(0), '0%');
  assert.equal(pct(0.004), '<1%');
  assert.equal(pct(0.234), '23%');
  assert.equal(riskLevel(0.1), 'low');
  assert.equal(riskLevel(0.2), 'medium');
  assert.equal(riskLevel(0.5), 'high');
});

// ---- Cards that leave the deck without scoring ----

test('a bust removes the duplicate that caused it', () => {
  // Matt held a 12 and drew a second 12: both are out, so 10 of the twelve are left.
  const d = deckLeft(countSeen([e({ nums: [12, 5], bust: true, bustOn: 12 })]));
  assert.equal(d.nums[12], 10);
  assert.equal(d.total, 94 - 3);
});

test('a Second Chance and the duplicate it threw away are both removed', () => {
  const d = deckLeft(countSeen([e({ nums: [7], acts: { freeze: 0, flip3: 0, second: 1 }, dupes: [7] })]));
  assert.equal(d.nums[7], 5);
  assert.equal(d.actions, 8);
  assert.equal(d.total, 94 - 3);
});

test('action cards are removed, and too many flags a reshuffle', () => {
  const d = deckLeft(countSeen([e({ acts: { freeze: 2, flip3: 1, second: 0 } })]));
  assert.equal(d.actions, 6);
  assert.equal(d.total, 91);
  const over = deckLeft(countSeen([e({ acts: { freeze: 3, flip3: 0, second: 0 } }), e({ acts: { freeze: 1, flip3: 0, second: 0 } })]));
  assert.deepEqual(over.over, ['Freeze cards']);
});

test('an unused Second Chance means the next card cannot bust them', () => {
  const hand = e({ nums: [12], acts: { freeze: 0, flip3: 0, second: 1 } });
  const o = handOdds(hand, deckLeft(countSeen([hand])));
  assert.equal(o.saved, true);
  assert.equal(o.bust, 0);
  assert.equal(o.dupe, 11 / 92); // one 12 and the Second Chance are out
  // Once used, they're exposed again.
  const used = e({ nums: [12], acts: { freeze: 0, flip3: 0, second: 1 }, dupes: [12] });
  const u = handOdds(used, deckLeft(countSeen([used])));
  assert.equal(u.saved, false);
  assert.equal(u.bust, 10 / 91);
});

test('extra card details are cleaned on load', async () => {
  const { sanitizeEntry } = await import('../site/js/rules.js');
  const s = sanitizeEntry({ nums: [3, 9], bust: true, bustOn: 4, acts: { freeze: 9, flip3: -1, second: 'x' }, dupes: [3] });
  assert.equal(s.bustOn, null, 'a bust card must match a held number');
  assert.deepEqual(s.acts, { freeze: 3, flip3: 0, second: 0 });
  assert.deepEqual(s.dupes, [], 'no duplicates without a Second Chance');
  const ok = sanitizeEntry({ nums: [3, 9], bust: true, bustOn: 9, acts: { second: 1 }, dupes: [3, 9] });
  assert.equal(ok.bustOn, 9);
  assert.deepEqual(ok.dupes, [3]);
});

// ---- Keep flipping: the risk compounds ----

test('the chance of busting compounds over more cards', () => {
  const hand = e({ nums: [12] });
  const deck = deckLeft(countSeen([hand])); // 93 cards, eleven 12s
  const k = keepFlipping(hand, deck);
  assert.ok(Math.abs(k.within[0] - 11 / 93) < 1e-12);
  // Two cards worked by hand: bust on the first, or a safe first card then a
  // duplicate of anything held (a new number n adds its remaining copies).
  let two = 11 / 93;
  for (let n = 0; n <= 11; n++) two += (deck.nums[n] / 93) * ((11 + deck.nums[n] - 1) / 92);
  two += (15 / 93) * (11 / 92); // 6 modifiers + 9 action cards
  assert.ok(Math.abs(k.within[1] - two) < 1e-12);
  assert.ok(k.within[0] < k.within[1] && k.within[1] < k.within[2] && k.within[2] < k.beforeFlip7);
});

test('a Second Chance absorbs the first duplicate when flipping on', () => {
  const sc = e({ nums: [12, 11], acts: { freeze: 0, flip3: 0, second: 1 } });
  const k = keepFlipping(sc, deckLeft(countSeen([sc])));
  assert.equal(k.within[0], 0);
  assert.ok(k.within[1] > 0);
  const plain = e({ nums: [12, 11] });
  assert.ok(k.beforeFlip7 < keepFlipping(plain, deckLeft(countSeen([plain]))).beforeFlip7);
});

test('six cards: before a Flip 7 is just the next card', () => {
  const hand = e({ nums: [1, 2, 3, 4, 5, 6] });
  const deck = deckLeft(countSeen([hand]));
  const k = keepFlipping(hand, deck);
  // Safe cards only delay things, so it's the duplicates among the number cards left.
  const numsLeft = deck.nums.reduce((a, b) => a + b, 0);
  assert.ok(Math.abs(k.beforeFlip7 - (0 + 1 + 2 + 3 + 4 + 5) / numsLeft) < 1e-12);
  assert.equal(keepFlipping(e({ nums: [0, 1, 2, 3, 4, 5, 6] }), deck).beforeFlip7, 0);
});

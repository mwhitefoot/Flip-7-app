/**
 * Odds helper tests: deck model and probabilities.
 * Run: npm test
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NUMBER_COPIES, DECK_SIZE, countSeen, deckLeft, handOdds, handsOut, pct, riskLevel } from '../site/js/odds.js';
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
  assert.deepEqual(d.over, [1]);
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

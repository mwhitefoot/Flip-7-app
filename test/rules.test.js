/**
 * Unit tests for the shared rules (scoring, validation, reducer).
 * Run: npm test
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../site/js/rules.js';

const e = (o) => ({ ...R.blankEntry(), ...o });
const game = (names = ['Ann', 'Bo']) => R.applyOp(R.newGame(), { t: 'setup', players: names.map((n) => ({ n })), target: 200 }).game;

test('scores number cards and modifiers', () => {
  assert.equal(R.scoreEntry(e({ nums: [3, 7, 11], mods: [4] })), 25);
});

test('x2 doubles number cards only, not modifiers', () => {
  assert.equal(R.scoreEntry(e({ nums: [5, 6], mods: [10], x2: true })), 32);
});

test('Flip 7 adds 15, not doubled', () => {
  const hand = e({ nums: [0, 1, 2, 3, 4, 5, 6], x2: true });
  assert.equal(R.scoreEntry(hand), 21 * 2 + 15);
  assert.ok(R.isFlip7(hand));
});

test('bust scores 0 whatever the cards', () => {
  assert.equal(R.scoreEntry(e({ nums: [12, 11], mods: [10], bust: true })), 0);
});

test('typed score overrides cards and is clamped', () => {
  assert.equal(R.scoreEntry(e({ nums: [12], manual: '42' })), 42);
  assert.equal(R.scoreEntry(e({ manual: '5000' })), R.LIMITS.manual);
  assert.equal(R.isBust(e({ bust: true, manual: '3' })), false);
});

test('sanitizeEntry drops bad cards, duplicates and junk', () => {
  const s = R.sanitizeEntry({ nums: [3, 3, 13, -1, 2.5, '4', 4], mods: [3, 4, 4, 10], x2: 'yes', bust: 1, manual: '12abc', extra: '<script>' });
  assert.deepEqual(s, { nums: [3, 4], mods: [4, 10], x2: false, bust: false, manual: '' });
  assert.equal(R.sanitizeEntry({ nums: [0, 1, 2, 3, 4, 5, 6, 7, 8] }).nums.length, 7);
});

test('cleanName strips control and bidi characters and caps length', () => {
  assert.equal(R.cleanName('  Ma\u202Ett\u0000  '), 'Matt');
  assert.equal(R.cleanName('x'.repeat(50)).length, R.LIMITS.name);
});

test('sanitizePlayers only allows palette colours, unique', () => {
  const p = R.sanitizePlayers([{ n: 'A', c: 'red;background:url(x)' }, { n: 'B', c: R.COLORS[0] }, { n: '', c: R.COLORS[1] }]);
  assert.equal(p.length, 2);
  for (const q of p) assert.ok(R.COLORS.includes(q.c));
  assert.notEqual(p[0].c, p[1].c);
});

test('sanitizeGame rebuilds a valid game from garbage', () => {
  assert.deepEqual(R.sanitizeGame(null), R.newGame());
  const g = R.sanitizeGame({ players: [{ n: 'A' }, { n: 'B' }], target: 999, rounds: [[{ nums: [5] }], 'x'], started: true });
  assert.equal(g.target, 200);
  assert.equal(g.rounds.length, 1);
  assert.equal(g.rounds[0].length, 2);
});

test('setup needs two players', () => {
  assert.equal(R.applyOp(R.newGame(), { t: 'setup', players: [{ n: 'Solo' }] }).ok, false);
});

test('bank requires the expected round number (no duplicates from two phones)', () => {
  const g = game();
  const entries = [e({ nums: [5] }), e({ bust: true })];
  const a = R.applyOp(g, { t: 'bank', at: 0, entries });
  assert.ok(a.ok);
  const b = R.applyOp(a.game, { t: 'bank', at: 0, entries });
  assert.equal(b.ok, false);
  assert.equal(b.error, 'stale');
});

test('bank rejects the wrong number of entries', () => {
  assert.equal(R.applyOp(game(), { t: 'bank', at: 0, entries: [e({})] }).error, 'invalid');
});

test('winner at 200, ties play on, edits can undo a win', () => {
  let g = game();
  g = R.applyOp(g, { t: 'bank', at: 0, entries: [e({ manual: '199' }), e({ manual: '50' })] }).game;
  assert.equal(g.done, false);
  g = R.applyOp(g, { t: 'bank', at: 1, entries: [e({ manual: '1' }), e({ manual: '150' })] }).game;
  assert.equal(R.winnerIndex(g), -2);
  assert.equal(g.done, false);
  g = R.applyOp(g, { t: 'bank', at: 2, entries: [e({ manual: '10' }), e({ manual: '0' })] }).game;
  assert.equal(g.done, true);
  assert.equal(R.winnerIndex(g), 0);
  assert.equal(R.applyOp(g, { t: 'bank', at: 3, entries: [e({}), e({})] }).error, 'stale');
  g = R.applyOp(g, { t: 'edit', i: 2, entries: [e({ manual: '0' }), e({ manual: '0' })] }).game;
  assert.equal(g.done, false);
});

test('undo needs the current round count', () => {
  let g = game();
  g = R.applyOp(g, { t: 'bank', at: 0, entries: [e({}), e({})] }).game;
  assert.equal(R.applyOp(g, { t: 'undo', at: 5 }).error, 'stale');
  assert.equal(R.applyOp(g, { t: 'undo', at: 1 }).game.rounds.length, 0);
});

test('applyOp never mutates its input', () => {
  const g = game();
  const copy = structuredClone(g);
  R.applyOp(g, { t: 'bank', at: 0, entries: [e({ nums: [1] }), e({})] });
  assert.deepEqual(g, copy);
});

test('unknown ops are rejected', () => {
  assert.equal(R.applyOp(game(), { t: 'deleteEverything' }).ok, false);
  assert.equal(R.applyOp(game(), null).ok, false);
});

test('dealer rotates each round', () => {
  const g = game(['A', 'B', 'C']);
  assert.equal(R.dealerOf(g, 0).n, 'A');
  assert.equal(R.dealerOf(g, 4).n, 'B');
});

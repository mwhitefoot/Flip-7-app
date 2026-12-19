/**
 * Theme contract tests: every theme must supply every piece the app uses,
 * and its artwork must be well-formed for every mood and colour.
 * Run: npm test
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { THEMES, THEME_IDS, themeOf } from '../site/js/themes.js';
import { COLORS } from '../site/js/rules.js';

const WORDS = ['leader', 'kicker', 'steady', 'ready', 'more', 'deal', 'again'];
const SFX = ['tap', 'untap', 'chime', 'bust', 'flip7', 'win', 'hello'];
const balanced = (s) => (s.match(/<svg/g) || []).length === (s.match(/<\/svg>/g) || []).length;

test('there are exactly four themes in picker order', () => {
  assert.deepEqual(THEME_IDS, ['cats', 'space', 'castles', 'future']);
  assert.equal(themeOf('nope').id, 'cats');
});

for (const id of THEME_IDS) {
  const t = THEMES[id];
  test(`${id}: has every field`, () => {
    for (const k of ['id', 'name', 'blurb', 'meta', 'mascotColor', 'tile', 'avatar', 'mascot', 'finish', 'trophy', 'pattern', 'decor', 'flyer', 'particles', 'words', 'sfx']) assert.ok(t[k], `${id}.${k}`);
    for (const w of WORDS) assert.equal(typeof t.words[w], 'string', `${id}.words.${w}`);
    for (const s of SFX) assert.equal(typeof t.sfx[s], 'function', `${id}.sfx.${s}`);
    assert.ok(t.particles.palette.length && t.particles.shapes.length);
    assert.match(t.meta, /^#[0-9a-f]{6}$/i);
  });
  test(`${id}: artwork is well-formed`, () => {
    for (const c of COLORS) for (const mood of ['happy', 'sad', 'wide']) {
      const a = t.avatar(c, mood);
      assert.ok(a.startsWith('<svg') && balanced(a) && !a.includes('undefined') && !a.includes('NaN'), `${id} ${c} ${mood}`);
    }
    for (const s of [t.mascot(), t.finish(true), t.finish(false), t.trophy, t.decor()]) {
      assert.ok(balanced(s) && !s.includes('undefined') && !s.includes('NaN'));
    }
    for (let i = 0; i < 20; i++) { const f = t.flyer(); assert.ok(balanced(f.svg) && typeof f.glide === 'boolean'); }
    assert.match(t.pattern(), /^url\("data:image\/svg\+xml,/);
  });
  test(`${id}: moods look different`, () => {
    const c = COLORS[0];
    assert.notEqual(t.avatar(c, 'happy'), t.avatar(c, 'sad'));
    assert.notEqual(t.avatar(c, 'wide'), t.avatar(c, 'sad'));
  });
}

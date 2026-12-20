/**
 * Theme contract tests: every theme must supply every piece the app uses,
 * and its artwork must be well-formed for every mood and colour.
 * Run: npm test
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { THEMES, THEME_IDS, GROUPS, themeOf, tokenStyle, TOKEN_KEYS } from '../site/js/themes/index.js';
import { COLORS } from '../site/js/rules.js';

const WORDS = ['leader', 'kicker', 'steady', 'ready', 'more', 'deal', 'again'];
const SFX = ['tap', 'untap', 'chime', 'bust', 'flip7', 'win', 'hello'];
const balanced = (s) => (s.match(/<svg/g) || []).length === (s.match(/<\/svg>/g) || []).length;

test('45 themes, every group used, unknown ids fall back to cats', () => {
  assert.equal(THEME_IDS.length, 45);
  assert.equal(new Set(THEME_IDS).size, 45);
  for (const g of GROUPS) assert.ok(THEME_IDS.some((id) => THEMES[id].group === g), g);
  assert.equal(themeOf('nope').id, 'cats');
});

for (const id of THEME_IDS) {
  const t = THEMES[id];
  test(`${id}: has every field`, () => {
    for (const k of ['id', 'name', 'blurb', 'group', 'hear', 'palette', 'font', 'mascotColor', 'avatar', 'mascot', 'finish', 'trophy', 'pattern', 'decor', 'flyer', 'particles', 'words', 'sfx']) assert.ok(t[k], `${id}.${k}`);
    assert.ok(t.blurb.length <= 26, `${id} blurb too long for a card`);
    for (const dark of [false, true]) { const css = tokenStyle(t, dark); for (const k of TOKEN_KEYS) assert.match(css, new RegExp(`--${k}:#[0-9a-f]{6}`), `${id} token ${k}`); }
    for (const w of WORDS) assert.equal(typeof t.words[w], 'string', `${id}.words.${w}`);
    for (const s of SFX) assert.equal(typeof t.sfx[s], 'function', `${id}.sfx.${s}`);
    assert.ok(t.particles.palette.length && t.particles.shapes.length);
    for (const sh of t.particles.shapes) assert.ok(['heart', 'star', 'spark', 'circle', 'ring', 'diamond', 'hex', 'rect', 'snow', 'egg', 'bat', 'bubble', 'leaf', 'flame', 'note'].includes(sh), `${id} shape ${sh}`);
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

test('every theme draws all five moods, and each mood looks different', async () => {
  const { MOODS } = await import('../site/js/themes/kit.js');
  assert.deepEqual(MOODS, ['happy', 'laugh', 'wide', 'sad', 'angry']);
  for (const id of THEME_IDS) {
    const t = THEMES[id];
    const look = Object.fromEntries(MOODS.map((m) => [m, t.avatar(COLORS[1], m)]));
    for (const m of MOODS) assert.ok(look[m].startsWith('<svg') && balanced(look[m]) && !look[m].includes('undefined'), `${id} ${m}`);
    assert.equal(new Set(Object.values(look)).size, 5, `${id}: some moods look the same`);
  }
});

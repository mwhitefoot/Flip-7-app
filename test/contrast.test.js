/**
 * Colour contrast tests: every theme palette, in every mode it supports,
 * must keep text readable (WCAG 2.1 AA: 4.5:1 for normal text).
 * Run: npm test
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { THEMES, THEME_IDS } from '../site/js/themes/index.js';

const lum = (hex) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
export const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

/** [foreground, background, minimum, what it is] */
const PAIRS = [
  ['ink', 'card', 7, 'main text on cards'],
  ['ink', 'bg', 4.5, 'titles on the page background'],
  ['ink', 'line', 4.5, 'text on chips and rows'],
  ['soft', 'card', 4.5, 'secondary text on cards'],
  ['soft', 'line', 4.5, 'secondary text on rows'],
  ['btnInk', 'btn', 4.5, 'main button label'],
  ['ink', 'field', 4.5, 'typing in the name box'],
];

for (const id of THEME_IDS) {
  for (const mode of ['light', 'dark']) {
    const p = THEMES[id].palette[mode];
    if (!p) continue;
    test(`${id} (${mode}) text is readable`, () => {
      for (const [fg, bg, min, what] of PAIRS) {
        const r = ratio(p[fg], p[bg]);
        assert.ok(r >= min, `${id} ${mode}: ${what} (${fg} ${p[fg]} on ${bg} ${p[bg]}) is ${r.toFixed(2)}:1, needs ${min}:1`);
      }
      const onSun = ratio('#2a1530', p.sun);
      assert.ok(onSun >= 4.5, `${id} ${mode}: dark text on the highlight colour is ${onSun.toFixed(2)}:1`);
    });
  }
}

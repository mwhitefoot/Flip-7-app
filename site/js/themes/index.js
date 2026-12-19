/**
 * themes/index.js - The theme registry.
 *
 * To add a theme: create <id>.js next to this file (copy any theme as a
 * starting point; kit.js documents every field), import it below and add it
 * to LIST. test/themes.test.js checks it supplies every piece, and
 * test/contrast.test.js checks its colours are readable.
 */
import cats from './cats.js';
import redpanda from './redpanda.js';
import axolotl from './axolotl.js';
import dinosaurs from './dinosaurs.js';
import unicorns from './unicorns.js';
import dragons from './dragons.js';
import castles from './castles.js';
import christmas from './christmas.js';
import easter from './easter.js';
import halloween from './halloween.js';
import space from './space.js';
import underwater from './underwater.js';
import cars from './cars.js';
import planes from './planes.js';
import future from './future.js';

export { GROUPS, TOKEN_KEYS } from './kit.js';

/** Picker order: grouped, most popular first within each group. */
const LIST = [cats, redpanda, axolotl, dinosaurs, unicorns, dragons, castles, christmas, easter, halloween, space, underwater, cars, planes, future];

export const THEMES = Object.fromEntries(LIST.map((t) => [t.id, t]));
export const THEME_IDS = LIST.map((t) => t.id);
/** Look up a theme, falling back to cats. */
export const themeOf = (id) => THEMES[id] || cats;

/**
 * The colours to use for a theme right now. Themes with both palettes
 * follow the phone's dark mode; others always use the one they have.
 * @returns {{mode: 'light'|'dark', p: object}}
 */
export function paletteOf(t, prefersDark) {
  const mode = (prefersDark && t.palette.dark) || !t.palette.light ? 'dark' : 'light';
  return { mode, p: t.palette[mode] };
}

/** CSS custom properties for a theme, as an inline-style string (used for the page and for previews). */
export function tokenStyle(t, prefersDark) {
  const { mode, p } = paletteOf(t, prefersDark);
  const f = t.font;
  const fam = (name) => `${name},${name === 'Cinzel' ? 'Georgia,serif' : name === 'Orbitron' ? '"Segoe UI",system-ui,sans-serif' : '"Arial Rounded MT Bold",system-ui,sans-serif'}`;
  return [
    `color-scheme:${mode}`,
    ...Object.entries(p).map(([k, v]) => `--${k}:${v}`),
    `--fd:${fam(f.display)}`, `--fdw:${f.weight}`,
    `--fh:${fam(f.heading || f.display)}`, `--fhw:${f.headingWeight || f.weight}`,
  ].join(';');
}

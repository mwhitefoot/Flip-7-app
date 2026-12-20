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
import dogs from './dogs.js';
import penguins from './penguins.js';
import bees from './bees.js';
import frogs from './frogs.js';
import owls from './owls.js';
import pirates from './pirates.js';
import gnomes from './gnomes.js';
import fairies from './fairies.js';
import ninjas from './ninjas.js';
import monsters from './monsters.js';
import valentines from './valentines.js';
import fireworks from './fireworks.js';
import beach from './beach.js';
import snowday from './snowday.js';
import lunar from './lunar.js';
import egypt from './egypt.js';
import wildwest from './wildwest.js';
import safari from './safari.js';
import camping from './camping.js';
import volcano from './volcano.js';
import trains from './trains.js';
import diggers from './diggers.js';
import fireengines from './fireengines.js';
import submarines from './submarines.js';
import arcade from './arcade.js';
import birthday from './birthday.js';
import sweets from './sweets.js';
import disco from './disco.js';
import rockband from './rockband.js';
import football from './football.js';

export { GROUPS, TOKEN_KEYS } from './kit.js';

/** Picker order: grouped (the picker groups by theme.group), the original themes first within each group. */
const LIST = [
  cats, redpanda, axolotl, dinosaurs, dogs, penguins, bees, frogs,
  owls, unicorns, dragons, castles, pirates, gnomes, fairies, ninjas,
  monsters, christmas, easter, halloween, valentines, fireworks, beach, snowday,
  lunar, space, underwater, egypt, wildwest, safari, camping, volcano,
  cars, planes, future, trains, diggers, fireengines, submarines, arcade,
  birthday, sweets, disco, rockband, football,
];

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
  const FALLBACK = { Cinzel: 'Georgia,serif', Rye: 'Georgia,serif', Orbitron: '"Segoe UI",system-ui,sans-serif', 'Press Start 2P': '"Courier New",monospace', Pacifico: '"Brush Script MT",cursive' };
  const fam = (name) => `${name.includes(' ') ? `"${name}"` : name},${FALLBACK[name] || '"Arial Rounded MT Bold",system-ui,sans-serif'}`;
  return [
    `color-scheme:${mode}`,
    ...Object.entries(p).map(([k, v]) => `--${k}:${v}`),
    `--fd:${fam(f.display)}`, `--fdw:${f.weight}`,
    `--fh:${fam(f.heading || f.display)}`, `--fhw:${f.headingWeight || f.weight}`,
  ].join(';');
}

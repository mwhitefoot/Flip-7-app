/**
 * themes/kit.js - Shared building blocks for themes.
 *
 * Every theme file (cats.js, space.js, ...) calls defineTheme({...}). This
 * file supplies the SVG helpers, the shared face parts (eyes, mouths, blush),
 * sensible defaults, and a check that each theme has every field.
 *
 * Theme fields (required unless marked optional):
 *   id, name, blurb       picker text (blurb is a few words)
 *   group                 'Animals' | 'Fantasy' | 'Seasons' | 'Explore' | 'Machines' | 'Fun'
 *   hear                  one line describing the sounds, shown in the picker
 *   palette               { light?, dark? } colour tokens (see TOKEN_KEYS). Give one
 *                         or both; with both, the theme follows the phone's dark mode
 *   font (optional)       { display: CSS family, weight, heading, headingWeight, wide: true for wide fonts, glow }
 *                         Families: Fredoka, Nunito, Cinzel, Orbitron, Creepster, Press Start 2P, Rye, Pacifico
 *   mascotColor           the theme's own character colour
 *   avatar(c, mood)       player character in colour c; mood is one of MOODS: 'happy' | 'laugh' | 'wide'
 *                         | 'sad' | 'angry'. Use eyes()/mouth()/face() and isHappy()/isSad() and every
 *                         mood comes for free; a theme that draws its own eyes should handle all five
 *   mascotHands(optional) SVG for the paws/hands under the peeking mascot
 *   pattern()             tiled page background; return motif SVG markup for a 260x260 tile
 *   decor()               winner-screen backdrop (use svg(..., 'deco big') etc.)
 *   flyer()               { svg, glide } something that crosses the winner screen
 *   particles             { palette: [...], shapes: [...] } (shapes are drawn in fx.js)
 *   words                 wording; anything missing falls back to DEFAULT_WORDS
 *   sfx                   { tap, untap, chime, bust, flip7, win, hello } sound functions
 *   finish, trophy        (optional) progress-track end icon and winner trophy
 */

export const STAR = 'M12 0l3.5 7.6 8.3 1-6.1 5.7 1.6 8.2L12 18.4 4.7 22.5l1.6-8.2L.2 8.6l8.3-1z';
export const GROUPS = ['Animals', 'Fantasy', 'Seasons', 'Explore', 'Machines', 'Fun'];
/** Colour tokens every palette must define (they become CSS variables --<key>). */
export const TOKEN_KEYS = ['bg', 'card', 'ink', 'soft', 'line', 'field', 'btn', 'btnInk', 'btnSh', 'sun', 'sunSh', 'accent'];

/** Wrap SVG markup. */
export const svg = (body, cls = 'av', vb = '0 0 64 64') => `<svg class="${cls}" viewBox="${vb}" aria-hidden="true">${body}</svg>`;
/** A 260x260 background tile as a CSS url(). */
export const tile = (body) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="260" height="260">${body}</svg>`)}")`;
export const pick = (a) => a[Math.floor(Math.random() * a.length)];
/** Darken (amt < 0) or lighten (amt > 0) a #rrggbb colour, e.g. shade(c, -0.25) for a shadow. */
export function shade(hex, amt) {
  const to = amt < 0 ? 0 : 255;
  const k = Math.abs(amt);
  return '#' + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - k) + to * k).toString(16).padStart(2, '0')).join('');
}
/** A flyer that is one of the theme's own characters, in a random colour and happy mood. */
export const randomAvatar = (theme, colors) => ({ glide: false, svg: theme.avatar(pick(colors), pick(['happy', 'wide'])) });
/** Repeat a motif at several [x, y, scale, rotate] positions. */
export const scatter = (motif, spots) => spots.map(([x, y, s = 1, r = 0]) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${motif}</g>`).join('');

const INK = '#2a1530';
/** The five moods a character can show. */
export const MOODS = ['happy', 'laugh', 'wide', 'sad', 'angry'];
/** For theme art that only has two looks: laughing counts as happy, angry counts as sad. */
export const isHappy = (m) => m === 'happy' || m === 'laugh';
export const isSad = (m) => m === 'sad' || m === 'angry';

/**
 * Eyes for each mood. `dy` moves them up or down; `ink` changes their colour.
 *   happy  smiling arcs          laugh  squeezed shut (> <)
 *   wide   open, with sparkles   sad    worried brows, a tear
 *   angry  brows pulled down to the middle
 * Open eyes sit in a <g class="bl"> so the app can make them blink.
 */
export function eyes(mood, dy = 0, ink = INK) {
  const open = `<ellipse cx="23" cy="36" rx="4.6" ry="5.4" fill="${ink}"/><ellipse cx="41" cy="36" rx="4.6" ry="5.4" fill="${ink}"/><circle cx="21.4" cy="34" r="1.8" fill="#fff"/><circle cx="39.4" cy="34" r="1.8" fill="#fff"/><circle cx="25" cy="38.4" r=".9" fill="#fff"/><circle cx="43" cy="38.4" r=".9" fill="#fff"/>`;
  const e = {
    happy: `<path d="M19 36 q4 -5 8 0 M37 36 q4 -5 8 0" stroke="${ink}" stroke-width="2.8" fill="none" stroke-linecap="round"/>`,
    laugh: `<path d="M18.5 32.5 l7.5 3.5 -7.5 3.5 M45.5 32.5 l-7.5 3.5 7.5 3.5" stroke="${ink}" stroke-width="2.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
    sad: `<path d="M18 31.5 l7 -2.6 M46 31.5 l-7 -2.6" stroke="${ink}" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="23" cy="37" rx="3" ry="3.6" fill="${ink}"/><ellipse cx="41" cy="37" rx="3" ry="3.6" fill="${ink}"/><circle cx="22" cy="35.8" r="1" fill="#fff"/><circle cx="40" cy="35.8" r="1" fill="#fff"/><path d="M45 40 q-2 3.6 0 5 q2 -1.4 0 -5z" fill="#7cc6ff"/>`,
    angry: `<path d="M17 29.5 l9.5 4.2 M47 29.5 l-9.5 4.2" stroke="${ink}" stroke-width="3" stroke-linecap="round"/><ellipse cx="23" cy="37.5" rx="3.4" ry="3.2" fill="${ink}"/><ellipse cx="41" cy="37.5" rx="3.4" ry="3.2" fill="${ink}"/>`,
    wide: `<g class="bl">${open}</g>`,
  };
  return `<g transform="translate(0 ${dy})">${e[mood] || e.wide}</g>`;
}
/** Mouth centred at x=32: a smile, a frown, an open laugh or a cross grimace. */
export function mouth(mood, y = 45, ink = INK) {
  if (mood === 'sad') return `<path d="M28 ${y + 2} q4 -3.5 8 0" stroke="${ink}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  if (mood === 'angry') return `<path d="M27 ${y + 1.5} q2.5 -2 5 0 q2.5 2 5 0" stroke="${ink}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
  if (mood === 'laugh') return `<path d="M26 ${y - 1} q6 0 12 0 q-1 8 -6 8 q-5 0 -6 -8z" fill="${ink}"/><path d="M29 ${y + 4.5} q3 -2.4 6 0 q-1 2.4 -3 2.4 q-2 0 -3 -2.4z" fill="#ff7f9a"/>`;
  return `<path d="M28 ${y} q4 4 8 0" stroke="${ink}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
}
export const blush = (y = 43, x1 = 15, x2 = 49) => `<ellipse cx="${x1}" cy="${y}" rx="4.4" ry="2.6" fill="#ff7fa8" opacity=".6"/><ellipse cx="${x2}" cy="${y}" rx="4.4" ry="2.6" fill="#ff7fa8" opacity=".6"/>`;
/** Eyes + mouth + blush in one go. */
export const face = (mood, { dy = 0, mouthY = 45, blushY = 43, ink = INK } = {}) => eyes(mood, dy, ink) + mouth(mood, mouthY, ink) + blush(blushY);

/** Two round paws/hands for the peeking mascot. */
export const hands = (fill, detail = '') => svg(`<ellipse cx="30" cy="14" rx="15" ry="11" fill="${fill}"/><ellipse cx="74" cy="14" rx="15" ry="11" fill="${fill}"/>${detail}`, 'paws', '0 0 104 30');

/** Default finish icon: a star. */
export const starFinish = (on, off = '#fff3c4', done = '#ffc93c') => svg(`<path d="${STAR}" fill="${on ? done : off}" stroke="#3a1f3d" stroke-width="1.2" stroke-linejoin="round"/>`, 'finish', '0 0 24 24');
/** Default trophy: a crown. */
export const crown = (gold = '#ffc93c', gem = '#ff5d8f') => svg(`<path d="M4 34 L8 8 L20 22 L30 4 L40 22 L52 8 L56 34Z" fill="${gold}" stroke="#3a1f3d" stroke-width="2.5" stroke-linejoin="round"/><circle cx="30" cy="27" r="3.5" fill="${gem}"/>`, 'trophy', '0 0 60 40');

export const DEFAULT_WORDS = {
  leader: 'In the lead', kicker: 'The winner is', steady: 'Steady going', ready: 'Ready to flip',
  more: 'Party again!', deal: 'Deal me in', again: 'New game, same players',
};

/** Fill in defaults and check a theme definition. Throws if anything is missing. */
export function defineTheme(t) {
  const out = {
    finish: (on) => starFinish(on),
    trophy: crown(),
    mascotHands: () => hands(t.mascotColor),
    font: { display: 'Fredoka', weight: 700 },
    ...t,
    words: { ...DEFAULT_WORDS, ...t.words },
  };
  out.mascot = () => out.avatar(out.mascotColor, 'wide') + out.mascotHands();
  const need = ['id', 'name', 'blurb', 'group', 'hear', 'palette', 'mascotColor', 'avatar', 'pattern', 'decor', 'flyer', 'particles', 'sfx'];
  for (const k of need) if (!out[k]) throw new Error(`Theme ${t.id || '?'} is missing ${k}`);
  if (!GROUPS.includes(out.group)) throw new Error(`Theme ${t.id}: unknown group ${out.group}`);
  for (const mode of ['light', 'dark']) {
    const p = out.palette[mode];
    if (p) for (const k of TOKEN_KEYS) if (!p[k]) throw new Error(`Theme ${t.id}: palette.${mode}.${k} missing`);
  }
  if (!out.palette.light && !out.palette.dark) throw new Error(`Theme ${t.id}: needs a palette`);
  return out;
}

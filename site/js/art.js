/**
 * art.js - Inline SVG artwork: player cats, stars, rainbows, icons and the
 * tiled cat-and-star page background. Everything is drawn in code, so the app
 * needs no image downloads and works offline.
 *
 * All functions return SVG markup strings. Colours passed in must already be
 * trusted (player colours are restricted to rules.COLORS).
 */

const CAT_HEAD = 'M10 26 L13 6 L27 17 Q32 16 37 17 L51 6 L54 26 Q58 34 56 42 Q52 58 32 58 Q12 58 8 42 Q6 34 10 26Z';
export const STAR_PATH = 'M12 0l3.5 7.6 8.3 1-6.1 5.7 1.6 8.2L12 18.4 4.7 22.5l1.6-8.2L.2 8.6l8.3-1z';

const EYES = {
  happy: '<path d="M19 36 q4 -5 8 0 M37 36 q4 -5 8 0" stroke="#2a1530" stroke-width="2.6" fill="none" stroke-linecap="round"/>',
  sad: '<path d="M19 34 l7 3 M45 34 l-7 3" stroke="#2a1530" stroke-width="2.6" stroke-linecap="round"/><ellipse cx="23" cy="39" rx="2.6" ry="3.2" fill="#2a1530"/><ellipse cx="41" cy="39" rx="2.6" ry="3.2" fill="#2a1530"/>',
  wide: '<ellipse cx="23" cy="36" rx="3.6" ry="4.6" fill="#2a1530"/><ellipse cx="41" cy="36" rx="3.6" ry="4.6" fill="#2a1530"/><circle cx="24.4" cy="34.4" r="1.4" fill="#fff"/><circle cx="42.4" cy="34.4" r="1.4" fill="#fff"/>',
};

/**
 * A cat face in the given colour.
 * @param {string} color  trusted CSS colour
 * @param {'happy'|'sad'|'wide'} mood
 */
export function cat(color, mood = 'wide') {
  return `<svg class="av" viewBox="0 0 64 64" aria-hidden="true"><path d="${CAT_HEAD}" fill="${color}"/>`
    + '<path d="M15 11 L17 22 L23 17Z M49 11 L47 22 L41 17Z" fill="#fff" opacity=".45"/>'
    + '<ellipse cx="32" cy="47" rx="11" ry="8" fill="#fff" opacity=".28"/>'
    + (EYES[mood] || EYES.wide)
    + '<path d="M29.4 42.5 h5.2 l-2.6 3z" fill="#ff7fa8"/>'
    + '<path d="M32 45.5 q-2.6 3.6 -5.4 1.6 M32 45.5 q2.6 3.6 5.4 1.6" stroke="#2a1530" stroke-width="1.7" fill="none" stroke-linecap="round"/>'
    + '<ellipse cx="16" cy="44" rx="4.2" ry="2.5" fill="#ff7fa8" opacity=".6"/><ellipse cx="48" cy="44" rx="4.2" ry="2.5" fill="#ff7fa8" opacity=".6"/></svg>';
}

/** Two front paws, drawn under the setup screen's peeking cat. */
export const paws = (color) => `<svg viewBox="0 0 104 30" class="paws" aria-hidden="true"><ellipse cx="30" cy="14" rx="15" ry="11" fill="${color}"/><ellipse cx="74" cy="14" rx="15" ry="11" fill="${color}"/><path d="M23 14v6M30 14v6M37 14v6M67 14v6M74 14v6M81 14v6" stroke="#c4531f" stroke-width="2" stroke-linecap="round"/></svg>`;

/** The finish-line star at the end of each progress track. */
export const finishStar = (fill) => `<svg viewBox="0 0 24 24" class="finish" aria-hidden="true"><path d="${STAR_PATH}" fill="${fill}" stroke="#3a1f3d" stroke-width="1.2" stroke-linejoin="round"/></svg>`;

/** The winner's crown. */
export const crown = '<svg class="crownSvg" viewBox="0 0 60 40" aria-hidden="true"><path d="M4 34 L8 8 L20 22 L30 4 L40 22 L52 8 L56 34Z" fill="#ffc93c" stroke="#3a1f3d" stroke-width="2.5" stroke-linejoin="round"/><circle cx="30" cy="27" r="3.5" fill="#ff5d8f"/></svg>';

const RAINBOW = ['#ff5a5a', '#ff9f3d', '#ffd84d', '#4fd17a', '#4da6ff', '#9b6cf0'];
/** A rainbow arch with cloud ends, used on the winner screen. */
export const rainbow = (cls = '') => `<svg class="rbw ${cls}" viewBox="0 0 200 104" aria-hidden="true">`
  + RAINBOW.map((c, i) => `<path d="M${8 + i * 9} 100 A${92 - i * 9} ${92 - i * 9} 0 0 1 ${192 - i * 9} 100" stroke="${c}" stroke-width="9.5" fill="none"/>`).join('')
  + '<g fill="#fff"><circle cx="16" cy="98" r="10"/><circle cx="30" cy="100" r="9"/><circle cx="184" cy="98" r="10"/><circle cx="170" cy="100" r="9"/></g></svg>';

/** Small line icons. */
const line = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
export const ICONS = {
  left: line('M15 5l-7 7 7 7'),
  right: line('M9 5l7 7-7 7'),
  soundOn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5L6 9H3v6h3l5 4z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 010 7M18.5 5.5a9 9 0 010 13"/></svg>',
  soundOff: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5L6 9H3v6h3l5 4z" fill="currentColor"/><path d="M22 9l-6 6M16 9l6 6"/></svg>',
};

/** Tiled page background: faint cat heads, paw dots and stars. Returns a CSS url(). */
export function backgroundPattern() {
  const s = `<svg xmlns="http://www.w3.org/2000/svg" width="260" height="260"><g fill="#fff" opacity=".32"><path transform="translate(18 24) rotate(-12 32 32)" d="${CAT_HEAD}"/><path transform="translate(150 140) rotate(10 32 32) scale(.85)" d="${CAT_HEAD}"/></g><g fill="#ffe27a" opacity=".75"><path transform="translate(170 30) scale(.9)" d="${STAR_PATH}"/><path transform="translate(40 170) scale(.6)" d="${STAR_PATH}"/><path transform="translate(225 225) scale(.45)" d="${STAR_PATH}"/><path transform="translate(110 95) scale(.4)" d="${STAR_PATH}"/></g><g fill="#fff" opacity=".5"><circle cx="130" cy="40" r="2"/><circle cx="235" cy="110" r="2.5"/><circle cx="95" cy="230" r="2"/><circle cx="20" cy="120" r="1.8"/></g></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(s)}")`;
}

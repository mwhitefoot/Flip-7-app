/** Valentine's: hearts, love letters and a music box. */
import { defineTheme, randomAvatar, svg, tile, face, hands, scatter, shade, isHappy } from './kit.js';
import { tone, bell, kalimba, thump, noise } from '../sound.js';

const HEART = 'M0 9 C-14 0 -12 -11 -5 -11 C-2 -11 0 -8 0 -6 C0 -8 2 -11 5 -11 C12 -11 14 0 0 9Z';
const LETTER = '<rect x="-14" y="-10" width="28" height="20" rx="2" fill="#fff"/><path d="M-14 -10 L0 2 L14 -10" stroke="#e0a3b8" stroke-width="2" fill="none"/><path transform="translate(0 4) scale(.35)" d="' + HEART + '" fill="#e8336d"/>';
const beat = (at = 0, vol = 0.32) => { thump(at, 90, vol); thump(at + 0.18, 80, vol * 0.7); };

export default defineTheme({
  id: 'valentines', name: "Valentine's", blurb: 'Hearts and love letters', group: 'Seasons',
  hear: 'A music box, heartbeats and little kisses',
  mascotColor: '#ff5d8f',
  font: { display: 'Fredoka', weight: 700, heading: 'Pacifico', headingWeight: 400 },
  palette: {
    light: { bg: '#ffd9e5', card: '#fffafc', ink: '#3a0f22', soft: '#7a3a56', line: '#ffe8ef', field: '#ffffff', btn: '#c2185b', btnInk: '#ffffff', btnSh: '#7c0e3a', sun: '#ffd1e0', sunSh: '#e07aa0', accent: '#d81b60' },
    dark: { bg: '#2a0c1a', card: '#3d1427', ink: '#fff0f5', soft: '#e6b3c7', line: '#5a2039', field: '#2a0c1a', btn: '#ff8fb5', btnInk: '#2a0c1a', btnSh: '#c2185b', sun: '#ffd1e0', sunSh: '#e07aa0', accent: '#ff8fb5' },
  },
  avatar: (c, mood = 'wide') => svg(`<path d="M32 59 C9 45 3 33 5 22 C7 10 22 5 32 18 C42 5 57 10 59 22 C61 33 55 45 32 59Z" fill="${c}"/>
    <ellipse cx="18" cy="20" rx="6" ry="3.5" fill="#fff" opacity=".4" transform="rotate(-30 18 20)"/>
    ${face(mood, { dy: -3, mouthY: 42, blushY: 39 })}
    ${isHappy(mood) ? `<path transform="translate(52 10) scale(.35)" d="${HEART}" fill="${shade(c, -0.25)}"/>` : ''}`),
  mascotHands: () => hands('#ff5d8f'),
  finish: (on) => svg(`<path transform="translate(12 13) scale(.9)" d="${HEART}" fill="${on ? '#e8336d' : '#f3d3de'}"/>`, 'finish', '0 0 24 24'),
  trophy: svg(`<path transform="translate(30 22) scale(1.6)" d="${HEART}" fill="#e8336d" stroke="#3a0f22" stroke-width="1.4"/><path d="M6 30 L54 10" stroke="#ffc93c" stroke-width="3"/><path d="M54 10 l-8 0 4 6z" fill="#ffc93c"/>`, 'trophy', '0 0 60 40'),
  pattern: () => tile(`<g fill="#e8336d" opacity=".25">${scatter(`<path d="${HEART}"/>`, [[40, 40, 1.4, -15], [200, 60, 1], [120, 150, 1.6, 10], [40, 220, 1.1], [220, 210, 1.3, -10]])}</g>${scatter(LETTER, [[160, 120, 1, -12], [80, 90, 0.8, 15]])}`),
  decor: () => svg(`<path d="M80 190 q10 -40 -10 -80" stroke="#7a3a56" stroke-width="2" fill="none"/><path d="M160 190 q-10 -50 10 -96" stroke="#7a3a56" stroke-width="2" fill="none"/><path transform="translate(70 76) scale(4.4)" d="${HEART}" fill="#ff5d8f"/><path transform="translate(170 60) scale(5.2)" d="${HEART}" fill="#e8336d"/><ellipse cx="156" cy="40" rx="8" ry="5" fill="#fff" opacity=".5"/>`, 'deco big', '0 0 240 200'),
  flyer() {
    if (Math.random() < 0.4) return { glide: true, svg: svg(`<path d="M18 28 q-14 -12 -14 2 q8 -2 14 4z M46 28 q14 -12 14 2 q-8 -2 -14 4z" fill="#fff"/><path transform="translate(32 34) scale(1.6)" d="${HEART}" fill="${['#ff5d8f', '#e8336d', '#ff8fb5'][Math.floor(Math.random() * 3)]}"/>`) };
    return randomAvatar(this, ['#ff5d8f', '#e8336d', '#ff8fb5', '#c2185b', '#ff7a7a']);
  },
  particles: { palette: ['#ff5d8f', '#e8336d', '#ffd1e0', '#ffffff', '#ffc93c'], shapes: ['heart', 'heart', 'circle', 'star'] },
  words: { leader: 'Sweetheart', kicker: 'Most loved', steady: 'Heart holding steady', ready: 'Ready to fall for it', more: 'Love it, again!', deal: 'Deal with love', again: 'New game, same sweethearts' },
  sfx: {
    tap: () => bell(2093, 0, 0.08, 0.5),
    untap: () => bell(1568, 0, 0.06, 0.4),
    chime: () => kalimba([1047, 1319, 1568], 0, 0.12),
    bust: () => { tone(880, 440, 0.3, 'sine', 0.13); tone(660, 330, 0.5, 'sine', 0.12, 0.3); },
    flip7: () => { beat(0); beat(0.5); kalimba([1568, 1976, 2349, 3136], 0.9, 0.1); },
    win: () => {
      kalimba([1047, 1175, 1319, 1568, 1319, 1175, 1047, 1175, 1319, 1047, 880, 1047, 1319, 1568, 2093], 0.1, 0.24);
      beat(0.1, 0.24); beat(1.1, 0.24); beat(2.1, 0.24);
      for (let i = 0; i < 5; i++) noise(0.04, 4000, 2500, 0.08, 0.6 + i * 0.7, 2);
    },
    hello: () => { noise(0.04, 4200, 2600, 0.12, 0, 2); bell(1760, 0.06, 0.08, 0.6); },
  },
});

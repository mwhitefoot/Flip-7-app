/** Ninjas: cherry blossom, shuriken, gongs and taiko. */
import { defineTheme, randomAvatar, svg, tile, eyes, hands, scatter, shade, isSad } from './kit.js';
import { tone, noise, thump, bell, kalimba } from '../sound.js';

const STAR4 = '<path d="M0 -12 L3 -3 L12 0 L3 3 L0 12 L-3 3 L-12 0 L-3 -3Z"/><circle r="2.4" fill="#fff"/>';
const BLOSSOM = '<g fill="#ffb3cf">' + [0, 72, 144, 216, 288].map((r) => `<ellipse cx="0" cy="-6" rx="4" ry="6" transform="rotate(${r})"/>`).join('') + '</g><circle r="2.4" fill="#ff6fa0"/>';
const swish = (at = 0, vol = 0.14) => noise(0.18, 3500, 900, vol, at, 1.2);
const gong = (at = 0, f = 98, vol = 0.2) => { bell(f, at, vol, 2.4); bell(f * 2.76, at, vol * 0.4, 1.6); noise(0.3, 600, 200, vol * 0.3, at, 1); };
/** In-scale (Japanese pentatonic) notes. */
const PENTA = [587, 622, 784, 880, 932, 1175, 1245, 1568];

export default defineTheme({
  id: 'ninjas', name: 'Ninjas', blurb: 'Blossom and shuriken', group: 'Fantasy',
  hear: 'Swishes, a gong, taiko drums and a koto melody',
  mascotColor: '#2d2f45',
  palette: {
    light: { bg: '#f5e1e6', card: '#fffafb', ink: '#1d1724', soft: '#57495e', line: '#f6e8ec', field: '#ffffff', btn: '#1d1724', btnInk: '#ffffff', btnSh: '#000000', sun: '#ffb3cf', sunSh: '#c46a8c', accent: '#c4302b' },
    dark: { bg: '#141320', card: '#201e33', ink: '#f7f2ff', soft: '#beb6d6', line: '#34314f', field: '#141320', btn: '#ff5f57', btnInk: '#1a0b0a', btnSh: '#b5302a', sun: '#ffb3cf', sunSh: '#c46a8c', accent: '#ff8fb0' },
  },
  avatar: (c, mood = 'wide') => svg(`<path d="M52 22 q10 -2 10 ${isSad(mood) ? 14 : 4} M52 24 q8 4 6 ${isSad(mood) ? 16 : 10}" stroke="#d6312b" stroke-width="4" fill="none" stroke-linecap="round"/>
    <ellipse cx="32" cy="36" rx="24" ry="24" fill="${c}"/>
    <rect x="8" y="20" width="48" height="6" rx="3" fill="#d6312b"/>
    <path d="M12 30 h40 q4 0 4 4 v6 q0 4 -4 4 h-40 q-4 0 -4 -4 v-6 q0 -4 4 -4z" fill="#ffe3c4"/>
    ${eyes(mood, 1)}
    <path d="M16 50 q16 6 32 0" stroke="${shade(c, 0.25)}" stroke-width="2" fill="none" opacity=".6"/>`),
  mascotHands: () => hands('#2d2f45', '<path d="M18 16 h24 M62 16 h24" stroke="#d6312b" stroke-width="3"/>'),
  finish: (on) => svg(`<g transform="translate(12 12) scale(.85)" fill="${on ? '#c4302b' : '#d9cdd5'}">${STAR4}</g>`, 'finish', '0 0 24 24'),
  trophy: svg('<path d="M4 14 q26 -14 52 0 l-4 4 q-22 -10 -44 0z" fill="#c4302b" stroke="#1d1724" stroke-width="2"/><path d="M12 18 h36 M16 18 v20 M44 18 v20 M10 24 h40" stroke="#1d1724" stroke-width="3"/>', 'trophy', '0 0 60 40'),
  pattern: () => tile(`<g opacity=".7">${scatter(BLOSSOM, [[40, 40, 1.2], [170, 90], [90, 170, 1.1], [220, 220, 0.9], [200, 20, 0.8]])}</g><g fill="#1d1724" opacity=".14">${scatter(STAR4, [[120, 60, 1.3, 20], [40, 220, 1.1, 10], [230, 150, 1.2, 40]])}</g><path d="M0 130 q40 -14 80 -8" stroke="#5a3a40" stroke-width="3" fill="none" opacity=".25"/>`),
  decor: () => svg('<circle cx="120" cy="96" r="70" fill="#ff8a7a" opacity=".85"/><path d="M50 120 h140 l-14 -16 h-112z" fill="#1d1724"/><rect x="72" y="120" width="96" height="16" fill="#3a2e3f"/><path d="M60 136 h120 l-12 -10 h-96z M80 158 h80 l-10 -10 h-60z" fill="#1d1724"/><rect x="86" y="136" width="68" height="14" fill="#3a2e3f"/><rect x="96" y="158" width="48" height="30" fill="#3a2e3f"/><path d="M0 188 h240 v12 h-240z" fill="#1d1724"/><g opacity=".9">' + scatter(BLOSSOM, [[30, 40, 1.4], [200, 30, 1.2], [214, 150, 1]]) + '</g>', 'deco big ground', '0 0 240 200'),
  flyer() {
    if (Math.random() < 0.35) return { glide: false, svg: svg(`<g transform="translate(32 32) scale(2.2)" fill="#3a3d5c">${STAR4}</g>`) };
    return randomAvatar(this, ['#2d2f45', '#1d1724', '#3a2f5c', '#5a2430', '#24443a']);
  },
  particles: { palette: ['#ffb3cf', '#ff6fa0', '#ffffff', '#c4302b', '#ffe3c4'], shapes: ['leaf', 'star', 'diamond'] },
  words: { leader: 'Shadow leader', kicker: 'Grand master', steady: 'Silent and steady', ready: 'Ready, silently', more: 'Strike again!', deal: 'Enter the dojo', again: 'New game, same clan' },
  sfx: {
    tap: () => { swish(0, 0.2); tone(1200, 900, 0.05, 'sine', 0.08); },
    untap: () => tone(900, 600, 0.06, 'sine', 0.1),
    chime: () => kalimba([PENTA[2], PENTA[3], PENTA[5]], 0, 0.1),
    bust: () => gong(0, 98, 0.2),
    flip7: () => { swish(0); swish(0.12); swish(0.24); thump(0.4, 140, 0.3); kalimba([PENTA[5], PENTA[6], PENTA[7]], 0.55, 0.1); },
    win: () => {
      gong(0, 110, 0.18);
      for (let i = 0; i < 12; i++) thump(0.3 + i * 0.25, i % 4 === 3 ? 90 : 130, i % 4 === 3 ? 0.32 : 0.22);
      kalimba([PENTA[0], PENTA[2], PENTA[3], PENTA[4], PENTA[3], PENTA[2], PENTA[3], PENTA[5], PENTA[6], PENTA[5], PENTA[7]], 0.4, 0.26);
      swish(3.4); gong(3.7, 131, 0.14);
    },
    hello: () => { swish(0); bell(1568, 0.12, 0.08, 0.6); },
  },
});

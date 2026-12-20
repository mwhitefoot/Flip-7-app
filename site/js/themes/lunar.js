/** Lunar New Year: lanterns, lucky coins, drums and gongs. */
import { defineTheme, randomAvatar, svg, tile, face, hands, scatter, shade } from './kit.js';
import { tone, noise, thump, bell, kalimba } from '../sound.js';

const LANTERN = '<path d="M0 -16 v4" stroke="#ffc93c" stroke-width="2"/><rect x="-6" y="-13" width="12" height="4" rx="1" fill="#ffc93c"/><ellipse cy="0" rx="12" ry="10" fill="#e3262f"/><path d="M-4 -9 q-4 9 0 18 M4 -9 q4 9 0 18" stroke="#ffc93c" stroke-width="1" fill="none"/><rect x="-6" y="9" width="12" height="3" rx="1" fill="#ffc93c"/><path d="M0 12 v8" stroke="#ffc93c" stroke-width="2"/>';
const COIN = '<circle r="8" fill="#ffc93c" stroke="#b8860b" stroke-width="1.5"/><rect x="-3" y="-3" width="6" height="6" fill="#e3262f"/>';
const CLOUD = '<path d="M-16 4 q0 -8 8 -8 q2 -6 8 -6 q6 0 8 6 q8 0 8 8z" fill="none" stroke-width="2.4" stroke-linecap="round"/><path d="M-6 2 q4 -4 8 0" fill="none" stroke-width="2"/>';
const PENTA = [523, 587, 659, 784, 880, 1047, 1175, 1319];
const gong = (at = 0, f = 110, vol = 0.18) => { bell(f, at, vol, 2.2); bell(f * 2.4, at, vol * 0.4, 1.4); noise(0.4, 900, 300, vol * 0.3, at, 1); };
const cymbal = (at = 0, vol = 0.1) => noise(0.4, 7000, 5000, vol, at, 0.8);
const crackers = (at = 0, n = 14) => { for (let i = 0; i < n; i++) noise(0.03, 3000, 1800, 0.16, at + i * 0.07 + Math.random() * 0.03, 2); };

export default defineTheme({
  id: 'lunar', name: 'Lunar New Year', blurb: 'Lanterns and lucky coins', group: 'Seasons',
  hear: 'Lion-dance drums, cymbals, gongs and firecrackers',
  mascotColor: '#e3262f',
  palette: {
    light: { bg: '#fbe0c2', card: '#fffaf0', ink: '#3a0d0d', soft: '#74372a', line: '#fceedb', field: '#ffffff', btn: '#c41e1e', btnInk: '#ffffff', btnSh: '#7d1010', sun: '#ffc93c', sunSh: '#b8860b', accent: '#b8170f' },
    dark: { bg: '#2a0a0a', card: '#3d1210', ink: '#fff4e0', soft: '#eac39a', line: '#5c1d17', field: '#2a0a0a', btn: '#ffc93c', btnInk: '#2a0a0a', btnSh: '#b8860b', sun: '#ffc93c', sunSh: '#b8860b', accent: '#ff7a5a' },
  },
  avatar: (c, mood = 'wide') => svg(`<path d="M32 0 v6" stroke="#ffc93c" stroke-width="3"/><rect x="20" y="6" width="24" height="7" rx="2" fill="#ffc93c"/>
    <ellipse cx="32" cy="35" rx="27" ry="23" fill="${c}"/>
    <path d="M22 13 q-10 22 0 44 M42 13 q10 22 0 44" stroke="${shade(c, -0.25)}" stroke-width="2" fill="none"/>
    <rect x="20" y="55" width="24" height="6" rx="2" fill="#ffc93c"/><path d="M28 61 v3 M32 61 v3 M36 61 v3" stroke="#ffc93c" stroke-width="2"/>
    ${face(mood, { dy: -1, mouthY: 44, blushY: 42 })}`),
  mascotHands: () => hands('#ffc93c'),
  finish: (on) => svg(`<g transform="translate(12 12) scale(.8)">${on ? COIN : COIN.replace('#ffc93c', '#eadbc6').replace('#e3262f', '#d8c3b0')}</g>`, 'finish', '0 0 24 24'),
  trophy: svg(`<g transform="translate(30 20) scale(1.5)">${LANTERN}</g>`, 'trophy', '0 0 60 40'),
  pattern: () => tile(`${scatter(LANTERN, [[40, 50, 1.2], [200, 160, 1]])}<g opacity=".8">${scatter(COIN, [[160, 50, 0.9], [70, 200, 1]])}</g><g stroke="#c41e1e" opacity=".3">${scatter(CLOUD, [[110, 120, 1.4], [230, 240, 1], [20, 140, 1.1]])}</g>`),
  decor: () => svg(`<path d="M0 24 q120 40 240 0" stroke="#3a0d0d" stroke-width="2" fill="none"/>${scatter(LANTERN, [[40, 52, 2.2], [120, 70, 2.6], [200, 52, 2.2]])}<g opacity=".9">${scatter(COIN, [[60, 170, 1.6], [110, 180, 1.4], [180, 168, 1.8]])}</g>`, 'deco big', '0 0 240 200'),
  flyer() {
    if (Math.random() < 0.3) return { glide: false, svg: svg('<rect x="16" y="8" width="32" height="48" rx="4" fill="#e3262f"/><path d="M16 18 l16 10 16 -10" stroke="#ffc93c" stroke-width="2" fill="none"/><circle cx="32" cy="38" r="7" fill="#ffc93c"/>') };
    return { ...randomAvatar(this, ['#e3262f', '#ff5a3c', '#c41e1e', '#ff8a3c', '#ffb12b']), glide: true };
  },
  particles: { palette: ['#ffc93c', '#e3262f', '#ff7a5a', '#ffffff', '#ffe08a'], shapes: ['circle', 'diamond', 'spark'] },
  words: { leader: 'Lucky leader', kicker: 'Luckiest of all', steady: 'Steady fortune', ready: 'Ready for luck', more: 'More luck!', deal: 'Let the festival begin', again: 'New year, same family' },
  sfx: {
    tap: () => bell(1760, 0, 0.08, 0.4),
    untap: () => bell(1319, 0, 0.06, 0.35),
    chime: () => kalimba([PENTA[2], PENTA[3], PENTA[5]], 0, 0.1),
    bust: () => gong(0, 98, 0.2),
    flip7: () => { crackers(0, 10); gong(0.8, 147, 0.15); },
    win: () => {
      for (let i = 0; i < 16; i++) { thump(0.1 + i * 0.22, i % 4 === 0 ? 90 : 140, i % 4 === 0 ? 0.3 : 0.2); if (i % 2 === 1) cymbal(0.1 + i * 0.22, 0.07); }
      kalimba([PENTA[0], PENTA[1], PENTA[2], PENTA[4], PENTA[2], PENTA[1], PENTA[2], PENTA[4], PENTA[5], PENTA[7]], 0.3, 0.3);
      crackers(3.6, 14); gong(3.5, 110, 0.14);
    },
    hello: () => { gong(0, 147, 0.14); },
  },
});

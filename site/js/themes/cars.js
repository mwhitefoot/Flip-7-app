/** Cars: racing, revs and horns. */
import { defineTheme, svg, tile, pick, eyes, scatter } from './kit.js';
import { tone, engine, noise, woodblock } from '../sound.js';

const CHECK = '<g>' + [0, 1, 2, 3].map((r) => [0, 1, 2, 3].map((c) => ((r + c) % 2 ? `<rect x="${c * 4}" y="${r * 4}" width="4" height="4"/>` : '')).join('')).join('') + '</g>';
const sideCar = (c) => svg(`<path d="M4 40 q0 -8 8 -9 l8 -9 q3 -3 8 -3 h12 q5 0 8 4 l6 8 q10 1 10 9 v4 h-60z" fill="${c}"/><path d="M22 30 l5 -6 h8 v6z M38 30 v-6 h4 l5 6z" fill="#d9f2ff"/><circle cx="16" cy="44" r="7" fill="#2b2f36"/><circle cx="16" cy="44" r="3" fill="#cfd6df"/><circle cx="48" cy="44" r="7" fill="#2b2f36"/><circle cx="48" cy="44" r="3" fill="#cfd6df"/><path d="M0 36 h-10 M0 40 h-14" stroke="#aab4c3" stroke-width="2" stroke-linecap="round"/>`, 'av', '-14 0 78 64');
const horn = (at = 0, vol = 0.07) => { tone(440, 440, 0.16, 'square', vol, at); tone(554, 554, 0.16, 'square', vol, at); };

export default defineTheme({
  id: 'cars', name: 'Cars', blurb: 'Revs and chequered flags', group: 'Machines',
  hear: 'Indicator clicks, horns, engine revs and tyre squeals',
  mascotColor: '#e10600',
  palette: {
    light: { bg: '#e6e9ee', card: '#ffffff', ink: '#1d2430', soft: '#4e5a6c', line: '#eef1f5', field: '#ffffff', btn: '#c40500', btnInk: '#ffffff', btnSh: '#7a0300', sun: '#ffd400', sunSh: '#b39400', accent: '#e10600' },
    dark: { bg: '#14171c', card: '#1f242c', ink: '#f2f5f8', soft: '#aab4c3', line: '#2f3742', field: '#14171c', btn: '#ffd400', btnInk: '#14171c', btnSh: '#a88c00', sun: '#ffd400', sunSh: '#a88c00', accent: '#ff5a4e' },
  },
  avatar: (c, mood = 'wide') => svg(`<rect x="7" y="47" width="11" height="12" rx="3" fill="#2b2f36"/><rect x="46" y="47" width="11" height="12" rx="3" fill="#2b2f36"/>
    <path d="M5 41 q0 -8 8 -10 l6 -13 q2 -4 6 -4 h14 q4 0 6 4 l6 13 q8 2 8 10 v7 q0 5 -5 5 h-44 q-5 0 -5 -5z" fill="${c}"/>
    <path d="M18 30 l5 -12 q1 -2 3 -2 h12 q2 0 3 2 l5 12z" fill="#d9f2ff"/><path d="M22 18 l4 0 -6 12 h-2z" fill="#fff" opacity=".7"/>
    ${eyes(mood, -12)}<circle cx="13" cy="41" r="4" fill="#fff6c2" stroke="#2a1530" stroke-width="1"/><circle cx="51" cy="41" r="4" fill="#fff6c2" stroke="#2a1530" stroke-width="1"/>
    ${mood === 'sad' ? '<path d="M24 46 q8 -5 16 0" stroke="#2a1530" stroke-width="2.4" fill="none" stroke-linecap="round"/>' : '<path d="M23 41 q9 8 18 0z" fill="#2a1530"/><path d="M26 42 h12" stroke="#fff" stroke-width="1.4"/>'}
    <rect x="9" y="49" width="46" height="3" rx="1.5" fill="#000" opacity=".2"/>`),
  mascotHands: () => svg('<g fill="#2b2f36" stroke="#8a94a3" stroke-width="3"><circle cx="30" cy="15" r="12"/><circle cx="74" cy="15" r="12"/></g><g fill="#cfd6df"><circle cx="30" cy="15" r="5"/><circle cx="74" cy="15" r="5"/></g>', 'paws', '0 0 104 30'),
  finish: () => svg(`<path d="M4 2 v21" stroke="#1d2430" stroke-width="2" stroke-linecap="round"/><g transform="translate(5 3)" fill="#1d2430"><rect width="16" height="12" fill="#fff" stroke="#1d2430"/>${CHECK}</g>`, 'finish', '0 0 24 24'),
  trophy: svg('<path d="M16 4 h28 v10 q0 14 -14 16 q-14 -2 -14 -16z" fill="#ffd400" stroke="#1d2430" stroke-width="2.4"/><path d="M16 8 q-10 0 -8 8 q2 6 10 6 M44 8 q10 0 8 8 q-2 6 -10 6" stroke="#ffd400" stroke-width="3" fill="none"/><rect x="24" y="30" width="12" height="4" fill="#ffd400"/><rect x="18" y="34" width="24" height="5" rx="2" fill="#1d2430"/>', 'trophy', '0 0 60 40'),
  pattern: () => tile(`<g fill="#1d2430" opacity=".14">${scatter(CHECK, [[30, 30, 1.6], [190, 150, 1.3, 15]])}</g><g stroke="#1d2430" stroke-width="4" opacity=".1" stroke-dasharray="14 12"><path d="M0 100 H260"/><path d="M0 220 H260"/></g><path d="M120 30 q20 30 0 60 q-20 30 0 60" stroke="#1d2430" stroke-width="5" stroke-dasharray="3 5" opacity=".1" fill="none"/><g fill="#e10600" opacity=".25"><path d="M230 40 l-8 14 h6 l-4 12 12 -16 h-6 l6 -10z"/></g>`),
  decor: () => svg(`<path d="M80 200 L110 90 h20 L160 200z" fill="#3a404a"/><path d="M118 196 v-16 M119 170 v-14 M120 146 v-12 M120 126 v-10 M120 110 v-8" stroke="#fff" stroke-width="3"/>
    <g transform="translate(40 20)"><path d="M0 0 h160 v40 h-160z" fill="#fff"/><g fill="#1d2430">${Array.from({ length: 10 }, (_, c) => Array.from({ length: 2 }, (_, r) => ((r + c) % 2 ? `<rect x="${c * 16}" y="${r * 20}" width="16" height="20"/>` : '')).join('')).join('')}</g></g>
    <path d="M40 20 v180 M200 20 v180" stroke="#aab4c3" stroke-width="5"/>`, 'deco big ground', '0 0 240 200'),
  flyer() { return { glide: true, svg: sideCar(pick(['#e10600', '#ffd400', '#1f6fd1', '#20b487', '#ff7a1a', '#9b6cf0'])) }; },
  particles: { palette: ['#e10600', '#ffd400', '#ffffff', '#1d2430', '#1f6fd1'], shapes: ['rect', 'diamond', 'star'] },
  words: { leader: 'Pole position', kicker: 'Chequered flag for', steady: 'Cruising', ready: 'On the grid', more: 'Victory lap!', deal: 'Start your engines', again: 'Back to the grid' },
  sfx: {
    tap: () => woodblock(1700, 0, 0.12),
    untap: () => woodblock(1200, 0, 0.1),
    chime: () => { horn(0, 0.1); horn(0.22, 0.1); },
    bust: () => { noise(0.6, 4200, 3000, 0.12, 0, 6); engine(0.3, 120, 40, 0.8, 0.12); },
    flip7: () => { engine(0, 70, 260, 0.7, 0.16); engine(0.7, 140, 320, 0.6, 0.14); },
    win: () => {
      engine(0, 60, 240, 0.8, 0.24); engine(0.8, 120, 300, 0.7, 0.24); engine(1.5, 160, 360, 0.9, 0.24);
      [2.5, 2.75, 3.1].forEach((t) => horn(t, 0.11));
      noise(2.2, 900, 1300, 0.09, 2.4, 0.6);
    },
    hello: () => engine(0, 70, 200, 0.6, 0.14),
  },
});

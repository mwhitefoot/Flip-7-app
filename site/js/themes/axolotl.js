/** Axolotl: smiles, gills and pond bubbles. */
import { defineTheme, svg, tile, pick, eyes, blush, hands, scatter } from './kit.js';
import { tone, bubble, squeak } from '../sound.js';

const RING = '<circle r="5" fill="none" stroke="#fff" stroke-width="1.6"/>';
const PAD = '<path d="M0 0 L12 -3 A12 9 0 1 1 12 3z" fill="#4caf50"/>';
const kalimba = (notes, at = 0, step = 0.16) => notes.forEach((f, i) => { tone(f, f * 0.995, 0.5, 'triangle', 0.12, at + i * step); tone(f * 2, f * 2, 0.15, 'sine', 0.03, at + i * step); });
const giggle = (at = 0) => { for (let i = 0; i < 4; i++) squeak(at + i * 0.08, 1800 + i * 120, 0.06); };
const gills = (c) => `<g fill="${c}" opacity=".9"><path d="M12 30 q-10 -6 -10 -14 q6 4 12 8z M10 38 q-10 -2 -9 -10 q6 3 11 5z M12 46 q-8 2 -10 -5 q6 1 11 1z"/><path d="M52 30 q10 -6 10 -14 q-6 4 -12 8z M54 38 q10 -2 9 -10 q-6 3 -11 5z M52 46 q8 2 10 -5 q-6 1 -11 1z"/></g><g fill="#ff6fa8" opacity=".6"><circle cx="3" cy="16" r="2.2"/><circle cx="1.5" cy="28" r="2.2"/><circle cx="2.5" cy="41" r="2.2"/><circle cx="61" cy="16" r="2.2"/><circle cx="62.5" cy="28" r="2.2"/><circle cx="61.5" cy="41" r="2.2"/></g>`;

export default defineTheme({
  id: 'axolotl', name: 'Axolotl', blurb: 'Smiles and pond bubbles', group: 'Animals',
  hear: 'Bloops, giggles and a gentle kalimba',
  mascotColor: '#ff9cc8',
  palette: {
    light: { bg: '#b9f0e8', card: '#fffafd', ink: '#3a1640', soft: '#6c4a72', line: '#fbeaf6', field: '#ffffff', btn: '#b8327a', btnInk: '#ffffff', btnSh: '#761c4d', sun: '#ffd86b', sunSh: '#c9a33a', accent: '#e4579a' },
    dark: { bg: '#0f2b2a', card: '#17403e', ink: '#fff2fa', soft: '#b9e3dc', line: '#225755', field: '#0f2b2a', btn: '#ff8cc6', btnInk: '#2a0f1f', btnSh: '#b34d82', sun: '#ffd86b', sunSh: '#c9a33a', accent: '#ff9ccd' },
  },
  avatar: (c, mood = 'wide') => svg(`${gills(c)}<ellipse cx="32" cy="38" rx="22" ry="18" fill="${c}"/><ellipse cx="32" cy="47" rx="14" ry="6.5" fill="#fff" opacity=".3"/>
    <circle cx="40" cy="24" r="1.8" fill="#fff" opacity=".4"/><circle cx="24" cy="25" r="1.3" fill="#fff" opacity=".4"/>
    ${eyes(mood, 0)}${mood === 'sad' ? '<path d="M24 48 q8 -4 16 0" stroke="#2a1530" stroke-width="2" fill="none" stroke-linecap="round"/>' : '<path d="M20 44 q12 7 24 0" stroke="#2a1530" stroke-width="2" fill="none" stroke-linecap="round"/>'}${blush(43, 14, 50)}`),
  mascotHands: () => hands('#ff9cc8', '<g fill="#fff" opacity=".6"><circle cx="24" cy="18" r="2"/><circle cx="30" cy="20" r="2"/><circle cx="36" cy="18" r="2"/><circle cx="68" cy="18" r="2"/><circle cx="74" cy="20" r="2"/><circle cx="80" cy="18" r="2"/></g>'),
  finish: (on) => svg(`<g transform="translate(12 12)">${PAD.replace('#4caf50', on ? '#4caf50' : '#a8d8a0')}</g><circle cx="12" cy="9" r="3" fill="${on ? '#ff9cc8' : '#f5d0e2'}"/>`, 'finish', '0 0 24 24'),
  pattern: () => tile(`<g opacity=".5">${scatter(RING, [[40, 40], [52, 60, 0.6], [200, 150, 1.2], [214, 126, 0.6], [110, 230, 0.8]])}</g><g opacity=".22">${scatter(PAD, [[160, 50, 1.4, 30], [40, 170, 1.2, -40], [230, 230, 1, 90]])}</g><g fill="#ff9cc8" opacity=".35"><path d="M120 120 c-6 -8 -16 0 -8 8 l8 7 8 -7 c8 -8 -2 -16 -8 -8z"/></g>`),
  decor: () => svg(`<path d="M0 200 Q60 150 120 160 Q180 150 240 200z" fill="#5ac8b8"/><path d="M0 170 q30 -8 60 0 t60 0 t60 0 t60 0" stroke="#fff" stroke-width="3" fill="none" opacity=".6"/>
    ${[[40, 176, 1.8], [190, 168, 2.2], [120, 188, 1.4]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})">${PAD}</g>`).join('')}
    <g transform="translate(190 150)"><circle r="9" fill="#ffd1e6"/><circle r="4" fill="#ffd86b"/></g>`, 'deco big ground', '0 0 240 200'),
  flyer() { return { glide: Math.random() < 0.5, svg: this.avatar(pick(['#ff9cc8', '#ffd1e6', '#c9a6ff', '#8fd3ff', '#ffd86b']), pick(['happy', 'wide'])) }; },
  particles: { palette: ['#ff9cc8', '#ffffff', '#8fe3d6', '#ffd86b', '#c9a6ff'], shapes: ['bubble', 'heart', 'circle'] },
  words: { leader: 'Top axolotl', kicker: 'Smiliest winner', steady: 'Paddling along', ready: 'Ready to wiggle', more: 'More bubbles!', deal: 'Make a splash', again: 'Back in the pond' },
  sfx: {
    tap: () => bubble(0, 520, 0.12),
    untap: () => bubble(0, 300, 0.09),
    chime: () => kalimba([784, 988, 1175], 0, 0.1),
    bust: () => { tone(600, 160, 0.5, 'sine', 0.14); bubble(0.3, 250, 0.08); },
    flip7: () => { giggle(0); kalimba([1175, 1319, 1568, 1976], 0.4, 0.09); },
    win: () => {
      kalimba([784, 988, 1175, 1568, 1319, 1175, 988, 1175, 1319, 1568, 1976], 0.1, 0.22);
      for (let i = 0; i < 16; i++) bubble(0.2 + Math.random() * 3.6, 300 + Math.random() * 400, 0.07);
      giggle(1.4); giggle(3.0);
    },
    hello: () => { bubble(0, 400); giggle(0.15); },
  },
});

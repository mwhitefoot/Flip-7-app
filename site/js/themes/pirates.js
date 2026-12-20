/** Pirates: parrots, treasure and cannons. */
import { defineTheme, randomAvatar, svg, tile, eyes, blush, hands, scatter, shade, pick, isSad } from './kit.js';
import { tone, noise, thump, jingle, squeak, brass, woodblock } from '../sound.js';

const COIN = '<circle r="7" fill="#ffc93c" stroke="#b8860b" stroke-width="1.5"/><path d="M-2 -3 h4 M-2 0 h4 M-2 3 h4" stroke="#b8860b" stroke-width="1.2"/>';
const XMARK = '<path d="M-8 -8 L8 8 M8 -8 L-8 8" stroke="#c0392b" stroke-width="4" stroke-linecap="round"/>';
const WAVE = '<path d="M-30 0 q7.5 -8 15 0 t15 0 t15 0 t15 0" fill="none" stroke-width="3" stroke-linecap="round"/>';
const cannon = (at = 0) => { thump(at, 110, 0.4); noise(0.5, 1200, 150, 0.18, at, 0.7); };
const squawk = (at = 0, f = 1100) => { tone(f, f * 1.5, 0.08, 'sawtooth', 0.07, at); tone(f * 1.4, f * 0.9, 0.12, 'square', 0.06, at + 0.08); };

export default defineTheme({
  id: 'pirates', name: 'Pirates', blurb: 'Parrots and treasure', group: 'Fantasy',
  hear: 'Parrot squawks, cannon booms, gold coins and a sea shanty',
  mascotColor: '#2fb35a',
  font: { display: 'Fredoka', weight: 700, heading: 'Cinzel', headingWeight: 900 },
  palette: {
    light: { bg: '#f3dfb5', card: '#fff8e8', ink: '#2b1a0c', soft: '#674a2b', line: '#f6e6c6', field: '#ffffff', btn: '#8c2a1e', btnInk: '#ffffff', btnSh: '#55170f', sun: '#ffc93c', sunSh: '#b8860b', accent: '#1f6f8b' },
    dark: { bg: '#0f2233', card: '#182f45', ink: '#fdf3df', soft: '#c3b394', line: '#294a66', field: '#0f2233', btn: '#ffc93c', btnInk: '#1a1206', btnSh: '#b8860b', sun: '#ffc93c', sunSh: '#b8860b', accent: '#ff7a5a' },
  },
  avatar: (c, mood = 'wide') => svg(`<path d="M10 30 q-6 -14 8 -16 q-2 8 -8 16z" fill="${shade(c, -0.25)}"/>
    <ellipse cx="32" cy="38" rx="23" ry="21" fill="${c}"/>
    <ellipse cx="32" cy="50" rx="14" ry="8" fill="${shade(c, 0.45)}"/>
    <path d="M6 22 q26 -22 52 0 q-8 -3 -26 -3 q-18 0 -26 3z" fill="#2a1a10"/><path d="M14 18 q18 -18 36 0z" fill="#2a1a10"/>
    <circle cx="32" cy="12" r="3.4" fill="#fff"/><path d="M29.5 16 h5" stroke="#fff" stroke-width="1.5"/>
    ${eyes(mood, -1)}
    <circle cx="41" cy="35" r="7" fill="#1b1b1b"/><path d="M34 31 L56 23 M34 33 L10 25" stroke="#1b1b1b" stroke-width="2"/>
    <path d="M27 40 q5 -4 10 0 q1 10 -5 13 q-6 -3 -5 -13z" fill="#ffcf4a" stroke="#c48a00" stroke-width="1"/>
    ${isSad(mood) ? '<path d="M28 50 q4 -2 8 0" stroke="#c48a00" stroke-width="1.6" fill="none"/>' : ''}${blush(44, 14, 50)}`),
  mascotHands: () => hands('#5a3a22', '<path d="M18 10 h24 M62 10 h24" stroke="#3a2414" stroke-width="2"/>'),
  finish: (on) => svg(`<g transform="translate(12 12)">${on ? XMARK : '<circle r="5" fill="#e6d3ac"/>'}</g>`, 'finish', '0 0 24 24'),
  trophy: svg('<rect x="8" y="16" width="44" height="22" rx="3" fill="#8a5a2e" stroke="#2b1a0c" stroke-width="2.5"/><path d="M8 16 q22 -16 44 0z" fill="#a8743e" stroke="#2b1a0c" stroke-width="2.5"/><rect x="26" y="18" width="8" height="8" rx="1" fill="#ffc93c" stroke="#2b1a0c" stroke-width="1.5"/><g transform="translate(18 12) scale(.6)">' + COIN + '</g><g transform="translate(42 11) scale(.6)">' + COIN + '</g>', 'trophy', '0 0 60 40'),
  pattern: () => tile(`<g stroke="#1f6f8b" opacity=".25">${scatter(WAVE, [[60, 40], [190, 110], [60, 180], [200, 240]])}</g><g opacity=".7">${scatter(COIN, [[160, 40, 1.1], [30, 110], [120, 220, 0.9]])}</g><g opacity=".55">${scatter(XMARK, [[120, 130, 1.2]])}</g><path d="M40 140 q30 10 50 -10 q20 -20 50 -6" stroke="#2b1a0c" stroke-width="2" stroke-dasharray="4 6" fill="none" opacity=".35"/>`),
  decor: () => svg('<path d="M116 16 v120" stroke="#5a3a22" stroke-width="6"/><path d="M120 22 q46 20 40 54 h-40z" fill="#fff8e8"/><path d="M114 40 q-36 18 -32 46 h32z" fill="#fff8e8"/><path d="M116 10 l22 6 -22 6z" fill="#1b1b1b"/><path d="M40 132 h160 l-22 40 h-118z" fill="#8a5a2e"/><path d="M48 146 h146" stroke="#5a3a22" stroke-width="4"/><circle cx="80" cy="156" r="5" fill="#1b1b1b"/><circle cx="120" cy="156" r="5" fill="#1b1b1b"/><circle cx="160" cy="156" r="5" fill="#1b1b1b"/><path d="M0 180 q20 -10 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 v20 h-240z" fill="#1f6f8b"/>', 'deco big ground', '0 0 240 200'),
  flyer() {
    if (Math.random() < 0.3) return { glide: false, svg: svg(`<g transform="translate(32 32) scale(3)">${COIN}</g>`) };
    return { ...randomAvatar(this, ['#2fb35a', '#e74c3c', '#3a8ee6', '#ffb12b', '#9b59b6']), glide: Math.random() < 0.5 };
  },
  particles: { palette: ['#ffc93c', '#fff8e8', '#e74c3c', '#2fb35a', '#4da6ff'], shapes: ['circle', 'diamond', 'star'] },
  words: { leader: 'Captain', kicker: 'King of the seas', steady: 'Steady as she goes', ready: 'All hands on deck', more: 'Set sail again!', deal: 'Hoist the sails', again: 'New voyage, same crew' },
  sfx: {
    tap: () => woodblock(700, 0, 0.18),
    untap: () => woodblock(520, 0, 0.14),
    chime: () => jingle(0, 4, 0.12),
    bust: () => { cannon(0); tone(500, 160, 0.6, 'triangle', 0.1, 0.25); },
    flip7: () => { cannon(0); cannon(0.3); cannon(0.6); jingle(0.9, 6, 0.12); squawk(1.1); },
    win: () => {
      [392, 392, 392, 523, 523, 587, 659, 587, 523, 494, 523, 587, 659, 784].forEach((f, i) => brass(f, 0.22, 0.1 + i * 0.24, 0.14));
      cannon(0.05); cannon(3.6);
      jingle(2, 8, 0.1);
      for (let i = 0; i < 4; i++) squawk(0.8 + i * 0.9 + Math.random() * 0.2, 1000 + Math.random() * 300);
    },
    hello: () => { squawk(0, 1100); squawk(0.25, 1250); },
  },
});

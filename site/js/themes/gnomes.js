/** Gnomes: toadstools, garden gnomes and a little woodland jig. */
import { defineTheme, randomAvatar, svg, tile, eyes, mouth, hands, scatter, shade, isSad } from './kit.js';
import { tone, flute, woodblock, bell, kalimba, squeak } from '../sound.js';

const TOAD = '<path d="M-14 0 q0 -14 14 -14 q14 0 14 14z" fill="#e74c3c"/><circle cx="-6" cy="-7" r="2.6" fill="#fff"/><circle cx="5" cy="-9" r="2" fill="#fff"/><circle cx="8" cy="-3" r="1.6" fill="#fff"/><rect x="-4" y="0" width="8" height="10" rx="3" fill="#fff4e0"/>';
const CLOVER = '<g><circle cx="-4" cy="-4" r="4.5"/><circle cx="4" cy="-4" r="4.5"/><circle cx="0" cy="3" r="4.5"/></g>';

export default defineTheme({
  id: 'gnomes', name: 'Gnomes', blurb: 'Toadstools and beards', group: 'Fantasy',
  hear: 'A woodland jig on flute, tiny bells and wooden clacks',
  mascotColor: '#d63a3a',
  palette: {
    light: { bg: '#dcefc8', card: '#fcfff6', ink: '#1f2a12', soft: '#4b5c33', line: '#e8f4da', field: '#ffffff', btn: '#b52b2b', btnInk: '#ffffff', btnSh: '#761a1a', sun: '#ffd84d', sunSh: '#b8901c', accent: '#2f6fd1' },
    dark: { bg: '#15200f', card: '#1f2e17', ink: '#f6ffe8', soft: '#bcd1a1', line: '#33482a', field: '#15200f', btn: '#ff6b5a', btnInk: '#1f0e0b', btnSh: '#b23a2c', sun: '#ffd84d', sunSh: '#b8901c', accent: '#7cb6ff' },
  },
  avatar: (c, mood = 'wide') => svg(`<path d="M32 ${isSad(mood) ? 6 : 1} Q22 10 12 32 h40 Q42 10 32 ${isSad(mood) ? 6 : 1}z" fill="${c}"/>
    <path d="M14 30 q18 6 36 0" stroke="${shade(c, -0.3)}" stroke-width="3" fill="none"/>
    <ellipse cx="32" cy="38" rx="16" ry="10" fill="#ffd8bf"/>
    <path d="M12 40 q0 22 20 23 q20 -1 20 -23 q-6 6 -20 6 q-14 0 -20 -6z" fill="#fbfbff"/>
    <path d="M18 46 q6 6 4 12 M46 46 q-6 6 -4 12 M32 50 v10" stroke="#dfe3ee" stroke-width="2" fill="none" stroke-linecap="round"/>
    ${eyes(mood, 0)}<ellipse cx="32" cy="42" rx="4.5" ry="3.8" fill="#ff9c8a"/>${mouth(mood, 47)}`),
  mascotHands: () => hands('#ffd8bf'),
  finish: (on) => svg(`<g transform="translate(12 16) scale(.7)">${on ? TOAD : TOAD.replace('#e74c3c', '#e6cdb8')}</g>`, 'finish', '0 0 24 24'),
  trophy: svg('<g transform="translate(30 30) scale(1.8)">' + TOAD + '</g>', 'trophy', '0 0 60 40'),
  pattern: () => tile(`<g opacity=".8">${scatter(TOAD, [[50, 60, 1.2], [190, 150, 1], [90, 220, 0.9]])}</g><g fill="#5fa83a" opacity=".35">${scatter(CLOVER, [[160, 40, 1.4], [30, 160, 1.2], [230, 230, 1]])}</g><g fill="#fff" opacity=".7"><circle cx="120" cy="110" r="2"/><circle cx="230" cy="80" r="1.6"/><circle cx="20" cy="240" r="1.8"/></g>`),
  decor: () => svg('<g transform="translate(70 170) scale(4.4)">' + TOAD + '</g><g transform="translate(176 176) scale(2.8)">' + TOAD + '</g><path d="M0 186 q60 -10 120 0 t120 0 v14 h-240z" fill="#5fa83a"/><rect x="58" y="168" width="10" height="10" rx="2" fill="#ffd84d"/><rect x="72" y="168" width="10" height="10" rx="2" fill="#ffd84d"/>', 'deco big ground', '0 0 240 200'),
  flyer() {
    if (Math.random() < 0.3) return { glide: false, svg: svg(`<g transform="translate(32 40) scale(2.2)">${TOAD}</g>`) };
    return randomAvatar(this, ['#d63a3a', '#2f6fd1', '#2f9d55', '#e67e22', '#8e44ad']);
  },
  particles: { palette: ['#e74c3c', '#ffd84d', '#5fa83a', '#ffffff', '#7cb6ff'], shapes: ['leaf', 'star', 'circle'] },
  words: { leader: 'Head gnome', kicker: 'Garden champion', steady: 'Tending the garden', ready: 'Ready to rummage', more: 'Dig in again!', deal: 'Into the garden', again: 'New game, same garden' },
  sfx: {
    tap: () => woodblock(950, 0, 0.18),
    untap: () => woodblock(700, 0, 0.14),
    chime: () => { bell(1319, 0, 0.09, 0.8); bell(1760, 0.1, 0.08, 0.8); },
    bust: () => { tone(600, 200, 0.5, 'triangle', 0.14); woodblock(300, 0.4, 0.16); },
    flip7: () => { flute([784, 988, 1175, 1568], 0, 0.1); bell(2093, 0.45, 0.1, 1); squeak(0.6, 1500, 0.06); },
    win: () => {
      flute([587, 659, 740, 784, 880, 784, 740, 659, 587, 659, 740, 880, 988, 880, 784], 0.1, 0.2);
      for (let i = 0; i < 12; i++) woodblock(i % 2 ? 900 : 650, 0.1 + i * 0.3, 0.1);
      kalimba([1175, 1480, 1760], 3.3, 0.14);
    },
    hello: () => { woodblock(900, 0, 0.16); bell(1568, 0.12, 0.09, 0.7); },
  },
});

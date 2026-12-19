/** Red panda: bamboo, squeaks and marimba. */
import { defineTheme, svg, tile, pick, eyes, mouth, hands, scatter } from './kit.js';
import { tone, squeak, woodblock } from '../sound.js';

const BAMBOO = '<rect x="-3.5" y="-60" width="7" height="120" rx="3.5" fill="#7cb342"/><path d="M-3.5 -30 h7 M-3.5 0 h7 M-3.5 30 h7" stroke="#4e7d24" stroke-width="2"/><path d="M3 -30 q14 -6 22 2 q-12 4 -22 -2z M-3 0 q-14 -6 -22 2 q12 4 22 -2z" fill="#8bc34a"/>';
const PAW = '<ellipse rx="6" ry="5"/><circle cx="-6" cy="-7" r="2.4"/><circle cx="-2" cy="-10" r="2.4"/><circle cx="2.5" cy="-10" r="2.4"/><circle cx="6.5" cy="-7" r="2.4"/>';
const leaf = () => svg('<path d="M8 40 q20 -30 50 -20 q-24 26 -50 20z" fill="#8bc34a"/><path d="M8 40 q22 -12 50 -20" stroke="#4e7d24" stroke-width="2" fill="none"/>');
const marimba = (notes, at = 0, step = 0.14) => notes.forEach((f, i) => { tone(f, f, 0.22, 'triangle', 0.13, at + i * step); tone(f * 4, f * 4, 0.04, 'sine', 0.03, at + i * step); });

export default defineTheme({
  id: 'redpanda', name: 'Red panda', blurb: 'Bamboo and squeaks', group: 'Animals',
  hear: 'Tiny squeaks, bamboo knocks and a marimba',
  mascotColor: '#d2601f',
  palette: {
    light: { bg: '#f6d2b8', card: '#fffaf4', ink: '#3b1d12', soft: '#6f4632', line: '#f7e6d9', field: '#ffffff', btn: '#a83c15', btnInk: '#ffffff', btnSh: '#6b240b', sun: '#a6d65a', sunSh: '#6f9a2a', accent: '#c0461b' },
    dark: { bg: '#2a1710', card: '#3b2218', ink: '#fff4ec', soft: '#dcb8a3', line: '#563226', field: '#2a1710', btn: '#f08a4b', btnInk: '#2a1710', btnSh: '#a2541f', sun: '#a6d65a', sunSh: '#6f9a2a', accent: '#ff9a66' },
  },
  avatar: (c, mood = 'wide') => svg(`<path d="M7 26 q-3 -17 13 -16 q-2 11 -13 16z M57 26 q3 -17 -13 -16 q2 11 13 16z" fill="${c}"/>
    <path d="M10 22 q0 -8 7 -9 q-2 6 -7 9z M54 22 q0 -8 -7 -9 q2 6 7 9z" fill="#fff"/>
    <ellipse cx="32" cy="38" rx="25" ry="20" fill="${c}"/>
    <ellipse cx="11" cy="42" rx="5" ry="6.5" fill="#fff"/><ellipse cx="53" cy="42" rx="5" ry="6.5" fill="#fff"/>
    <ellipse cx="22" cy="27" rx="4.2" ry="2.6" fill="#fff"/><ellipse cx="42" cy="27" rx="4.2" ry="2.6" fill="#fff"/>
    <path d="M18 46 q14 14 28 0 q-4 -8 -14 -8 q-10 0 -14 8z" fill="#fff"/>
    <path d="M22 41 q-1 5 2 9 M42 41 q1 5 -2 9" stroke="#5a2a14" stroke-width="2.4" opacity=".5" fill="none" stroke-linecap="round"/>
    ${eyes(mood, 0)}<ellipse cx="32" cy="44" rx="3" ry="2.2" fill="#2a1530"/>${mouth(mood, 47)}`),
  mascotHands: () => hands('#3b1d12', '<g fill="#6b3a26"><circle cx="30" cy="16" r="4"/><circle cx="74" cy="16" r="4"/></g>'),
  finish: (on) => svg(`<path d="M6 22 q4 -14 16 -18 q-2 14 -16 18z" fill="${on ? '#7cb342' : '#c9ddb0'}"/><path d="M6 22 q8 -8 16 -18" stroke="#4e7d24" stroke-width="1.2" fill="none"/>`, 'finish', '0 0 24 24'),
  pattern: () => tile(`<g opacity=".3">${scatter(BAMBOO, [[30, 130], [230, 130, 1, 6]])}</g><g fill="#6f3a20" opacity=".14">${scatter(PAW, [[110, 60, 1.2, -15], [140, 110, 1.2, 10], [120, 200, 1.1, -20], [180, 30, 1]])}</g>`),
  decor: () => svg(`<g>${[[20, 0], [46, 10], [196, 4], [222, 12]].map(([x, y]) => `<g transform="translate(${x} ${110 + y})">${BAMBOO.replaceAll('-60', '-120').replace('height="120"', 'height="240"')}</g>`).join('')}</g><path d="M0 200 Q120 170 240 200z" fill="#7cb342"/>`, 'deco big ground', '0 0 240 200'),
  flyer() {
    if (Math.random() < 0.4) return { glide: true, svg: leaf() };
    return { glide: false, svg: this.avatar(pick(['#d2601f', '#c0461b', '#e8812f', '#a0522d']), pick(['happy', 'wide'])) };
  },
  particles: { palette: ['#8bc34a', '#d2601f', '#fff4ec', '#ffcf4a', '#ff9a66'], shapes: ['leaf', 'heart', 'circle'] },
  words: { leader: 'Top panda', kicker: 'Cutest champion', steady: 'Munching bamboo', ready: 'Ready to play', more: 'More squeaks!', deal: 'Let the fun begin', again: 'Back to the bamboo' },
  sfx: {
    tap: () => squeak(0, 1500, 0.08),
    untap: () => squeak(0, 1000, 0.06),
    chime: () => marimba([523, 659, 784], 0, 0.1),
    bust: () => { tone(1600, 700, 0.5, 'sine', 0.1); woodblock(420, 0.35, 0.16); },
    flip7: () => { for (let i = 0; i < 5; i++) squeak(i * 0.09, 1400 + i * 220, 0.07); marimba([784, 1047, 1319], 0.5, 0.1); },
    win: () => {
      marimba([523, 659, 784, 659, 523, 659, 784, 1047, 880, 784, 659, 784, 1047], 0.1, 0.2);
      for (let i = 0; i < 12; i++) woodblock(i % 3 ? 700 : 500, 0.1 + i * 0.4, 0.1);
      for (let i = 0; i < 10; i++) squeak(0.4 + Math.random() * 3, 1300 + Math.random() * 900, 0.06);
    },
    hello: () => { squeak(0, 1500, 0.08); squeak(0.14, 1900, 0.08); },
  },
});

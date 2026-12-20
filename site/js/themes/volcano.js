/** Volcano: lava, tropical islands and tiki drums. */
import { defineTheme, randomAvatar, svg, tile, eyes, mouth, blush, hands, scatter, shade } from './kit.js';
import { tone, noise, thump, marimba, bubble } from '../sound.js';

const ROCK = '<path d="M-10 6 L-8 -4 L0 -9 L9 -5 L10 5 L2 9Z" fill="#4a3a3a"/><path d="M-4 -2 L2 1 L6 -3" stroke="#ff7a2a" stroke-width="1.6" fill="none"/>';
const PALM = '<path d="M0 30 q-2 -16 2 -30" stroke="#8a5a2e" stroke-width="4" fill="none"/><path d="M2 0 q-14 -8 -24 2 q12 -4 24 -2z M2 0 q14 -8 24 2 q-12 -4 -24 -2z M2 0 q-6 -14 -18 -14 q10 4 18 14z M2 0 q6 -14 18 -14 q-10 4 -18 14z" fill="#3fa85a"/>';
const rumble = (at = 0, dur = 1, vol = 0.2) => { noise(dur, 180, 60, vol, at, 0.7); tone(55, 45, dur, 'sine', vol * 0.8, at); };
const boom = (at = 0, vol = 0.32) => { thump(at, 80, vol); noise(1, 900, 100, vol * 0.5, at, 0.6); };
const tiki = (at = 0, f = 180, vol = 0.22) => { tone(f, f * 0.7, 0.1, 'sine', vol, at); noise(0.02, 1500, 1000, vol * 0.3, at, 2); };

export default defineTheme({
  id: 'volcano', name: 'Volcano', blurb: 'Lava and tiki drums', group: 'Explore',
  hear: 'Rumbles, bubbling lava, tiki drums and a marimba',
  mascotColor: '#8a5a4a',
  palette: {
    light: { bg: '#ffd9c2', card: '#fffaf6', ink: '#2e140c', soft: '#6b3f2e', line: '#ffe9dc', field: '#ffffff', btn: '#c4321a', btnInk: '#ffffff', btnSh: '#7c1d0e', sun: '#ffb12b', sunSh: '#b8741c', accent: '#1f8a5a' },
    dark: { bg: '#1f0f0f', card: '#321818', ink: '#fff2ea', soft: '#e6b9a6', line: '#4e2626', field: '#1f0f0f', btn: '#ff7a2a', btnInk: '#1f0f0f', btnSh: '#b8481c', sun: '#ffb12b', sunSh: '#b8741c', accent: '#5fd48a' },
  },
  avatar: (c, mood = 'wide') => svg(`<path d="M20 12 q-4 -8 2 -10 M44 12 q4 -8 -2 -10 M32 8 q0 -6 3 -8" stroke="#bbb" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/>
    <path d="M2 60 L20 14 h24 L62 60Z" fill="${c}"/>
    <path d="M20 14 h24 l-2 6 q-4 10 -6 2 q-2 12 -6 2 q-3 8 -6 0 q-3 6 -4 -4z" fill="#ff7a2a"/><ellipse cx="32" cy="14" rx="12" ry="3.5" fill="#ffcf33"/>
    <path d="M10 56 l6 -12 M54 56 l-6 -12" stroke="${shade(c, -0.25)}" stroke-width="2.5" stroke-linecap="round"/>
    ${eyes(mood, 2)}${mouth(mood, 49)}${blush(46, 18, 46)}`),
  mascotHands: () => hands('#8a5a4a'),
  finish: (on) => svg(`<path d="M2 22 L8 6 h8 L22 22Z" fill="${on ? '#8a5a4a' : '#e2cfc6'}"/>${on ? '<path d="M8 6 h8 l-1 4 q-3 4 -6 0z" fill="#ff7a2a"/>' : ''}`, 'finish', '0 0 24 24'),
  trophy: svg('<path d="M6 38 L22 8 h16 L54 38Z" fill="#5a3a3a" stroke="#2e140c" stroke-width="2"/><path d="M22 8 h16 l-2 8 q-6 8 -12 0z" fill="#ff7a2a"/><circle cx="24" cy="2" r="3" fill="#ffcf33"/><circle cx="34" cy="0" r="2.4" fill="#ff7a2a"/>', 'trophy', '0 0 60 40'),
  pattern: () => tile(`<g opacity=".7">${scatter(ROCK, [[40, 40, 1.4, 20], [190, 110, 1.2, -30], [90, 200, 1.3, 50]])}</g><g opacity=".4">${scatter(PALM, [[200, 220, 1.4], [60, 120, 1.1]])}</g><g fill="#ff7a2a" opacity=".5">${scatter('<circle r="3"/>', [[140, 40], [230, 40], [20, 180], [150, 160]])}</g>`),
  decor: () => svg(`<path d="M120 20 q-30 -10 -20 -20 M140 20 q20 -14 30 -4" stroke="#bbb" stroke-width="10" fill="none" stroke-linecap="round" opacity=".5"/><path d="M20 190 L96 40 h48 L220 190Z" fill="#6b4a3a"/><path d="M96 40 h48 l-6 20 q-6 40 -12 10 q-8 60 -14 0 q-6 30 -10 -10z" fill="#ff7a2a"/><ellipse cx="120" cy="40" rx="24" ry="6" fill="#ffcf33"/><g fill="#ff7a2a">${scatter('<circle r="6"/>', [[100, 14], [150, 8], [126, 0]])}</g><path d="M0 186 q120 -10 240 0 v14 h-240z" fill="#29a9c4"/><g transform="translate(26 150) scale(1.6)">${PALM}</g>`, 'deco big ground', '0 0 240 200'),
  flyer() {
    if (Math.random() < 0.35) return { glide: false, svg: svg(`<g transform="translate(32 32) scale(2.4)">${ROCK}</g>`) };
    return randomAvatar(this, ['#8a5a4a', '#6b4a3a', '#a0685a', '#5a4a5a', '#7a6a5a']);
  },
  particles: { palette: ['#ff7a2a', '#ffcf33', '#ff4a2a', '#ffffff', '#5fd48a'], shapes: ['flame', 'circle', 'spark'] },
  words: { leader: 'Hottest player', kicker: 'Lava champion', steady: 'Simmering nicely', ready: 'Ready to erupt', more: 'Erupt again!', deal: 'Feel the heat', again: 'New game, same island' },
  sfx: {
    tap: () => bubble(0, 200, 0.16),
    untap: () => bubble(0, 140, 0.12),
    chime: () => marimba([523, 659, 784], 0, 0.1),
    bust: () => { rumble(0, 0.8, 0.2); boom(0.3, 0.26); },
    flip7: () => { rumble(0, 1, 0.16); for (let i = 0; i < 6; i++) bubble(0.2 + i * 0.1, 200 + i * 40, 0.12); boom(0.9, 0.3); },
    win: () => {
      rumble(0, 1.4, 0.16); boom(1.3, 0.3);
      for (let i = 0; i < 12; i++) tiki(1.4 + i * 0.2, i % 3 ? 220 : 150, 0.2);
      marimba([523, 587, 659, 784, 880, 784, 659, 784, 1047], 1.5, 0.24);
      for (let i = 0; i < 6; i++) bubble(2 + Math.random() * 2);
    },
    hello: () => { bubble(0, 180, 0.16); bubble(0.12, 240, 0.14); },
  },
});

/** Penguins: ice floes, fish and honks. */
import { defineTheme, randomAvatar, svg, tile, eyes, blush, hands, scatter, shade } from './kit.js';
import { tone, noise, bell, kalimba, arp } from '../sound.js';

const FISH = '<path d="M-12 0 q10 -9 20 0 q-10 9 -20 0z M8 0 l7 -6 v12z"/>';
const FLAKE = '<path d="M0 -9 V9 M-8 -4.5 L8 4.5 M-8 4.5 L8 -4.5" stroke-width="2" stroke-linecap="round"/>';
/** A penguin honk: two buzzy tones a fifth apart, with a quick drop. */
const honk = (at = 0, f = 420, vol = 0.14) => { tone(f, f * 0.86, 0.16, 'sawtooth', vol * 0.6, at); tone(f * 1.5, f * 1.3, 0.16, 'square', vol * 0.3, at); };

export default defineTheme({
  id: 'penguins', name: 'Penguins', blurb: 'Ice floes and fish', group: 'Animals',
  hear: 'Honks, splashes, ice bells and a kalimba',
  mascotColor: '#2f3e5c',
  palette: {
    light: { bg: '#d4ecf7', card: '#fbfeff', ink: '#14263b', soft: '#3d5a75', line: '#e1f0f8', field: '#ffffff', btn: '#1f5fa8', btnInk: '#ffffff', btnSh: '#123c6e', sun: '#ffb547', sunSh: '#c07d1a', accent: '#e8702a' },
    dark: { bg: '#0f1d2e', card: '#18293f', ink: '#eef7ff', soft: '#a9c3db', line: '#264060', field: '#0f1d2e', btn: '#7cc6ff', btnInk: '#0f1d2e', btnSh: '#3f8cc9', sun: '#ffb547', sunSh: '#c07d1a', accent: '#ff9a5a' },
  },
  avatar: (c, mood = 'wide') => svg(`<ellipse cx="22" cy="60" rx="7" ry="3.5" fill="#ff9f1c"/><ellipse cx="42" cy="60" rx="7" ry="3.5" fill="#ff9f1c"/>
    <ellipse cx="32" cy="35" rx="25" ry="25" fill="${c}"/>
    <path d="M10 38 q-5 ${mood === 'sad' ? 10 : 4} -3 ${mood === 'sad' ? 16 : 12} q6 -2 7 -10z M54 38 q5 ${mood === 'sad' ? 10 : 4} 3 ${mood === 'sad' ? 16 : 12} q-6 -2 -7 -10z" fill="${shade(c, -0.3)}"/>
    <path d="M32 18 c-11 0 -17 7 -17 17 q0 18 17 23 q17 -5 17 -23 c0 -10 -6 -17 -17 -17z" fill="#fff"/>
    <path d="M24 14 q8 -10 16 0" stroke="${shade(c, -0.3)}" stroke-width="3" fill="none" stroke-linecap="round"/>
    ${eyes(mood, -1)}<path d="M27 42 q5 ${mood === 'sad' ? 3 : 7} 10 0 q-5 -3 -10 0z" fill="#ff9f1c" stroke="#d97a0c" stroke-width="1"/>${blush(44, 19, 45)}`),
  mascotHands: () => hands('#2f3e5c'),
  finish: (on) => svg(`<g transform="translate(13 12)" fill="${on ? '#ffb547' : '#bcd7e8'}">${FISH}</g>`, 'finish', '0 0 24 24'),
  trophy: svg('<path d="M6 36 L16 10 L30 2 L44 10 L54 36Z" fill="#e8f6ff" stroke="#14263b" stroke-width="2.5" stroke-linejoin="round"/><path d="M16 10 L30 18 L44 10" stroke="#7cc6ff" stroke-width="2" fill="none"/><g transform="translate(30 28)" fill="#ffb547">' + FISH + '</g>', 'trophy', '0 0 60 40'),
  pattern: () => tile(`<g stroke="#ffffff" opacity=".85">${scatter(FLAKE, [[40, 40], [200, 30, 0.8], [130, 140, 1.2], [30, 210, 0.9], [230, 200]])}</g><g fill="#3d7fb5" opacity=".22">${scatter(FISH, [[90, 80, 1.4], [200, 120, 1.2, 180], [100, 230, 1.3, 10]])}</g>`),
  decor: () => svg('<path d="M20 190 L60 80 L96 110 L128 40 L176 120 L200 96 L226 190Z" fill="#f4fbff"/><path d="M128 40 L150 120 L176 120 M60 80 L76 140 L96 110" fill="#cfe7f5"/><path d="M0 182 q30 -10 60 0 t60 0 t60 0 t60 0 v18 h-240z" fill="#4f9ad6"/>', 'deco big ground', '0 0 240 200'),
  flyer() {
    if (Math.random() < 0.35) return { glide: true, svg: svg(`<g transform="translate(30 32) scale(2.2)" fill="${['#ffb547', '#7cc6ff', '#ff7f9a'][Math.floor(Math.random() * 3)]}">${FISH}</g>`) };
    return randomAvatar(this, ['#2f3e5c', '#1f2a3d', '#3a4f78', '#4a5568']);
  },
  particles: { palette: ['#ffffff', '#7cc6ff', '#bfe6ff', '#ffb547', '#ff9fc0'], shapes: ['snow', 'star', 'circle'] },
  words: { leader: 'Coolest penguin', kicker: 'Ice champion', steady: 'Waddling along', ready: 'Ready to slide', more: 'Slide again!', deal: 'Waddle in', again: 'New game, same colony' },
  sfx: {
    tap: () => tone(1500, 1900, 0.06, 'sine', 0.13),
    untap: () => tone(1300, 900, 0.07, 'sine', 0.1),
    chime: () => { bell(1568, 0, 0.1, 1.2); bell(2093, 0.1, 0.08, 1.2); },
    bust: () => { noise(0.6, 1800, 300, 0.18, 0, 0.8); tone(700, 250, 0.4, 'sine', 0.12); },
    flip7: () => { honk(0, 420); honk(0.18, 480); honk(0.36, 560); arp([1047, 1319, 1568, 2093], { type: 'sine', step: 0.08, at: 0.6, vol: 0.12 }); },
    win: () => {
      kalimba([784, 988, 1175, 1568, 1175, 988, 1175, 1568, 1976, 1568], 0.1, 0.22);
      for (let i = 0; i < 7; i++) honk(0.3 + i * 0.6 + Math.random() * 0.1, 380 + Math.random() * 180, 0.12);
      for (let i = 0; i < 6; i++) bell(1800 + Math.random() * 900, 2 + Math.random() * 2.5, 0.06, 1);
    },
    hello: () => { honk(0, 440); honk(0.2, 520); },
  },
});

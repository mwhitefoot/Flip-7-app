/** Wild West: cowboy cacti, sheriff stars and tumbleweed. */
import { defineTheme, randomAvatar, svg, tile, face, hands, scatter, shade } from './kit.js';
import { tone, noise, woodblock, brass } from '../sound.js';

const SHERIFF = '<path d="M0 -12 L3 -4 L11 -6 L6 1 L11 8 L3 6 L0 13 L-3 6 L-11 8 L-6 1 L-11 -6 L-3 -4Z" fill="#ffc93c" stroke="#8a5a12" stroke-width="1.2"/><circle r="3" fill="#e0a92a"/>';
const SHOE = '<path d="M-8 8 v-6 a8 8 0 0 1 16 0 v6" fill="none" stroke-width="3.5" stroke-linecap="round"/>';
const CACTUS = '<path d="M-3 12 V-10 a3 3 0 0 1 6 0 V12z M-3 2 h-5 v-7 a2.5 2.5 0 0 1 5 0 M3 -2 h5 v-6 a2.5 2.5 0 0 0 -5 0"/>';
const gallop = (at = 0, n = 8, vol = 0.14) => { for (let i = 0; i < n; i++) woodblock(i % 2 ? 760 : 600, at + Math.floor(i / 2) * 0.32 + (i % 2) * 0.1, vol); };
const ricochet = (at = 0, vol = 0.09) => tone(3200, 700, 0.35, 'sine', vol, at);
/** A harmonica-ish reedy note. */
const reed = (f, at = 0, dur = 0.24, vol = 0.1) => { tone(f, f, dur, 'sawtooth', vol * 0.5, at); tone(f * 1.005, f * 1.005, dur, 'square', vol * 0.25, at); };

export default defineTheme({
  id: 'wildwest', name: 'Wild West', blurb: 'Cacti and cowboy hats', group: 'Explore',
  hear: 'Galloping hooves, a harmonica and ricochets',
  mascotColor: '#5fae5a',
  font: { display: 'Fredoka', weight: 700, heading: 'Rye', headingWeight: 400 },
  palette: {
    light: { bg: '#f7d6ae', card: '#fffaf2', ink: '#2e1a0c', soft: '#6b4628', line: '#f9e6cf', field: '#ffffff', btn: '#a8431c', btnInk: '#ffffff', btnSh: '#6b2a0f', sun: '#ffc93c', sunSh: '#b8860b', accent: '#2f6b8c' },
    dark: { bg: '#2a1520', card: '#3b1f2c', ink: '#fff2e6', soft: '#e3bfa6', line: '#5a3042', field: '#2a1520', btn: '#ff9a4d', btnInk: '#2a1520', btnSh: '#b8601c', sun: '#ffc93c', sunSh: '#b8860b', accent: '#7cc6ff' },
  },
  avatar: (c, mood = 'wide') => svg(`<path d="M10 44 V30 a5 5 0 0 1 10 0 V44z M54 40 V26 a5 5 0 0 0 -10 0 V40z" fill="${c}"/>
    <rect x="14" y="20" width="36" height="42" rx="18" fill="${c}"/>
    <path d="M22 26 v30 M32 24 v34 M42 26 v30" stroke="${shade(c, -0.2)}" stroke-width="1.6" opacity=".7"/>
    <g fill="#fff8e0">${scatter('<path d="M0 0 l1.6 -3 M0 0 l-1.6 -3" stroke="#fff8e0" stroke-width="1"/>', [[16, 50], [48, 52], [12, 36], [52, 32]])}</g>
    <path d="M2 22 q30 8 60 0 q-6 6 -30 7 q-24 -1 -30 -7z" fill="#8a5a2e"/><path d="M16 22 q2 -16 16 -14 q14 -2 16 14 q-16 4 -32 0z" fill="#a8743e"/><path d="M16 19 q16 4 32 0" stroke="#5a3a1e" stroke-width="2.4" fill="none"/>
    ${face(mood, { dy: 1, mouthY: 46, blushY: 44 })}`),
  mascotHands: () => hands('#5fae5a'),
  finish: (on) => svg(`<g transform="translate(12 12) scale(.9)">${on ? SHERIFF : SHERIFF.replace('#ffc93c', '#eadfc8').replace('#e0a92a', '#d8cbb0')}</g>`, 'finish', '0 0 24 24'),
  trophy: svg(`<g transform="translate(30 20) scale(1.5)">${SHERIFF}</g>`, 'trophy', '0 0 60 40'),
  pattern: () => tile(`<g fill="#5fae5a" opacity=".35">${scatter(CACTUS, [[50, 60, 1.6], [200, 190, 1.4], [120, 230, 1]])}</g>${scatter(SHERIFF, [[190, 60, 0.9, 15], [60, 170, 0.8]])}<g stroke="#8a5a2e" opacity=".3">${scatter(SHOE, [[130, 110, 1.4, 20]])}</g><g fill="#a8743e" opacity=".35">${scatter('<circle r="1.4"/>', [[20, 120], [110, 20], [240, 120], [160, 160]])}</g>`),
  decor: () => svg(`<circle cx="120" cy="90" r="46" fill="#ffb347"/><path d="M0 120 h40 v-30 h50 v30 h20 v-14 h30 v14 h100 v80 h-240z" fill="#c4562a"/><path d="M0 150 q120 -14 240 0 v50 h-240z" fill="#e8a65c"/><g fill="#5fae5a"><g transform="translate(40 160) scale(3)">${CACTUS}</g><g transform="translate(200 164) scale(2.4)">${CACTUS}</g></g>`, 'deco big ground', '0 0 240 200'),
  flyer() {
    if (Math.random() < 0.35) return { glide: false, svg: svg('<circle cx="32" cy="32" r="22" fill="none" stroke="#b08452" stroke-width="3"/><path d="M14 22 q18 20 36 2 M12 36 q20 -14 40 4 M22 14 q6 22 22 34 M42 12 q-10 22 -20 38" stroke="#c9a06a" stroke-width="2.4" fill="none"/>') };
    return { ...randomAvatar(this, ['#5fae5a', '#7cc35a', '#4a9a6a', '#8fbf5a', '#e07ab0']), glide: Math.random() < 0.4 };
  },
  particles: { palette: ['#ffc93c', '#e8a65c', '#5fae5a', '#c4562a', '#ffffff'], shapes: ['star', 'circle', 'diamond'] },
  words: { leader: 'Sheriff', kicker: 'Fastest flipper in the West', steady: 'Steady in the saddle', ready: 'Saddle up', more: 'Ride again!', deal: 'Yee-haw!', again: 'New game, same posse' },
  sfx: {
    tap: () => woodblock(720, 0, 0.16),
    untap: () => woodblock(560, 0, 0.13),
    chime: () => { reed(523, 0, 0.14); reed(659, 0.12, 0.14); reed(784, 0.24, 0.3); },
    bust: () => { ricochet(0, 0.1); tone(220, 110, 0.6, 'sawtooth', 0.06, 0.3); },
    flip7: () => { noise(0.04, 4000, 2000, 0.2, 0, 3); gallop(0.1, 6, 0.13); ricochet(1.1, 0.08); },
    win: () => {
      gallop(0, 20, 0.1);
      [392, 440, 494, 587, 494, 440, 392, 330, 392, 494, 587, 659, 587].forEach((f, i) => reed(f, 0.2 + i * 0.26, 0.24, 0.12));
      brass(392, 0.5, 3.7, 0.12); brass(587, 0.5, 3.7, 0.08);
      ricochet(2.4, 0.06); ricochet(3, 0.06);
    },
    hello: () => { reed(659, 0, 0.12); reed(784, 0.14, 0.22); },
  },
});

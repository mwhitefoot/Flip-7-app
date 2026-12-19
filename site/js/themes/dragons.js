/** Dragons: fire, wings and epic fanfares. */
import { defineTheme, svg, tile, pick, eyes, mouth, blush, hands, scatter } from './kit.js';
import { brass, noise, roar, thump, tone } from '../sound.js';

const FLAME = '<path d="M0 10 q-8 -6 -3 -14 q1 5 4 5 q-2 -7 4 -13 q0 8 5 12 q3 6 -2 10z"/>';
const fireball = () => svg('<path d="M4 32 q14 -12 30 -10 q-8 -6 -18 -6 q20 -8 32 4 q12 10 2 22 q-12 12 -28 0 q8 -2 10 -4 q-16 2 -28 -6z" fill="#ff6a2b"/><circle cx="42" cy="32" r="9" fill="#ffc23d"/>');
const whoosh = (at = 0, vol = 0.18) => noise(0.6, 300, 3000, vol, at, 0.8);
const fanfare = (at = 0) => [[294, 0.2], [294, 0.2], [349, 0.2], [440, 0.6], [392, 0.25], [440, 0.25], [587, 1]]
  .reduce((t, [f, d]) => { brass(f, d, t, 0.18); brass(f / 2, d, t, 0.07); return t + d + 0.03; }, at);

export default defineTheme({
  id: 'dragons', name: 'Dragons', blurb: 'Fire, wings and treasure', group: 'Fantasy',
  hear: 'Fire whooshes, wing beats, roars and an epic fanfare',
  font: { display: 'Fredoka', weight: 700, heading: 'Cinzel', headingWeight: 900 },
  mascotColor: '#2e8b57',
  palette: {
    dark: { bg: '#2a0f14', card: '#3d1a1f', ink: '#fff1e6', soft: '#e3b9a8', line: '#5a262c', field: '#220b0f', btn: '#ff6a2b', btnInk: '#2a0f14', btnSh: '#a83d10', sun: '#ffc23d', sunSh: '#b8860b', accent: '#ff6a2b' },
  },
  avatar: (c, mood = 'wide') => svg(`<path d="M10 34 q-10 -8 -8 -22 q6 7 15 10z M54 34 q10 -8 8 -22 q-6 7 -15 10z" fill="${c}" opacity=".75"/>
    <path d="M19 22 q-7 -12 -3 -20 q5 9 11 15z M45 22 q7 -12 3 -20 q-5 9 -11 15z" fill="#ffe9b0"/>
    <ellipse cx="32" cy="38" rx="22" ry="20" fill="${c}"/><path d="M27 19 l5 -7 5 7z" fill="#ffe9b0"/>
    <ellipse cx="32" cy="49" rx="12" ry="8" fill="#fff" opacity=".28"/><circle cx="28.5" cy="47" r="1.3" fill="#2a1530"/><circle cx="35.5" cy="47" r="1.3" fill="#2a1530"/>
    ${eyes(mood, -2)}${mouth(mood, 51)}${blush(44, 14, 50)}`),
  mascotHands: () => hands('#2e8b57', '<path d="M22 20 l2 4 M30 21 v5 M38 20 l-2 4 M66 20 l2 4 M74 21 v5 M82 20 l-2 4" stroke="#ffe9b0" stroke-width="2.4" stroke-linecap="round"/>'),
  finish: (on) => svg(`<path d="M12 2 l8 6 -3 12 h-10 l-3 -12z" fill="${on ? '#ffc23d' : '#7a4a50'}" stroke="#2a0f14" stroke-width="1.2"/><path d="M12 2 v18 M4 8 h16" stroke="#fff" stroke-width="1" opacity=".5"/>`, 'finish', '0 0 24 24'),
  pattern: () => tile(`<g fill="#ff6a2b" opacity=".22">${scatter(FLAME, [[40, 50, 1.6], [190, 90, 1.2], [100, 200, 1.4], [230, 230, 1]])}</g><g fill="none" stroke="#ffc23d" stroke-width="1.4" opacity=".14">${scatter('<path d="M-10 0 a10 10 0 0 0 20 0"/>', [[140, 30], [160, 30], [150, 42], [40, 150], [60, 150], [50, 162]])}</g><g fill="#ffc23d" opacity=".5"><circle cx="120" cy="110" r="1.8"/><circle cx="20" cy="210" r="1.5"/><circle cx="240" cy="20" r="1.6"/></g>`),
  decor: () => svg(`<path d="M0 200 L50 110 L80 150 L130 60 L170 130 L200 100 L240 200z" fill="#140508"/>
    <path d="M118 70 q-40 -40 -28 -66 q14 26 28 28 q2 -24 18 -32 q-4 30 8 40 q24 -8 26 -36 q10 42 -30 70z" fill="#ff6a2b" opacity=".9"/><path d="M120 66 q-16 -22 -6 -40 q8 14 14 14 q4 -12 12 -16 q-2 16 4 24 q10 -2 12 -16 q2 24 -22 36z" fill="#ffc23d"/>
    <g fill="#ffc23d"><circle cx="40" cy="196" r="6"/><circle cx="52" cy="194" r="5"/><circle cx="46" cy="186" r="5"/><circle cx="196" cy="196" r="6"/><circle cx="184" cy="192" r="5"/></g>`, 'deco big ground', '0 0 240 200'),
  flyer() {
    if (Math.random() < 0.45) return { glide: true, svg: fireball() };
    return { glide: false, svg: this.avatar(pick(['#2e8b57', '#c2263a', '#4d6fd8', '#7b4fc9', '#e8a400']), pick(['happy', 'wide'])) };
  },
  particles: { palette: ['#ff6a2b', '#ffc23d', '#ff3d3d', '#fff1e6'], shapes: ['flame', 'spark', 'diamond'] },
  trophy: svg('<path d="M14 6 h32 v8 q0 14 -16 16 q-16 -2 -16 -16z" fill="#ffc23d" stroke="#2a0f14" stroke-width="2.4"/><path d="M14 10 q-10 0 -8 8 q2 6 10 6 M46 10 q10 0 8 8 q-2 6 -10 6" stroke="#ffc23d" stroke-width="3" fill="none"/><rect x="24" y="30" width="12" height="4" fill="#ffc23d"/><rect x="18" y="34" width="24" height="5" rx="2" fill="#ffc23d"/>', 'trophy', '0 0 60 40'),
  words: { leader: 'Mightiest dragon', kicker: 'Hail the dragon', steady: 'Guarding the hoard', ready: 'Ready to fly', more: 'More fire!', deal: 'Wake the dragons', again: 'The dragons return' },
  sfx: {
    tap: () => noise(0.14, 700, 2200, 0.3, 0, 1.2),
    untap: () => noise(0.12, 1400, 500, 0.2, 0, 1.2),
    chime: () => { brass(294, 0.18); brass(440, 0.4, 0.2); },
    bust: () => { roar(0, 300, 0.4, 0.14); noise(0.8, 1500, 150, 0.1, 0.3, 1); tone(220, 110, 0.6, 'sawtooth', 0.05, 0.3); },
    flip7: () => { whoosh(0); roar(0.3, 280, 0.7, 0.18); brass(587, 0.5, 0.6, 0.12); },
    win: () => {
      roar(0, 240, 1.2, 0.22); whoosh(0.8, 0.2);
      [1.4, 1.65, 1.9].forEach((t) => thump(t, 70, 0.25));
      fanfare(2.0);
      whoosh(3.8, 0.16);
    },
    hello: () => { whoosh(0, 0.12); roar(0.15, 300, 0.5, 0.12); },
  },
});

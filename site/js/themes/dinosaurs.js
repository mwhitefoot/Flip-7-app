/** Dinosaurs: friendly dinos, stomps and roars. */
import { defineTheme, svg, tile, pick, eyes, blush, hands, scatter } from './kit.js';
import { tone, arp, thump, roar } from '../sound.js';

const PRINT = '<ellipse rx="5" ry="6"/><ellipse cx="-6" cy="-9" rx="2.2" ry="3.6" transform="rotate(-25 -6 -9)"/><ellipse cy="-11" rx="2.2" ry="3.6"/><ellipse cx="6" cy="-9" rx="2.2" ry="3.6" transform="rotate(25 6 -9)"/>';
const FERN = '<path d="M0 0 q2 -20 0 -40" stroke="#2f6b1f" stroke-width="2" fill="none"/>' + [8, 16, 24, 32].map((y) => `<ellipse cx="-5" cy="-${y}" rx="6" ry="2.4" transform="rotate(-30 -5 -${y})"/><ellipse cx="5" cy="-${y}" rx="6" ry="2.4" transform="rotate(30 5 -${y})"/>`).join('');
const ptero = (c) => svg(`<path d="M32 30 L4 18 q10 14 24 18z M32 30 L60 18 q-10 14 -24 18z" fill="${c}"/><ellipse cx="32" cy="32" rx="7" ry="9" fill="${c}"/><path d="M28 24 l-14 -6 14 2z" fill="${c}"/><circle cx="30" cy="27" r="1.6" fill="#2a1530"/>`);
const marimba = (notes, at = 0, step = 0.14) => notes.forEach((f, i) => { tone(f, f, 0.25, 'triangle', 0.13, at + i * step); tone(f * 4, f * 4, 0.05, 'sine', 0.03, at + i * step); });

export default defineTheme({
  id: 'dinosaurs', name: 'Dinosaurs', blurb: 'Stomps and roars', group: 'Animals',
  hear: 'Stomps, jungle drums, a marimba and big roars',
  mascotColor: '#4caf50',
  palette: {
    light: { bg: '#cfe3a8', card: '#fffdf2', ink: '#2b3a12', soft: '#4d5f2b', line: '#eef3dd', field: '#ffffff', btn: '#b8461d', btnInk: '#ffffff', btnSh: '#742a10', sun: '#f2c14e', sunSh: '#a88326', accent: '#d1572a' },
    dark: { bg: '#1c2510', card: '#2a361a', ink: '#f4f9e6', soft: '#c2d39c', line: '#3d4d27', field: '#1c2510', btn: '#f2c14e', btnInk: '#1c2510', btnSh: '#a88326', sun: '#f2c14e', sunSh: '#a88326', accent: '#ff8a5c' },
  },
  avatar: (c, mood = 'wide') => svg(`<path d="M14 24 l4 -10 4 8 5 -12 5 11 5 -12 5 12 4 -8 4 10z" fill="#f2c14e"/>
    <path d="M8 40 Q8 18 32 17 Q56 18 56 40 Q56 58 32 58 Q8 58 8 40Z" fill="${c}"/>
    <ellipse cx="32" cy="49" rx="15" ry="8.5" fill="#fff" opacity=".3"/><circle cx="18" cy="26" r="2.4" fill="#fff" opacity=".25"/><circle cx="47" cy="30" r="3" fill="#fff" opacity=".25"/>
    ${eyes(mood, -3)}<circle cx="28.5" cy="44" r="1.3" fill="#2a1530"/><circle cx="35.5" cy="44" r="1.3" fill="#2a1530"/>
    ${mood === 'sad' ? '<path d="M25 53 q7 -5 14 0" stroke="#2a1530" stroke-width="2.2" fill="none" stroke-linecap="round"/>' : '<path d="M22 48 q10 8 20 0" stroke="#2a1530" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M26 50 l1.6 2.6 1.6 -1.8 M35 51 l1.6 -1.8 1.6 2.4" stroke="#fff" stroke-width="1.6" fill="none" stroke-linejoin="round"/>'}${blush(43, 14, 50)}`),
  mascotHands: () => hands('#4caf50', '<path d="M22 20 l2 4 M30 21 v5 M38 20 l-2 4 M66 20 l2 4 M74 21 v5 M82 20 l-2 4" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>'),
  finish: (on) => svg(`<ellipse cx="12" cy="13" rx="8" ry="10" fill="${on ? '#f2c14e' : '#e9efd8'}" stroke="#2b3a12" stroke-width="1.2"/><circle cx="9" cy="10" r="1.6" fill="#4caf50"/><circle cx="15" cy="15" r="2" fill="#4caf50"/>`, 'finish', '0 0 24 24'),
  pattern: () => tile(`<g fill="#2f6b1f" opacity=".18">${scatter(PRINT, [[40, 60, 1.2, -20], [70, 110, 1.2, -10], [180, 40, 1, 30], [200, 200, 1.3, 10], [230, 160, 1.3, 20]])}</g><g fill="#2f6b1f" opacity=".22">${scatter(FERN, [[120, 250, 1.2, -10], [20, 250, 0.9, 15], [250, 110, 0.8, -20]])}</g>`),
  decor: () => svg(`<path d="M40 200 L100 70 h40 L200 200z" fill="#6b4a2f"/><path d="M100 70 h40 l-8 14 h-24z" fill="#3b2a1a"/>
    <path d="M120 64 q-30 -30 -20 -56 q10 20 20 22 q0 -20 14 -28 q-4 24 8 34 q20 -6 22 -30 q6 34 -24 58z" fill="#ff6a2b"/><path d="M118 62 q-12 -20 -4 -34 q6 12 12 12 q4 -10 10 -14 q-2 14 4 20 q8 -2 10 -14 q2 20 -18 30z" fill="#ffc23d"/>
    <path d="M0 200 Q60 176 120 190 Q180 176 240 200z" fill="#4caf50"/><path d="M20 196 q4 -40 -2 -70 M20 126 q-20 -2 -26 12 M20 126 q20 -6 28 8 M20 126 q-8 -14 -22 -14 M20 126 q10 -14 24 -10" stroke="#2f6b1f" stroke-width="5" fill="none" stroke-linecap="round"/>`, 'deco big ground', '0 0 240 200'),
  flyer() {
    if (Math.random() < 0.4) return { glide: true, svg: ptero(pick(['#9b6cf0', '#d1572a', '#4da6ff'])) };
    return { glide: false, svg: this.avatar(pick(['#4caf50', '#d1572a', '#4da6ff', '#9b6cf0', '#e8a400']), pick(['happy', 'wide'])) };
  },
  particles: { palette: ['#4caf50', '#f2c14e', '#d1572a', '#8bc34a', '#6b4a2f'], shapes: ['leaf', 'diamond', 'circle'] },
  words: { leader: 'Top dino', kicker: 'Roar! The winner is', steady: 'Stomping along', ready: 'Ready to roar', more: 'More roars!', deal: 'Stomp on in', again: 'A new age begins' },
  sfx: {
    tap: () => tone(190, 95, 0.1, 'sine', 0.22),
    untap: () => tone(130, 70, 0.1, 'sine', 0.16),
    chime: () => { thump(0, 140, 0.25); thump(0.18, 160, 0.25); marimba([392, 523, 659], 0.3, 0.1); },
    bust: () => { roar(0, 120, 0.6, 0.16); thump(0.5, 80, 0.35); },
    flip7: () => { roar(0, 230, 0.8, 0.2); thump(0.7, 110); thump(0.9, 110); },
    win: () => {
      roar(0, 200, 1.3, 0.24);
      [0, 0.25, 0.5, 0.875, 1.125, 1.375].forEach((t) => thump(1.2 + t, 100 + (t * 40) % 60, 0.3));
      marimba([392, 523, 659, 784, 659, 784, 1047], 2.6, 0.16);
      roar(3.6, 260, 0.9, 0.18);
    },
    hello: () => roar(0, 210, 0.55, 0.16),
  },
});

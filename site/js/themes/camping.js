/** Camping: tents, campfires, marshmallows and crickets. */
import { defineTheme, randomAvatar, svg, tile, eyes, mouth, blush, hands, scatter, shade } from './kit.js';
import { tone, noise, chirp, woodblock } from '../sound.js';

const PINE = '<path d="M0 -20 L12 0 H6 L14 12 H-14 L-6 0 H-12Z" fill="#2f6b4a"/><rect x="-2" y="12" width="4" height="6" fill="#6b4a2a"/>';
const FIRE = '<path d="M-12 8 L12 4 M-12 4 L12 8" stroke="#6b4a2a" stroke-width="4" stroke-linecap="round"/><path d="M0 -16 q10 10 6 18 q-6 6 -12 0 q-4 -8 6 -18z" fill="#ff7a2a"/><path d="M0 -6 q5 5 3 9 q-3 3 -6 0 q-1 -4 3 -9z" fill="#ffcf33"/>';
const MALLOW = '<path d="M-14 12 L6 -2" stroke="#8a5a2e" stroke-width="2"/><rect x="2" y="-10" width="12" height="10" rx="4" fill="#fff4e6" transform="rotate(-35 8 -5)"/>';
/** A quick guitar strum: a chord with each string a touch later. */
const strum = (chord, at = 0, vol = 0.07) => chord.forEach((f, i) => { tone(f, f, 0.9, 'triangle', vol, at + i * 0.02); tone(f * 2, f * 2, 0.4, 'sine', vol * 0.3, at + i * 0.02); });
const G = [196, 247, 294, 392], C = [262, 330, 392, 523], D = [294, 370, 440, 587], EM = [165, 247, 330, 392];
const crackle = (at = 0, n = 8) => { for (let i = 0; i < n; i++) noise(0.02, 3500, 2000, 0.1, at + Math.random() * 0.8, 3); };

export default defineTheme({
  id: 'camping', name: 'Camping', blurb: 'Tents and campfires', group: 'Explore',
  hear: 'A campfire guitar, crackles and crickets',
  mascotColor: '#ff8a3c',
  palette: {
    light: { bg: '#d9ead0', card: '#fbfff6', ink: '#1c2a17', soft: '#4a5e3e', line: '#e7f2df', field: '#ffffff', btn: '#2f6b4a', btnInk: '#ffffff', btnSh: '#1c442e', sun: '#ffcf33', sunSh: '#b8901c', accent: '#c4561a' },
    dark: { bg: '#101a1a', card: '#1a2828', ink: '#f2fbf2', soft: '#b5cfc0', line: '#2a4040', field: '#101a1a', btn: '#ff8a3c', btnInk: '#1a0d06', btnSh: '#b85a1c', sun: '#ffcf33', sunSh: '#b8901c', accent: '#ffb36b' },
  },
  avatar: (c, mood = 'wide') => svg(`<path d="M32 4 v6" stroke="#6b4a2a" stroke-width="3" stroke-linecap="round"/><path d="M33 5 l8 3 -8 3z" fill="#ffcf33"/>
    <path d="M32 10 Q20 26 4 58 H60 Q44 26 32 10Z" fill="${c}" stroke="${shade(c, -0.25)}" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M32 10 Q30 34 22 58 H42 Q34 34 32 10Z" fill="${shade(c, -0.15)}" opacity=".6"/>
    <path d="M32 46 L24 58 H40Z" fill="${shade(c, -0.45)}"/>
    ${eyes(mood, 0)}${mouth(mood, 44)}${blush(42, 18, 46)}`),
  mascotHands: () => hands('#ff8a3c'),
  finish: (on) => svg(`<g transform="translate(12 15) scale(.55)">${on ? FIRE : '<path d="M-12 8 L12 4 M-12 4 L12 8" stroke="#bfae9a" stroke-width="4" stroke-linecap="round"/>'}</g>`, 'finish', '0 0 24 24'),
  trophy: svg(`<g transform="translate(30 24) scale(1.3)">${FIRE}</g><g transform="translate(10 22)">${MALLOW}</g>`, 'trophy', '0 0 60 40'),
  pattern: () => tile(`<g opacity=".45">${scatter(PINE, [[40, 60, 1.4], [70, 80, 1], [200, 190, 1.5], [230, 210, 1]])}</g><g fill="#ffcf33" opacity=".8">${scatter('<circle r="2"/><circle r="5" opacity=".25"/>', [[150, 50], [120, 140], [30, 200], [220, 90]])}</g>${scatter(MALLOW, [[160, 230, 1.2], [100, 30, 1]])}`),
  decor: () => svg(`<g opacity=".95">${scatter(PINE, [[30, 130, 3], [210, 120, 3.4], [70, 150, 2.2]])}</g><path d="M0 176 q120 -10 240 0 v24 h-240z" fill="#3a5a3a"/><g transform="translate(130 158) scale(2.2)">${FIRE}</g><path d="M96 176 L118 132 L140 176z" fill="#ff8a3c" opacity="0"/>`, 'deco big ground', '0 0 240 200'),
  flyer() {
    if (Math.random() < 0.3) return { glide: true, svg: svg('<circle cx="32" cy="32" r="8" fill="#ffcf33"/><circle cx="32" cy="32" r="18" fill="#ffcf33" opacity=".25"/><ellipse cx="26" cy="26" rx="6" ry="3" fill="#fff" opacity=".6"/>') };
    return randomAvatar(this, ['#ff8a3c', '#3a9ad9', '#e8523a', '#5fae5a', '#ffb347']);
  },
  particles: { palette: ['#ffcf33', '#ff7a2a', '#ff8a3c', '#ffffff', '#5fae5a'], shapes: ['flame', 'spark', 'leaf'] },
  words: { leader: 'Happy camper', kicker: 'Camp champion', steady: 'Toasting marshmallows', ready: 'Ready to pitch in', more: 'Camp again!', deal: 'Light the campfire', again: 'New night, same campers' },
  sfx: {
    tap: () => { noise(0.05, 2800, 1800, 0.3, 0, 1.5); woodblock(1300, 0, 0.12); },
    untap: () => woodblock(500, 0, 0.12),
    chime: () => strum(G, 0, 0.08),
    bust: () => { noise(0.5, 1200, 300, 0.16, 0, 0.8); tone(392, 196, 0.6, 'triangle', 0.1, 0.1); },
    flip7: () => { strum(G, 0); strum(C, 0.35); strum(D, 0.7); crackle(0.2); },
    win: () => {
      [G, G, C, C, EM, EM, D, D, G, C, D, G].forEach((ch, i) => strum(ch, 0.1 + i * 0.3, 0.07));
      crackle(0, 14);
      chirp(0.5, 4, 0.05); chirp(2.2, 4, 0.05); chirp(3.6, 4, 0.05);
    },
    hello: () => { chirp(0, 3, 0.07); strum(G, 0.3, 0.07); },
  },
});

/** Snow day: fluffy yetis, snowballs and sledges. */
import { defineTheme, randomAvatar, svg, tile, eyes, mouth, blush, hands, scatter, shade } from './kit.js';
import { tone, noise, jingle, bell, marimba, thump } from '../sound.js';

const FLAKE = '<g stroke-width="2" stroke-linecap="round"><path d="M0 -10 V10 M-8.7 -5 L8.7 5 M-8.7 5 L8.7 -5"/><path d="M-3 -7 L0 -4 L3 -7 M-3 7 L0 4 L3 7"/></g>';
const crunch = (at = 0, vol = 0.14) => noise(0.12, 2500, 1200, vol, at, 1.5);

export default defineTheme({
  id: 'snowday', name: 'Snow day', blurb: 'Yetis and snowballs', group: 'Seasons',
  hear: 'Crunchy footsteps, sledge bells and a cosy marimba',
  mascotColor: '#bfe3ff',
  palette: {
    light: { bg: '#e3f1fb', card: '#ffffff', ink: '#16243a', soft: '#47607d', line: '#eef6fc', field: '#ffffff', btn: '#3559c7', btnInk: '#ffffff', btnSh: '#213b8a', sun: '#ffd84d', sunSh: '#b8901c', accent: '#d6337e' },
    dark: { bg: '#121c33', card: '#1c2a4a', ink: '#f1f7ff', soft: '#b3c6e6', line: '#2c4170', field: '#121c33', btn: '#9cc3ff', btnInk: '#121c33', btnSh: '#5a85cc', sun: '#ffd84d', sunSh: '#b8901c', accent: '#ff8fc7' },
  },
  avatar: (c, mood = 'wide') => svg(`<path d="M10 22 q-8 -6 -2 -12 q4 6 10 6z M54 22 q8 -6 2 -12 q-4 6 -10 6z" fill="#fff4d6"/>
    <path d="M6 38 q-2 -8 4 -12 q-2 -8 6 -12 q4 -8 12 -6 q4 -6 8 0 q8 -2 12 6 q8 4 6 12 q6 4 4 12 q4 8 -2 14 q0 10 -12 10 h-24 q-12 0 -12 -10 q-6 -6 -2 -14z" fill="${c}"/>
    <ellipse cx="32" cy="38" rx="17" ry="15" fill="${shade(c, -0.22)}"/><ellipse cx="32" cy="44" rx="4" ry="2.8" fill="#2a1530" opacity=".75"/>
    ${eyes(mood, -2)}${mouth(mood, 48)}${blush(43, 20, 44)}`),
  mascotHands: () => hands('#bfe3ff'),
  finish: (on) => svg(`<g transform="translate(12 12) scale(.9)" stroke="${on ? '#3559c7' : '#c7d8ea'}" fill="none">${FLAKE}</g>`, 'finish', '0 0 24 24'),
  trophy: svg('<circle cx="30" cy="28" r="11" fill="#fff" stroke="#16243a" stroke-width="2"/><circle cx="30" cy="12" r="8" fill="#fff" stroke="#16243a" stroke-width="2"/><path d="M22 6 h16 v-4 h-16z" fill="#d6337e"/><path d="M8 38 h44 q6 0 8 -6" stroke="#8a5a2e" stroke-width="3" fill="none"/>', 'trophy', '0 0 60 40'),
  pattern: () => tile(`<g stroke="#7fa7d6" fill="none" opacity=".55">${scatter(FLAKE, [[40, 40, 1.2], [190, 70], [120, 150, 1.4], [40, 220], [220, 220, 1.1]])}</g><g fill="#ffffff">${scatter('<circle r="3"/>', [[90, 70], [230, 140], [160, 240], [20, 120]])}</g>`),
  decor: () => svg('<path d="M0 140 q60 -40 120 -10 q60 -40 120 0 v70 h-240z" fill="#ffffff"/><path d="M0 170 q120 -30 240 0 v30 h-240z" fill="#e3f1fb"/><path d="M40 140 L70 70 L100 140z M150 130 L186 54 L222 130z" fill="#2f7d55"/><path d="M58 100 h24 M168 92 h36" stroke="#fff" stroke-width="6" stroke-linecap="round"/><g fill="#fff">' + scatter('<circle r="4"/>', [[30, 40], [130, 30], [220, 30], [90, 50]]) + '</g>', 'deco big ground', '0 0 240 200'),
  flyer() {
    if (Math.random() < 0.3) return { glide: false, svg: svg('<circle cx="32" cy="32" r="20" fill="#fff" stroke="#c7d8ea" stroke-width="3"/><circle cx="26" cy="26" r="4" fill="#e3f1fb"/>') };
    return randomAvatar(this, ['#bfe3ff', '#ffffff', '#ffd1e8', '#d6c8ff', '#c8f5e0']);
  },
  particles: { palette: ['#ffffff', '#bfe3ff', '#9cc3ff', '#ffd84d', '#ff8fc7'], shapes: ['snow', 'snow', 'circle', 'star'] },
  words: { leader: 'Top yeti', kicker: 'Snow champion', steady: 'Staying cosy', ready: 'Ready to sledge', more: 'Snowball fight!', deal: 'Wrap up warm', again: 'New game, same snow' },
  sfx: {
    tap: () => { crunch(0, 0.3); tone(1400, 1100, 0.05, 'sine', 0.1); },
    untap: () => { crunch(0, 0.2); tone(900, 700, 0.05, 'sine', 0.08); },
    chime: () => jingle(0, 3, 0.12),
    bust: () => { thump(0, 120, 0.3); noise(0.5, 3000, 600, 0.14, 0.02, 1); },
    flip7: () => { noise(0.9, 800, 3200, 0.12, 0, 0.8); jingle(0.3, 6, 0.12); bell(2093, 0.9, 0.08, 1); },
    win: () => {
      marimba([523, 587, 659, 784, 659, 587, 523, 659, 784, 880, 1047, 880, 784], 0.1, 0.22);
      jingle(0.2, 14, 0.09);
      for (let i = 0; i < 6; i++) crunch(0.5 + i * 0.5, 0.08);
      bell(1568, 3, 0.08, 1.5);
    },
    hello: () => { crunch(0); jingle(0.15, 3, 0.1); },
  },
});

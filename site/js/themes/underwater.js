/** Underwater: octopuses, bubbles and whale song. */
import { defineTheme, svg, tile, pick, eyes, mouth, blush, hands, scatter } from './kit.js';
import { tone, arp, bubble, warble } from '../sound.js';

const FISH = '<path d="M0 0 q8 -7 16 0 q-8 7 -16 0z M16 0 l6 -5 v10z"/>';
const RING = '<circle r="5" fill="none" stroke="#fff" stroke-width="1.6"/>';
const fish = (c) => svg(`<path d="M8 32 q18 -20 40 0 q-22 20 -40 0z" fill="${c}"/><path d="M46 32 l14 -11 v22z" fill="${c}"/><path d="M22 22 q4 10 0 20" stroke="#fff" stroke-width="2" opacity=".5" fill="none"/><circle cx="16" cy="29" r="3.5" fill="#fff"/><circle cx="15.4" cy="29" r="1.8" fill="#2a1530"/>`);
const harp = (at = 0, up = true) => arp(up ? [523, 587, 659, 784, 880, 1047, 1175, 1319] : [1319, 1175, 1047, 880, 784, 659, 587, 523], { type: 'triangle', step: 0.045, dur: 0.5, vol: 0.08, at });
const whale = (at = 0) => { warble(220, 1.3, at, 0.12, 3, 0.04); tone(180, 360, 0.7, 'sine', 0.08, at); tone(360, 240, 0.8, 'sine', 0.08, at + 0.7); };

export default defineTheme({
  id: 'underwater', name: 'Underwater', blurb: 'Octopuses and coral reefs', group: 'Explore',
  hear: 'Bubbles, harp runs and whale song',
  mascotColor: '#ff7f6b',
  palette: {
    light: { bg: '#9fe3f0', card: '#f4fdff', ink: '#06324a', soft: '#2f5f78', line: '#dcf4fa', field: '#ffffff', btn: '#0b6e99', btnInk: '#ffffff', btnSh: '#054463', sun: '#ffd166', sunSh: '#c99a2e', accent: '#ff7f6b' },
    dark: { bg: '#04253a', card: '#0a3654', ink: '#e8fbff', soft: '#9fd2e6', line: '#124b70', field: '#04253a', btn: '#ffd166', btnInk: '#04253a', btnSh: '#b38a2a', sun: '#ffd166', sunSh: '#b38a2a', accent: '#ff8f7d' },
  },
  avatar: (c, mood = 'wide') => svg(`<path d="M12 42 q-3 10 -7 15 q8 2 11 -6 q2 6 6 8 q2 -8 4 -10 q3 8 6 10 q3 -2 4 -10 q2 8 6 10 q2 -4 4 -8 q2 8 9 6 q-3 -4 -7 -15z" fill="${c}"/>
    <ellipse cx="32" cy="30" rx="22" ry="21" fill="${c}"/><ellipse cx="24" cy="16" rx="6" ry="3" fill="#fff" opacity=".35" transform="rotate(-20 24 16)"/>
    <circle cx="46" cy="20" r="2.4" fill="#fff" opacity=".3"/><circle cx="16" cy="24" r="1.8" fill="#fff" opacity=".3"/>
    ${eyes(mood, -5)}${mouth(mood, 40)}${blush(38)}`),
  pattern: () => tile(`<g opacity=".45">${scatter(RING, [[30, 30], [44, 52, 0.6], [200, 120, 1.2], [214, 96, 0.6], [100, 210, 0.9], [240, 230, 0.5]])}</g><g fill="#fff" opacity=".2">${scatter(FISH, [[120, 60, 1.3], [40, 160, 1], [180, 200, 0.9, 180]])}</g><path d="M240 260 q-8 -20 0 -40 q8 -20 0 -40" stroke="#1b8a6b" stroke-width="5" fill="none" opacity=".3"/>`),
  decor: () => svg(`<path d="M0 200 Q60 170 120 182 Q180 168 240 200z" fill="#f2d49b"/>
    <path d="M30 186 q-10 -40 6 -70 q4 30 -2 70z M44 186 q14 -50 -2 -96" stroke="#1b8a6b" stroke-width="8" fill="#1b8a6b" stroke-linecap="round"/>
    <path d="M196 188 v-40 m0 14 l-16 -18 m16 8 l16 -22 m-16 30 l14 -6" stroke="#ff7f6b" stroke-width="9" stroke-linecap="round" fill="none"/>
    <path d="M110 186 c-6 -30 30 -30 24 0z" fill="#ff9cc8"/><g fill="none" stroke="#fff" stroke-width="3" opacity=".8"><circle cx="150" cy="120" r="8"/><circle cx="160" cy="90" r="5"/><circle cx="148" cy="64" r="10"/><circle cx="80" cy="100" r="6"/></g>`, 'deco big ground', '0 0 240 200'),
  flyer() {
    if (Math.random() < 0.6) return { glide: true, svg: fish(pick(['#ffd166', '#ff7f6b', '#4da6ff', '#9b6cf0', '#3ddc97'])) };
    return { glide: false, svg: this.avatar(pick(['#ff7f6b', '#9b6cf0', '#4da6ff', '#ff9cc8']), pick(['happy', 'wide'])) };
  },
  particles: { palette: ['#ffffff', '#bff4ff', '#ffd166', '#ff7f6b', '#3ddc97'], shapes: ['bubble', 'circle', 'star'] },
  words: { leader: 'Big fish', kicker: 'Splashing champion', steady: 'Swimming along', ready: 'Ready to dive', more: 'More bubbles!', deal: 'Dive in', again: 'Back in the water' },
  sfx: {
    tap: () => bubble(0, 420),
    untap: () => bubble(0, 240, 0.1),
    chime: () => { harp(0); bubble(0.3); bubble(0.4); },
    bust: () => { tone(500, 120, 0.6, 'sine', 0.16); for (let i = 0; i < 4; i++) bubble(0.1 + i * 0.12, 500 - i * 80, 0.08); },
    flip7: () => { for (let i = 0; i < 8; i++) bubble(i * 0.06, 300 + i * 90, 0.1); harp(0.5); },
    win: () => {
      whale(0); harp(1.2); harp(2.4, false); whale(2.6);
      for (let i = 0; i < 24; i++) bubble(0.2 + Math.random() * 4, 250 + Math.random() * 500, 0.08);
      arp([1047, 1319, 1568, 2093], { type: 'sine', step: 0.1, at: 3.8, dur: 0.8, vol: 0.1 });
    },
    hello: () => { bubble(0, 350); bubble(0.1, 450); bubble(0.2, 560); },
  },
});

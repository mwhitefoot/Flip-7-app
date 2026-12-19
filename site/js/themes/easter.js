/** Easter: bunnies, eggs and birdsong. */
import { defineTheme, svg, tile, pick, eyes, blush, hands, scatter } from './kit.js';
import { tone, arp, woodblock, squeak, warble, noise } from '../sound.js';

const egg = (c, stripe = '#fff') => `<ellipse rx="9" ry="12" fill="${c}"/><path d="M-9 1 l3 -3 3 3 3 -3 3 3 3 -3 3 3" stroke="${stripe}" stroke-width="1.8" fill="none"/>`;
const FLOWER = '<g fill="#fff">' + [0, 72, 144, 216, 288].map((a) => `<circle cx="${Math.cos(a * Math.PI / 180) * 5}" cy="${Math.sin(a * Math.PI / 180) * 5}" r="3.6"/>`).join('') + '</g><circle r="3" fill="#ffd36b"/>';
const bigEgg = (x, c, s) => `<g transform="translate(${x} 150)"><ellipse rx="34" ry="44" fill="${c}"/><path d="M-34 -6 l8 -8 8 8 8 -8 8 8 8 -8 8 8 8 -8 8 8" stroke="${s}" stroke-width="5" fill="none"/><path d="M-30 18 h60" stroke="${s}" stroke-width="5"/><circle cx="-14" cy="-26" r="4" fill="${s}"/><circle cx="12" cy="-30" r="4" fill="${s}"/></g>`;
const flute = (notes, at = 0, step = 0.16) => notes.forEach((f, i) => warble(f, step * 1.3, at + i * step, 0.1, 6, 0.012));

export default defineTheme({
  id: 'easter', name: 'Easter', blurb: 'Bunnies and painted eggs', group: 'Seasons',
  hear: 'Egg taps, birdsong and a happy flute',
  mascotColor: '#c9a6ff',
  palette: {
    light: { bg: '#e9defd', card: '#fffdf7', ink: '#3d2b5c', soft: '#5f4f80', line: '#f1ebff', field: '#ffffff', btn: '#6c4cbf', btnInk: '#ffffff', btnSh: '#45307f', sun: '#ffd36b', sunSh: '#c9a03a', accent: '#ff7eb6' },
    dark: { bg: '#2a2140', card: '#3a2f57', ink: '#fbf7ff', soft: '#c8bde6', line: '#4c3f70', field: '#2a2140', btn: '#ffd36b', btnInk: '#2a2140', btnSh: '#b89530', sun: '#ffd36b', sunSh: '#b89530', accent: '#ff9cc8' },
  },
  avatar: (c, mood = 'wide') => svg(`<ellipse cx="22" cy="14" rx="6.5" ry="14" fill="${c}"/><ellipse cx="42" cy="14" rx="6.5" ry="14" fill="${c}" transform="rotate(${mood === 'sad' ? 25 : 0} 42 26)"/>
    <ellipse cx="22" cy="15" rx="3" ry="10" fill="#ffc6dc"/><ellipse cx="42" cy="15" rx="3" ry="10" fill="#ffc6dc" transform="rotate(${mood === 'sad' ? 25 : 0} 42 26)"/>
    <ellipse cx="32" cy="41" rx="23" ry="19" fill="${c}"/><ellipse cx="32" cy="49" rx="10" ry="7" fill="#fff" opacity=".55"/>
    ${eyes(mood, 1)}<path d="M29.5 44 h5 l-2.5 2.6z" fill="#ff6f9a"/>
    ${mood === 'sad' ? '<path d="M28 52 q4 -3.5 8 0" stroke="#2a1530" stroke-width="2" fill="none" stroke-linecap="round"/>' : '<path d="M32 46.6 v2.2 M32 48.8 q-2.4 2.6 -5 1 M32 48.8 q2.4 2.6 5 1" stroke="#2a1530" stroke-width="1.7" fill="none" stroke-linecap="round"/><rect x="30.3" y="49.4" width="3.4" height="3" rx=".8" fill="#fff"/>'}${blush(46)}`),
  mascotHands: () => hands('#c9a6ff', '<g fill="#ffc6dc"><circle cx="30" cy="16" r="4"/><circle cx="74" cy="16" r="4"/></g>'),
  finish: (on) => svg(`<g transform="translate(12 12)">${egg(on ? '#ff7eb6' : '#d9ccf5', on ? '#ffd36b' : '#fff')}</g>`, 'finish', '0 0 24 24'),
  pattern: () => tile(`<g opacity=".5">${scatter(egg('#ff9cc8'), [[40, 40]])}${scatter(egg('#8fd3ff'), [[190, 110, 0.9, 20]])}${scatter(egg('#ffd36b'), [[90, 200, 0.8, -15]])}${scatter(egg('#a8e6a1'), [[230, 230, 0.7]])}</g><g opacity=".55">${scatter(FLOWER, [[140, 40], [30, 130, 0.8], [200, 30, 0.7], [160, 220, 0.9]])}</g>`),
  decor: () => svg(`<path d="M0 200 Q60 150 120 166 Q180 150 240 200z" fill="#8fd18a"/>${bigEgg(60, '#ff9cc8', '#fff')}${bigEgg(180, '#8fd3ff', '#ffd36b')}${bigEgg(120, '#ffd36b', '#9b6cf0')}`, 'deco big ground', '0 0 240 200'),
  flyer() {
    if (Math.random() < 0.5) return { glide: false, svg: svg(`<g transform="translate(32 32) scale(2.2)">${egg(pick(['#ff9cc8', '#8fd3ff', '#ffd36b', '#a8e6a1', '#c9a6ff']), '#fff')}</g>`) };
    return { glide: false, svg: this.avatar(pick(['#c9a6ff', '#ffb3d1', '#ffe08a', '#a8e6a1', '#ffffff']), pick(['happy', 'wide'])) };
  },
  particles: { palette: ['#ff9cc8', '#8fd3ff', '#ffd36b', '#a8e6a1', '#c9a6ff', '#ffffff'], shapes: ['egg', 'heart', 'circle'] },
  words: { leader: 'Top bunny', kicker: 'Egg-cellent winner', steady: 'Hopping along', ready: 'Ready to hop', more: 'More hops!', deal: 'Start the egg hunt', again: 'Another egg hunt' },
  sfx: {
    tap: () => woodblock(1150, 0, 0.18),
    untap: () => woodblock(760, 0, 0.14),
    chime: () => { squeak(0, 2200, 0.07); squeak(0.12, 2600, 0.07); flute([784, 988, 1175], 0.2, 0.12); },
    bust: () => { noise(0.12, 2500, 1500, 0.16, 0, 1.5); woodblock(500, 0.05); tone(500, 250, 0.4, 'sine', 0.12, 0.12); },
    flip7: () => { flute([1047, 1175, 1319, 1568, 2093], 0, 0.09); for (let i = 0; i < 4; i++) squeak(0.5 + i * 0.1, 2400 + i * 200, 0.06); },
    win: () => {
      flute([784, 988, 1175, 988, 784, 988, 1175, 1568, 1319, 1175, 1047, 1175, 1568], 0.1, 0.2);
      for (let i = 0; i < 12; i++) squeak(0.2 + Math.random() * 3, 2000 + Math.random() * 1200, 0.06);
      for (let i = 0; i < 12; i++) woodblock(i % 2 ? 900 : 1200, 0.1 + i * 0.25, 0.1);
      arp([1568, 1976, 2349, 3136], { type: 'sine', step: 0.08, at: 2.9, dur: 0.6, vol: 0.08 });
    },
    hello: () => { squeak(0, 2200, 0.08); squeak(0.14, 2600, 0.08); },
  },
});

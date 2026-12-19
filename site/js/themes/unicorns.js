/** Unicorns: rainbows, sparkles and magic. */
import { defineTheme, svg, tile, pick, eyes, mouth, blush, hands, scatter, STAR } from './kit.js';
import { tone, arp, bell, warble } from '../sound.js';

const RAINBOW = ['#ff8fa3', '#ffc46b', '#fff07a', '#9be59b', '#8fd3ff', '#c9a6ff'];
const miniBow = RAINBOW.map((c, i) => `<path d="M${-20 + i * 3} 0 a${20 - i * 3} ${20 - i * 3} 0 0 1 ${40 - i * 6} 0" stroke="${c}" stroke-width="3" fill="none"/>`).join('');
const CLOUD = '<path d="M0 10 h40 a10 10 0 0 0 -6 -18 a13 13 0 0 0 -24 2 a9 9 0 0 0 -10 16z" fill="#fff"/>';
const gliss = (at = 0, up = true, vol = 0.08) => arp(up ? [1047, 1175, 1319, 1568, 1760, 2093, 2349, 2637] : [2637, 2349, 2093, 1760, 1568, 1319, 1175, 1047], { type: 'triangle', step: 0.04, dur: 0.45, vol, at });
const whinny = (at = 0) => { warble(880, 0.7, at, 0.07, 16, 0.12); tone(1100, 600, 0.7, 'sine', 0.04, at); };

export default defineTheme({
  id: 'unicorns', name: 'Unicorns', blurb: 'Rainbows and sparkles', group: 'Fantasy',
  hear: 'Sparkly harp runs, twinkling bells and a happy whinny',
  mascotColor: '#c9a6ff',
  palette: {
    light: { bg: '#fde2ff', card: '#ffffff', ink: '#4a2366', soft: '#6e4a88', line: '#f7eaff', field: '#ffffff', btn: '#8a4bd6', btnInk: '#ffffff', btnSh: '#5c2a9e', sun: '#ffe066', sunSh: '#c9a92e', accent: '#f15bb5' },
    dark: { bg: '#241336', card: '#33204a', ink: '#fff5ff', soft: '#d6bfe9', line: '#4a3166', field: '#241336', btn: '#ffe066', btnInk: '#241336', btnSh: '#b89c2e', sun: '#ffe066', sunSh: '#b89c2e', accent: '#ff8fd0' },
  },
  avatar: (c, mood = 'wide') => svg(`<path d="M12 34 q-8 -20 12 -26 q-2 6 3 8 q4 -9 13 -8 q-2 6 4 8 q9 -1 10 8 q-14 -3 -21 5 q-12 -3 -21 5z" fill="${c}"/>
    <path d="M18 24 l-3 -12 10 8z M46 24 l3 -12 -10 8z" fill="#fff" stroke="#efd3f2" stroke-width="1.2"/>
    <ellipse cx="32" cy="39" rx="21" ry="19" fill="#fff" stroke="#efd3f2" stroke-width="1.4"/>
    <path d="M28 21 L32 1 L36 21z" fill="#ffd66b"/><path d="M29 16 l6 -2 M30 11 l4 -1.5 M31 6 l2 -.8" stroke="#ff8fd0" stroke-width="1.6"/>
    <path d="M21 22 q8 -7 19 -1 q-6 2 -8 7 q-4 -6 -11 -6z" fill="${c}"/>
    <ellipse cx="32" cy="50" rx="11" ry="7" fill="#ffe3f4"/><circle cx="28.5" cy="49" r="1.1" fill="#b77aa8"/><circle cx="35.5" cy="49" r="1.1" fill="#b77aa8"/>
    ${eyes(mood, -1)}${mood === 'wide' ? '<path d="M17 31 l-2 -2 M19 30 l-1 -3 M47 31 l2 -2 M45 30 l1 -3" stroke="#2a1530" stroke-width="1.3" stroke-linecap="round"/>' : ''}${mouth(mood, 52)}${blush(44, 14, 50)}`),
  mascotHands: () => hands('#ffffff', '<path d="M18 18 h24 M62 18 h24" stroke="#efd3f2" stroke-width="3"/>'),
  finish: (on) => svg(`<path d="${STAR}" fill="${on ? '#ff8fd0' : '#f3e4ff'}" stroke="#8a4bd6" stroke-width="1.2" stroke-linejoin="round"/>`, 'finish', '0 0 24 24'),
  pattern: () => tile(`<g opacity=".55">${scatter(miniBow, [[60, 60], [200, 170, 0.8]])}</g><g opacity=".7">${scatter(CLOUD, [[150, 40, 0.8], [20, 180, 0.7]])}</g><g fill="#ffd66b" opacity=".7">${scatter(`<path d="${STAR}"/>`, [[110, 120, 0.5], [230, 70, 0.4], [80, 230, 0.4]])}</g>`),
  decor: () => {
    const bow = (cls, vb) => svg(RAINBOW.map((c, i) => `<path d="M${8 + i * 9} 100 A${92 - i * 9} ${92 - i * 9} 0 0 1 ${192 - i * 9} 100" stroke="${c}" stroke-width="9.5" fill="none"/>`).join('') + `<g transform="translate(-6 82)">${CLOUD}</g><g transform="translate(160 82)">${CLOUD}</g>`, cls, vb);
    return bow('deco big', '0 0 200 104') + bow('deco small wide', '0 0 200 104');
  },
  flyer() {
    if (Math.random() < 0.3) return { glide: true, svg: svg(`<path d="M2 40 q30 -10 44 -20" stroke="#ff8fd0" stroke-width="4" stroke-linecap="round" opacity=".6"/><path transform="translate(38 6) scale(1.1)" d="${STAR}" fill="#ffe066" stroke="#c9a92e"/>`) };
    return { glide: false, svg: this.avatar(pick(['#c9a6ff', '#ff8fd0', '#8fd3ff', '#9be59b', '#ffc46b']), pick(['happy', 'wide'])) };
  },
  particles: { palette: RAINBOW.concat('#ffffff'), shapes: ['heart', 'star', 'spark'] },
  words: { leader: 'Most magical', kicker: 'Magical winner', steady: 'Sparkling along', ready: 'Ready for magic', more: 'More sparkles!', deal: 'Sprinkle the magic', again: 'More magic, same friends' },
  sfx: {
    tap: () => tone(1760, 2637, 0.09, 'triangle', 0.16),
    untap: () => tone(1568, 1047, 0.09, 'triangle', 0.12),
    chime: () => gliss(0),
    bust: () => { gliss(0, false, 0.07); warble(392, 0.7, 0.35, 0.08, 4, 0.03); },
    flip7: () => { [2093, 2637, 3136, 2637, 3136, 4186].forEach((f, i) => bell(f, i * 0.08, 0.05, 1)); gliss(0.5); },
    win: () => {
      gliss(0); gliss(0.4, false);
      [1319, 1568, 2093, 1568, 1760, 2093, 2637].forEach((f, i) => bell(f, 0.9 + i * 0.24, 0.07, 1.2));
      whinny(2.7); gliss(3.5);
    },
    hello: () => { gliss(0, true, 0.07); },
  },
});

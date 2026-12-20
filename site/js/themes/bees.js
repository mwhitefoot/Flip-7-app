/** Bees: honeycomb, flowers and buzzing. */
import { defineTheme, randomAvatar, svg, tile, face, hands, scatter, shade } from './kit.js';
import { tone, kalimba, flute, woodblock, arp } from '../sound.js';

const HEX = '<path d="M0 -14 L12 -7 L12 7 L0 14 L-12 7 L-12 -7Z"/>';
const FLOWER = '<g fill="#fff"><circle cx="0" cy="-8" r="6"/><circle cx="8" cy="0" r="6"/><circle cx="0" cy="8" r="6"/><circle cx="-8" cy="0" r="6"/></g><circle r="5" fill="#ffc21a"/>';
/** A soft bee buzz. */
const buzzz = (at = 0, f = 200, dur = 0.25, vol = 0.09) => { tone(f, f * 1.08, dur, 'sawtooth', vol, at); tone(f * 2.01, f * 2.1, dur, 'triangle', vol * 0.6, at); };

export default defineTheme({
  id: 'bees', name: 'Bees', blurb: 'Honeycomb and flowers', group: 'Animals',
  hear: 'Busy buzzing, honey-drip plinks and a meadow flute',
  mascotColor: '#ffc21a',
  palette: {
    light: { bg: '#ffe9a6', card: '#fffcf0', ink: '#2e2108', soft: '#66501c', line: '#fdf0c6', field: '#ffffff', btn: '#2e2108', btnInk: '#ffd84d', btnSh: '#000000', sun: '#ffc21a', sunSh: '#b8860b', accent: '#c4561a' },
    dark: { bg: '#1e1806', card: '#2e250c', ink: '#fff8de', soft: '#e3cf92', line: '#4a3c14', field: '#1e1806', btn: '#ffc21a', btnInk: '#1e1806', btnSh: '#a87a00', sun: '#ffd84d', sunSh: '#b8860b', accent: '#ff9a3c' },
  },
  avatar: (c, mood = 'wide') => svg(`<ellipse cx="13" cy="16" rx="11" ry="8" fill="#e8f6ff" opacity=".9" transform="rotate(-30 13 16)" stroke="#9cc7e6" stroke-width="1"/><ellipse cx="51" cy="16" rx="11" ry="8" fill="#e8f6ff" opacity=".9" transform="rotate(30 51 16)" stroke="#9cc7e6" stroke-width="1"/>
    <path d="M25 17 q-4 -9 -9 -11 M39 17 q4 -9 9 -11" stroke="#2a1530" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="16" cy="6" r="3" fill="#2a1530"/><circle cx="48" cy="6" r="3" fill="#2a1530"/>
    <ellipse cx="32" cy="38" rx="24" ry="21" fill="${c}"/>
    <path d="M12 27 q20 -9 40 0" stroke="${shade(c, -0.75)}" stroke-width="5" fill="none" stroke-linecap="round" opacity=".85"/>
    <path d="M10 55 q22 10 44 0" stroke="${shade(c, -0.75)}" stroke-width="4" fill="none" stroke-linecap="round" opacity=".85"/>
    ${face(mood, { dy: 1, mouthY: 46, blushY: 44 })}`),
  mascotHands: () => hands('#2e2108'),
  finish: (on) => svg(`<g transform="translate(12 12) scale(.75)" fill="${on ? '#ffc21a' : '#f3e6b5'}" stroke="#2e2108" stroke-width="1.6">${HEX}</g>`, 'finish', '0 0 24 24'),
  trophy: svg('<path d="M14 6 h32 q8 0 8 10 v10 q0 12 -24 12 q-24 0 -24 -12 v-10 q0 -10 8 -10z" fill="#ffc21a" stroke="#2e2108" stroke-width="2.5"/><path d="M10 18 h40 M10 28 h40" stroke="#2e2108" stroke-width="2.5"/><path d="M24 6 q6 -6 12 0" stroke="#2e2108" stroke-width="2.5" fill="none"/>', 'trophy', '0 0 60 40'),
  pattern: () => tile(`<g fill="none" stroke="#c48a00" stroke-width="2.5" opacity=".28">${scatter(HEX, [[30, 30], [54, 44], [30, 58], [210, 190], [234, 204], [210, 218]])}</g><g opacity=".75">${scatter(FLOWER, [[150, 60, 0.9], [70, 170, 1.1], [220, 110, 0.8]])}</g><path d="M110 120 q20 -20 40 0 t40 0" stroke="#2e2108" stroke-width="1.5" stroke-dasharray="3 5" fill="none" opacity=".3"/>`),
  decor: () => svg('<path d="M120 20 v14" stroke="#6b4a12" stroke-width="5"/><ellipse cx="120" cy="52" rx="34" ry="20" fill="#ffc21a"/><ellipse cx="120" cy="84" rx="44" ry="22" fill="#f5b000"/><ellipse cx="120" cy="118" rx="52" ry="24" fill="#ffc21a"/><ellipse cx="120" cy="152" rx="44" ry="22" fill="#f5b000"/><path d="M106 172 a14 14 0 0 1 28 0z" fill="#2e2108"/><path d="M0 186 q60 -12 120 0 t120 0 v14 h-240z" fill="#8bc34a"/>', 'deco big ground', '0 0 240 200'),
  flyer() {
    if (Math.random() < 0.3) return { glide: false, svg: svg(`<g transform="translate(32 32) scale(2.4)">${FLOWER.replace('#fff', ['#ff9fc0', '#fff', '#c3a6ff'][Math.floor(Math.random() * 3)])}</g>`) };
    return { ...randomAvatar(this, ['#ffc21a', '#ffd84d', '#f5b000', '#ffb12b']), glide: true };
  },
  particles: { palette: ['#ffc21a', '#ffffff', '#ff9fc0', '#8bc34a', '#2e2108'], shapes: ['hex', 'circle', 'heart'] },
  words: { leader: 'Queen bee', kicker: 'Bee-st player', steady: 'Busy buzzing', ready: 'Buzz in', more: 'Buzz again!', deal: "Let's bee-gin", again: 'New game, same hive' },
  sfx: {
    tap: () => buzzz(0, 230, 0.1, 0.18),
    untap: () => buzzz(0, 170, 0.08, 0.08),
    chime: () => kalimba([784, 988, 1175], 0, 0.12),
    bust: () => { buzzz(0, 260, 0.6, 0.1); tone(520, 180, 0.6, 'sine', 0.1, 0.05); },
    flip7: () => { buzzz(0, 200, 0.5, 0.1); buzzz(0.15, 300, 0.4, 0.08); arp([1175, 1319, 1568, 1976], { type: 'sine', step: 0.08, at: 0.5, vol: 0.12 }); },
    win: () => {
      flute([784, 880, 988, 1175, 988, 880, 784, 988, 1175, 1319, 1568], 0.1, 0.24);
      for (let i = 0; i < 6; i++) buzzz(0.2 + i * 0.6, 180 + Math.random() * 80, 0.5, 0.07);
      for (let i = 0; i < 8; i++) woodblock(1600 + Math.random() * 600, 0.4 + Math.random() * 3, 0.06);
    },
    hello: () => buzzz(0, 220, 0.4, 0.11),
  },
});

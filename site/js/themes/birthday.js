/** Birthday: cupcakes, balloons and party poppers. */
import { defineTheme, randomAvatar, svg, tile, eyes, mouth, blush, hands, scatter, shade, pick } from './kit.js';
import { tone, noise, arp, kalimba, bell } from '../sound.js';

const BALLOON = (c) => `<ellipse cy="-6" rx="10" ry="12" fill="${c}"/><path d="M-2 6 h4 l-2 3z" fill="${c}"/><path d="M0 9 q4 8 -2 16" stroke="#9a8a9a" stroke-width="1.2" fill="none"/><ellipse cx="-4" cy="-11" rx="2.5" ry="4" fill="#fff" opacity=".5"/>`;
const GIFT = '<rect x="-11" y="-6" width="22" height="16" rx="2" fill="#4da6ff"/><rect x="-13" y="-10" width="26" height="6" rx="2" fill="#7cc6ff"/><path d="M0 -10 V10" stroke="#ff5d8f" stroke-width="4"/><path d="M0 -10 q-8 -8 -8 -2 q2 3 8 2 q8 1 8 -2 q0 -6 -8 2z" fill="#ff5d8f"/>';
const popper = (at = 0, vol = 0.16) => { noise(0.08, 3000, 1200, vol, at, 1.5); for (let i = 0; i < 5; i++) noise(0.02, 5000, 4000, vol * 0.4, at + 0.08 + i * 0.05, 3); };
const blower = (at = 0, vol = 0.08) => { tone(330, 660, 0.4, 'sawtooth', vol, at); tone(332, 664, 0.4, 'square', vol * 0.4, at); };

export default defineTheme({
  id: 'birthday', name: 'Birthday', blurb: 'Cupcakes and balloons', group: 'Fun',
  hear: 'Party poppers, party blowers and a music box',
  mascotColor: '#ff8fc7',
  palette: {
    light: { bg: '#fde3f0', card: '#fffbfd', ink: '#2c1530', soft: '#664a6a', line: '#fdeef5', field: '#ffffff', btn: '#6a2fc2', btnInk: '#ffffff', btnSh: '#431b80', sun: '#ffd84d', sunSh: '#b8901c', accent: '#d6337e' },
    dark: { bg: '#1e1430', card: '#2d2045', ink: '#fdf6ff', soft: '#d2c1e6', line: '#433263', field: '#1e1430', btn: '#ffd84d', btnInk: '#1e1430', btnSh: '#b8901c', sun: '#ffd84d', sunSh: '#b8901c', accent: '#ff8fc7' },
  },
  avatar: (c, mood = 'wide') => svg(`<path d="M32 3 q4 4 0 8 q-4 -4 0 -8z" fill="#ffb12b"/><rect x="30" y="10" width="4" height="10" rx="1" fill="#7cc6ff"/>
    <path d="M10 32 L15 61 H49 L54 32Z" fill="#fff4d6"/><path d="M14 32 L18 61 M50 32 L46 61" stroke="${shade(c, -0.1)}" stroke-width="5" opacity=".6"/><path d="M10 58 h44" stroke="${shade(c, -0.1)}" stroke-width="3" opacity=".5"/>
    <path d="M6 32 q-2 -12 10 -12 q4 -6 10 -2 q6 -6 12 0 q6 -4 10 2 q12 0 10 12 q-2 5 -8 3 q-6 4 -12 0 q-6 4 -12 0 q-6 4 -12 0 q-6 2 -8 -3z" fill="${c}"/>
    <g fill="#fff">${scatter('<rect width="4" height="1.6" rx=".8"/>', [[18, 25, 1, 30], [40, 24, 1, -20], [28, 22, 1, 60], [46, 30, 1, 10], [12, 29, 1, -40]])}</g>
    <g transform="translate(0 8)">${eyes(mood, 0)}</g>${mouth(mood, 54)}${blush(52, 18, 46)}`),
  mascotHands: () => hands('#ff8fc7'),
  finish: (on) => svg(`<g transform="translate(12 11) scale(.7)">${BALLOON(on ? '#ff5d8f' : '#ead9e6')}</g>`, 'finish', '0 0 24 24'),
  trophy: svg('<rect x="10" y="22" width="40" height="16" rx="3" fill="#ff8fc7" stroke="#2c1530" stroke-width="2"/><rect x="16" y="10" width="28" height="12" rx="3" fill="#fff4d6" stroke="#2c1530" stroke-width="2"/><path d="M10 30 q5 4 10 0 q5 4 10 0 q5 4 10 0 q5 4 10 0" stroke="#fff" stroke-width="2" fill="none"/><path d="M22 10 v-6 M30 10 v-6 M38 10 v-6" stroke="#7cc6ff" stroke-width="2.4"/><g fill="#ffb12b"><circle cx="22" cy="3" r="2"/><circle cx="30" cy="3" r="2"/><circle cx="38" cy="3" r="2"/></g>', 'trophy', '0 0 60 40'),
  pattern: () => tile(`${scatter(BALLOON('#ff8fc7'), [[40, 50]])}${scatter(BALLOON('#7cc6ff'), [[200, 150]])}${scatter(BALLOON('#ffd84d'), [[230, 40, 0.8]])}${scatter(GIFT, [[140, 60, 1, -8], [60, 200, 1.1, 10]])}<g opacity=".7">${['#ff5d8f', '#4da6ff', '#3fd48a', '#ffb12b', '#b67bff'].map((c, i) => `<rect x="${[110, 20, 170, 240, 130][i]}" y="${[140, 120, 230, 100, 210][i]}" width="8" height="4" rx="2" fill="${c}" transform="rotate(${i * 37} ${[110, 20, 170, 240, 130][i]} ${[140, 120, 230, 100, 210][i]})"/>`).join('')}</g>`),
  decor: () => svg(`<rect x="50" y="110" width="140" height="80" rx="8" fill="#ff8fc7"/><rect x="70" y="70" width="100" height="44" rx="6" fill="#fff4d6"/><path d="M50 130 q12 10 23 0 q12 10 23 0 q12 10 23 0 q12 10 24 0 q11 10 23 0 q12 10 24 0" stroke="#fff" stroke-width="6" fill="none"/><path d="M70 84 q10 8 20 0 q10 8 20 0 q10 8 20 0 q10 8 20 0 q10 8 20 0" stroke="#ff8fc7" stroke-width="5" fill="none"/>${[90, 110, 130, 150].map((x, i) => `<rect x="${x - 3}" y="44" width="6" height="26" rx="2" fill="${['#7cc6ff', '#3fd48a', '#ffd84d', '#b67bff'][i]}"/><path d="M${x} 32 q5 6 0 12 q-5 -6 0 -12z" fill="#ffb12b"/>`).join('')}<g transform="translate(24 60) scale(1.6)">${BALLOON('#7cc6ff')}</g><g transform="translate(216 50) scale(1.8)">${BALLOON('#ffd84d')}</g>`, 'deco big', '0 0 240 200'),
  flyer() {
    if (Math.random() < 0.4) return { glide: true, svg: svg(`<g transform="translate(32 26) scale(1.8)">${BALLOON(pick(['#ff5d8f', '#7cc6ff', '#ffd84d', '#3fd48a', '#b67bff']))}</g>`) };
    return randomAvatar(this, ['#ff8fc7', '#7cc6ff', '#ffd84d', '#a8f06b', '#c3a6ff']);
  },
  particles: { palette: ['#ff5d8f', '#4da6ff', '#3fd48a', '#ffd84d', '#b67bff', '#ff9f43'], shapes: ['rect', 'rect', 'circle', 'star'] },
  words: { leader: 'Birthday star', kicker: 'Party champion', steady: 'Party on', ready: "Let's party", more: 'Party again!', deal: 'Let the party start', again: 'New game, same guests' },
  sfx: {
    tap: () => { noise(0.06, 3000, 1500, 0.3, 0, 1.5); tone(900, 500, 0.06, 'sine', 0.12); },
    untap: () => tone(700, 400, 0.08, 'sine', 0.1),
    chime: () => kalimba([1047, 1319, 1568], 0, 0.1),
    bust: () => tone(900, 150, 0.8, 'sawtooth', 0.06),
    flip7: () => { popper(0); popper(0.2); blower(0.4); arp([1047, 1319, 1568, 2093], { type: 'sine', step: 0.08, at: 0.8, vol: 0.12 }); },
    win: () => {
      popper(0); popper(0.15); blower(0.3); blower(0.9);
      kalimba([784, 784, 880, 784, 1047, 988, 784, 784, 880, 784, 1175, 1047], 0.6, 0.26);
      for (let i = 0; i < 6; i++) popper(1.8 + i * 0.4 + Math.random() * 0.1, 0.12);
      bell(2093, 3.8, 0.08, 1.2);
    },
    hello: () => blower(0, 0.09),
  },
});

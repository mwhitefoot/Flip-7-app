/** Sweets: wrapped candies, lollipops and a sugar-rush music box. */
import { defineTheme, randomAvatar, svg, tile, face, hands, scatter, shade, pick } from './kit.js';
import { tone, bell, kalimba, bubble } from '../sound.js';

const LOLLY = (c) => `<path d="M0 6 V30" stroke="#fff" stroke-width="3"/><circle r="11" fill="${c}"/><path d="M0 0 m-7 0 a7 7 0 1 1 7 7 a4 4 0 1 1 -4 -4" stroke="#fff" stroke-width="2.4" fill="none"/>`;
const WRAP = (c) => `<path d="M-12 0 l-8 -7 v14z M12 0 l8 -7 v14z" fill="${c}"/><ellipse rx="13" ry="9" fill="${c}"/><path d="M-6 -8 l-4 16 M2 -9 l-4 18 M10 -6 l-3 12" stroke="#fff" stroke-width="2.4" opacity=".7"/>`;
const sparkle = (at = 0, vol = 0.07) => [2637, 3136, 3520].forEach((f, i) => bell(f, at + i * 0.04, vol, 0.4));

export default defineTheme({
  id: 'sweets', name: 'Sweets', blurb: 'Lollipops and candy', group: 'Fun',
  hear: 'Wrapper pops, sugar sparkles and a music box',
  mascotColor: '#ff7fb8',
  palette: {
    light: { bg: '#d9f5ec', card: '#fffdfd', ink: '#2c1424', soft: '#674a5c', line: '#fdeff5', field: '#ffffff', btn: '#d6307a', btnInk: '#ffffff', btnSh: '#8c1a4c', sun: '#ffe066', sunSh: '#c4a21a', accent: '#c2368a' },
    dark: { bg: '#24142a', card: '#341f3c', ink: '#fff4fb', soft: '#e3c3da', line: '#4c2f56', field: '#24142a', btn: '#7af0c8', btnInk: '#24142a', btnSh: '#3fb08a', sun: '#ffe066', sunSh: '#c4a21a', accent: '#ff9fd0' },
  },
  avatar: (c, mood = 'wide') => svg(`<path d="M12 34 L2 22 q-2 12 0 24z M52 34 L62 22 q2 12 0 24z" fill="${shade(c, -0.15)}"/>
    <path d="M12 34 l-6 -4 v8z M52 34 l6 -4 v8z" fill="${shade(c, 0.3)}"/>
    <ellipse cx="32" cy="35" rx="22" ry="19" fill="${c}"/>
    <path d="M16 22 l-4 26 M28 17 l-6 36 M42 17 l-6 36 M52 26 l-4 20" stroke="#fff" stroke-width="3.4" opacity=".55" stroke-linecap="round"/>
    <ellipse cx="22" cy="24" rx="6" ry="3" fill="#fff" opacity=".6" transform="rotate(-20 22 24)"/>
    ${face(mood, { dy: -1, mouthY: 44, blushY: 42 })}`),
  mascotHands: () => hands('#ff7fb8'),
  finish: (on) => svg(`<g transform="translate(12 10) scale(.6)">${LOLLY(on ? '#ff7fb8' : '#ead9e2')}</g>`, 'finish', '0 0 24 24'),
  trophy: svg(`<g transform="translate(30 16) scale(1.3)">${LOLLY('#ff7fb8')}</g>`, 'trophy', '0 0 60 40'),
  pattern: () => tile(`${scatter(LOLLY('#ff7fb8'), [[40, 40]])}${scatter(LOLLY('#7af0c8'), [[200, 140, 0.9]])}${scatter(WRAP('#ffb347'), [[160, 50, 1, -20]])}${scatter(WRAP('#b67bff'), [[70, 190, 1, 15]])}<g opacity=".8">${['#ff5d8f', '#4da6ff', '#3fd48a', '#ffd84d', '#b67bff', '#ff9f43'].map((c, i) => `<rect x="${[120, 30, 230, 150, 220, 100][i]}" y="${[120, 130, 60, 230, 230, 240][i]}" width="9" height="3.4" rx="1.7" fill="${c}" transform="rotate(${i * 50} ${[120, 30, 230, 150, 220, 100][i]} ${[120, 130, 60, 230, 230, 240][i]})"/>`).join('')}</g>`),
  decor: () => svg(`<g transform="translate(60 70) scale(3.6)">${LOLLY('#ff7fb8')}</g><g transform="translate(180 90) scale(2.8)">${LOLLY('#7af0c8')}</g><g transform="translate(120 170) scale(2.2)">${WRAP('#ffb347')}</g>`, 'deco big', '0 0 240 200'),
  flyer() {
    if (Math.random() < 0.4) return { glide: false, svg: svg(`<g transform="translate(32 32) scale(1.5)">${WRAP(pick(['#ff7fb8', '#7af0c8', '#ffb347', '#b67bff', '#4da6ff']))}</g>`) };
    return randomAvatar(this, ['#ff7fb8', '#7af0c8', '#ffb347', '#b67bff', '#6fb7ff', '#ffe066']);
  },
  particles: { palette: ['#ff7fb8', '#7af0c8', '#ffe066', '#b67bff', '#6fb7ff', '#ffffff'], shapes: ['rect', 'circle', 'heart', 'star'] },
  words: { leader: 'Sweetest player', kicker: 'Sugar champion', steady: 'Sweet and steady', ready: 'Sweet!', more: 'More sweets!', deal: 'Unwrap the fun', again: 'New game, same sweet tooths' },
  sfx: {
    tap: () => bubble(0, 500, 0.13),
    untap: () => bubble(0, 330, 0.1),
    chime: () => sparkle(0, 0.08),
    bust: () => { tone(800, 200, 0.4, 'triangle', 0.14); bubble(0.35, 160, 0.12); },
    flip7: () => { kalimba([1568, 1760, 2093, 2637], 0, 0.08); sparkle(0.4, 0.08); },
    win: () => {
      kalimba([1319, 1175, 1047, 1175, 1319, 1319, 1319, 1175, 1175, 1319, 1568, 1568, 1760, 2093], 0.1, 0.22);
      for (let i = 0; i < 6; i++) sparkle(0.4 + i * 0.6, 0.06);
      for (let i = 0; i < 6; i++) bubble(0.3 + Math.random() * 3.4, 400 + Math.random() * 300, 0.09);
    },
    hello: () => { bubble(0, 500, 0.13); bubble(0.1, 700, 0.12); },
  },
});

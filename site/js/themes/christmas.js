/** Christmas: snowmen, sleigh bells and presents. */
import { defineTheme, svg, tile, pick, eyes, blush, hands, scatter, STAR } from './kit.js';
import { tone, bell, jingle, thump, arp } from '../sound.js';

const SNOW = '<path d="M0 -8V8M-7 -4L7 4M-7 4L7 -4" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>';
const TREE = '<path d="M0 -12 L8 2 h-4 l6 8 h-20 l6 -8 h-4z" fill="#2e8b57"/>';
const present = (c, r) => svg(`<rect x="10" y="24" width="44" height="34" rx="4" fill="${c}"/><rect x="7" y="18" width="50" height="10" rx="3" fill="${c}"/><rect x="29" y="18" width="6" height="40" fill="${r}"/><path d="M32 18 q-14 -14 -16 -4 q2 6 16 4 q14 2 16 -4 q-2 -10 -16 4z" fill="${r}"/>`);
// Jingle Bells (James Lord Pierpont, 1857, public domain): first phrase.
const E5 = 659, G5 = 784, C5 = 523, D5 = 587;
const JINGLE = [[E5, 1], [E5, 1], [E5, 2], [E5, 1], [E5, 1], [E5, 2], [E5, 1], [G5, 1], [C5, 1.5], [D5, 0.5], [E5, 4]];

export default defineTheme({
  id: 'christmas', name: 'Christmas', blurb: 'Snowmen and sleigh bells', group: 'Seasons',
  hear: 'Sleigh bells, jingles and Jingle Bells on chimes',
  mascotColor: '#d6303a',
  palette: {
    light: { bg: '#d7ece0', card: '#ffffff', ink: '#12382a', soft: '#3f6b57', line: '#e3f1e8', field: '#ffffff', btn: '#b8232b', btnInk: '#ffffff', btnSh: '#6f1216', sun: '#f4c430', sunSh: '#a88412', accent: '#c62a2a' },
    dark: { bg: '#0f2a20', card: '#173a2d', ink: '#f3fff8', soft: '#a9d4bd', line: '#255342', field: '#0f2a20', btn: '#f4c430', btnInk: '#2a1a00', btnSh: '#a88412', sun: '#f4c430', sunSh: '#a88412', accent: '#ff7a7a' },
  },
  avatar: (c, mood = 'wide') => svg(`<circle cx="32" cy="40" r="21" fill="#fdfdff"/><path d="M14 47 q18 13 36 0 q-2 9 -18 11 q-16 -2 -18 -11z" fill="#dde8f5"/>
    <path d="M12 27 Q14 5 36 5 Q51 7 53 27Z" fill="${c}"/><path d="M38 6 q10 -2 13 6" stroke="${c}" stroke-width="5" stroke-linecap="round" fill="none"/>
    <circle cx="51" cy="12" r="5" fill="#fff"/><rect x="9" y="22" width="46" height="9" rx="4.5" fill="#fff"/>
    ${eyes(mood, 2)}<path d="M30 43 l13 2.6 -13 2.6z" fill="#ff8a2a"/>
    ${mood === 'sad' ? [26, 29, 32, 35, 38].map((x, i) => `<circle cx="${x}" cy="${54 - [0, 1.6, 2.2, 1.6, 0][i]}" r="1.3" fill="#2a1530"/>`).join('') : [26, 29, 32, 35, 38].map((x, i) => `<circle cx="${x}" cy="${51 + [0, 1.6, 2.2, 1.6, 0][i]}" r="1.3" fill="#2a1530"/>`).join('')}${blush(47)}`),
  mascotHands: () => hands('#d6303a', '<path d="M20 8 v12 M84 8 v12" stroke="#fff" stroke-width="4" stroke-linecap="round"/>'),
  finish: (on) => svg(`<path d="M12 1 L19 13 h-4 l6 8 h-18 l6 -8 h-4z" fill="${on ? '#2e8b57' : '#9cc9b0'}"/><path transform="translate(8.5 -2) scale(.3)" d="${STAR}" fill="#f4c430"/>`, 'finish', '0 0 24 24'),
  pattern: () => tile(`<g opacity=".55">${scatter(SNOW, [[30, 30], [200, 60, 1.2], [120, 150, 0.8], [230, 210], [60, 220, 1.1]])}</g><g opacity=".3">${scatter(TREE, [[150, 40], [40, 120, 1.2], [200, 140, 0.8]])}</g><g fill="#f4c430" opacity=".6">${scatter(`<path d="${STAR}"/>`, [[90, 80, 0.5], [175, 200, 0.4]])}</g>`),
  decor: () => svg(`<rect x="0" y="176" width="240" height="24" rx="12" fill="#fff"/>
    <path d="M120 14 L170 80 h-20 l32 44 h-24 l38 50 H54 l38 -50 h-24 l32 -44 h-20z" fill="#1f7a4c"/>
    <path d="M86 92 q34 14 68 -4 M74 136 q46 18 92 -6" stroke="#f4c430" stroke-width="3" fill="none"/>
    <rect x="110" y="174" width="20" height="16" fill="#7a4a2a"/>
    <g>${[[104, 64, '#d6303a'], [138, 96, '#4da6ff'], [96, 118, '#f4c430'], [150, 140, '#d6303a'], [84, 156, '#4da6ff'], [128, 160, '#f4c430']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="6" fill="${c}"/>`).join('')}</g>
    <path transform="translate(108 -4) scale(1)" d="${STAR}" fill="#ffd84d" stroke="#a88412"/>
    <g transform="translate(20 140)"><rect width="40" height="36" rx="4" fill="#d6303a"/><rect x="17" width="6" height="36" fill="#f4c430"/></g>
    <g transform="translate(184 148)"><rect width="36" height="28" rx="4" fill="#4da6ff"/><rect x="15" width="6" height="28" fill="#fff"/></g>`, 'deco big ground', '0 0 240 200'),
  flyer() {
    if (Math.random() < 0.5) return { glide: false, svg: present(pick(['#d6303a', '#2e8b57', '#4da6ff', '#9b6cf0']), pick(['#f4c430', '#ffffff'])) };
    return { glide: false, svg: this.avatar(pick(['#d6303a', '#2e8b57', '#4d8cf5', '#9b6cf0']), pick(['happy', 'wide'])) };
  },
  particles: { palette: ['#ffffff', '#d6303a', '#2e8b57', '#f4c430', '#bfe3ff'], shapes: ['snow', 'star', 'circle'] },
  trophy: svg(`<path d="M8 36 h44 l-4 -22 h-36z" fill="#d6303a"/><path d="M30 14 v22" stroke="#f4c430" stroke-width="5"/><path d="M30 14 q-14 -14 -16 -4 q2 6 16 4 q14 2 16 -4 q-2 -10 -16 4z" fill="#f4c430"/>`, 'trophy', '0 0 60 40'),
  words: { leader: 'Top of the tree', kicker: 'Merry winner', steady: 'Snug and warm', ready: 'Ready for presents', more: 'More jingles!', deal: "Ho ho, let's go", again: 'Another round of cheer' },
  sfx: {
    tap: () => { tone(1319, 1319, 0.14, 'triangle', 0.09); jingle(0, 1, 0.05); },
    untap: () => tone(880, 660, 0.1, 'triangle', 0.08),
    chime: () => { bell(659); bell(659, 0.22); bell(659, 0.44, 0.12, 1.2); jingle(0.1, 3, 0.06); },
    bust: () => { tone(392, 196, 0.5, 'triangle', 0.16); thump(0.1, 110, 0.22); },
    flip7: () => { jingle(0, 6, 0.1); arp([784, 1047, 1319, 1568], { step: 0.08, vol: 0.12 }); },
    win: () => {
      JINGLE.reduce((t, [f, beats]) => { bell(f, t, 0.13, 0.9); return t + beats * 0.2; }, 0.1);
      for (let i = 0; i < 18; i++) jingle(0.1 + i * 0.2, 2, 0.06);
      arp([1047, 1319, 1568, 2093], { step: 0.1, at: 3.4, dur: 0.8, vol: 0.1 });
    },
    hello: () => { jingle(0, 4, 0.08); bell(1319, 0.1, 0.08); },
  },
});

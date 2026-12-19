/** Castles: knights, banners and fanfare. */
import { defineTheme, svg, tile, pick, eyes, hands, blush, STAR } from './kit.js';
import { tone, brass, bell, noise } from '../sound.js';
const smile = (y = 45) => `<path d="M28 ${y} q4 4 8 0" stroke="#2a1530" stroke-width="2" fill="none" stroke-linecap="round"/>`;
const frown = (y = 47) => `<path d="M28 ${y} q4 -3.5 8 0" stroke="#2a1530" stroke-width="2" fill="none" stroke-linecap="round"/>`;

export default defineTheme({
  id: 'castles', name: 'Castles', blurb: 'Knights and fanfare', group: 'Fantasy', hear: 'Lute plucks, bells, trumpet fanfares and a sad trombone',
  font: { display: 'Cinzel', weight: 900, wide: true },
  palette: {
    light: { bg: '#e9d9b4', card: '#fff8e8', ink: '#3b1f14', soft: '#6e5039', line: '#efe0bf', field: '#fffdf6', btn: '#8e1b25', btnInk: '#fff3d6', btnSh: '#560f16', sun: '#e3b23c', sunSh: '#9c7a1c', accent: '#c2263a' },
    dark: { bg: '#24120f', card: '#3a1f1b', ink: '#f7ead0', soft: '#cdb293', line: '#5a3430', field: '#2a1512', btn: '#e3b23c', btnInk: '#24120f', btnSh: '#9c7a1c', sun: '#e3b23c', sunSh: '#9c7a1c', accent: '#ff7b8a' },
  },
  mascotColor: '#4d6fd8',
  avatar: (c, mood = 'wide') => svg(`<path d="M34 8 q14 -6 20 4 q-10 -2 -18 4z" fill="#d9363e"/>
    <path d="M9 42 Q9 12 32 10 Q55 12 55 42 L55 54 Q32 62 9 54Z" fill="${c}"/>
    <path d="M32 10 V24" stroke="#fff" stroke-width="3" opacity=".35"/>
    <rect x="15" y="24" width="34" height="27" rx="11" fill="#ffe3c4"/>
    <path d="M15 31 h34" stroke="${c}" stroke-width="4"/>
    <circle cx="12" cy="46" r="2" fill="#fff" opacity=".5"/><circle cx="52" cy="46" r="2" fill="#fff" opacity=".5"/>
    ${eyes(mood, 4)}${mood === 'sad' ? frown(50) : smile(47)}${blush(46)}`),
  mascotHands: () => svg('<rect x="16" y="4" width="28" height="20" rx="8" fill="#b9c2d0"/><rect x="60" y="4" width="28" height="20" rx="8" fill="#b9c2d0"/><path d="M22 8v12M30 8v12M38 8v12M66 8v12M74 8v12M82 8v12" stroke="#8a93a3" stroke-width="2"/>', 'paws', '0 0 104 30'),
  finish: (done) => svg(`<path d="M5 2 v21" stroke="#5b3a29" stroke-width="2.2" stroke-linecap="round"/><path d="M6 3 h14 l-4 4.5 4 4.5 h-14z" fill="${done ? '#d4a017' : '#c94a4a'}"/>`, 'finish', '0 0 24 24'),
  trophy: svg('<path d="M4 34 L7 8 L18 20 L30 2 L42 20 L53 8 L56 34Z" fill="#e3b23c" stroke="#5a2a14" stroke-width="2.5" stroke-linejoin="round"/><circle cx="30" cy="26" r="4" fill="#c2263a"/><circle cx="15" cy="28" r="2.6" fill="#2f6fd6"/><circle cx="45" cy="28" r="2.6" fill="#2f6fd6"/><path d="M4 34 h52" stroke="#5a2a14" stroke-width="3"/>', 'trophy', '0 0 60 40'),
  pattern: () => tile(`<g fill="#8b5a2b" opacity=".13"><path transform="translate(14 150)" d="M0 60 V20 h8 v-8 h6 v8 h8 v-8 h6 v8 h8 V60 h10 V0 h6 v8 h6 V0 h6 v8 h6 V0 h6 V60 h10 V20 h8 v-8 h6 v8 h8 v-8 h6 v8 h8 V60z"/></g><g opacity=".35"><path d="M190 30 v40" stroke="#8b5a2b" stroke-width="2"/><path d="M191 31 h24 l-6 7 6 7 h-24z" fill="#b3262e"/><path d="M60 30 v30" stroke="#8b5a2b" stroke-width="2"/><path d="M61 31 h18 l-5 5 5 5 h-18z" fill="#2f5fb8"/></g><g fill="#d4a017" opacity=".5"><path transform="translate(120 70) scale(.6)" d="${STAR}"/><path transform="translate(225 140) scale(.45)" d="${STAR}"/><path d="M160 230 l5 -8 5 8 -5 8z"/><path d="M30 100 l4 -6 4 6 -4 6z"/></g>`),
  decor: () => svg('<path d="M10 200 V110 h16 v-14 h12 v14 h16 v-14 h12 v14 h16 V200z M166 200 V110 h16 v-14 h12 v14 h16 v-14 h12 v14 h16 V200z" fill="#7a4a2a"/><path d="M70 200 V60 h14 v-14 h12 v14 h14 v-14 h12 v14 h14 V200z" fill="#8f5a33"/><path d="M112 200 v-40 a14 14 0 0 1 28 0 v40z" fill="#3b1f14"/><path d="M104 46 V8" stroke="#5a2a14" stroke-width="3"/><path d="M105 9 h34 l-9 10 9 10 h-34z" fill="#c2263a"/><path d="M40 96 V70" stroke="#5a2a14" stroke-width="2.5"/><path d="M41 71 h20 l-6 6 6 6 h-20z" fill="#2f6fd6"/><path d="M196 96 V70" stroke="#5a2a14" stroke-width="2.5"/><path d="M197 71 h20 l-6 6 6 6 h-20z" fill="#e3b23c"/>', 'deco big ground', '0 0 240 200'),
  flyer() {
    if (Math.random() < 0.5) return { glide: false, svg: svg('<path d="M6 46 L10 16 L22 30 L32 10 L42 30 L54 16 L58 46Z" fill="#e3b23c" stroke="#5a2a14" stroke-width="3" stroke-linejoin="round"/><circle cx="32" cy="38" r="4.5" fill="#c2263a"/><circle cx="18" cy="40" r="3" fill="#2f6fd6"/><circle cx="46" cy="40" r="3" fill="#2f6fd6"/>') };
    return { glide: false, svg: this.avatar(pick(['#4d6fd8', '#c2263a', '#2e8b57', '#7b4fc9', '#d48a1c']), pick(['happy', 'wide'])) };
  },
  particles: { palette: ['#e3b23c', '#c2263a', '#2f6fd6', '#fff6d8', '#2e8b57'], shapes: ['diamond', 'star', 'rect'] },
  words: { leader: 'Ruler of the realm', kicker: 'All hail', steady: 'Holding the keep', ready: 'Ready for battle', more: 'More fanfare!', deal: 'Begin the quest', again: 'A new quest begins' },
  sfx: {
    tap: () => tone(pick([392, 440, 523, 587, 659]), 300, 0.16, 'triangle', 0.15),
    untap: () => tone(330, 200, 0.14, 'triangle', 0.1),
    chime: () => { bell(784); bell(1047, 0.18); bell(1319, 0.36, 0.09); },
    bust: () => { brass(311, 0.35, 0, 0.16); brass(294, 0.35, 0.38, 0.16); brass(277, 0.35, 0.76, 0.16); brass(262, 0.9, 1.14, 0.16); },
    flip7: () => { brass(523, 0.12); brass(523, 0.12, 0.14); brass(523, 0.12, 0.28); brass(784, 0.6, 0.42); bell(1568, 0.5, 0.08); },
    win: () => {
      [[392, 0.16], [392, 0.16], [392, 0.16], [523, 0.5], [392, 0.2], [523, 0.2], [659, 0.9]]
        .reduce((t, [f, d]) => { brass(f, d, t, 0.2); brass(f / 2, d, t, 0.08); return t + d + 0.04; }, 0);
      for (let i = 0; i < 9; i++) bell(pick([784, 1047, 1175, 1319, 1568]), 1.8 + i * 0.32, 0.08);
      noise(3, 900, 1400, 0.09, 1.6, 0.6); // crowd cheer
    },
    hello: () => { brass(523, 0.14); brass(784, 0.4, 0.16); },
  },
});

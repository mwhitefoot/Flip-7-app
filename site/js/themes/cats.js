/** Cats: pink skies, purrs and meows. */
import { defineTheme, svg, tile, pick, face, eyes, hands, blush, STAR, scatter } from './kit.js';
import { tone, arp, meow } from '../sound.js';

const HEAD = 'M9 27 Q8 12 12 5 Q20 8 26 15 Q32 13.5 38 15 Q44 8 52 5 Q56 12 55 27 Q59 34 57 42 Q53 57 32 57 Q11 57 7 42 Q5 34 9 27Z';

export default defineTheme({
  id: 'cats', name: 'Cats', blurb: 'Purrs and meows', group: 'Animals',
  hear: 'Soft pops, chimes and a chorus of meows',
  mascotColor: '#ff8a3d',
  palette: {
    light: { bg: '#ffb5ca', card: '#fffaf6', ink: '#3a1f3d', soft: '#74506f', line: '#f4e0e9', field: '#ffffff', btn: '#4a2350', btnInk: '#ffffff', btnSh: '#2a0f30', sun: '#ffc93c', sunSh: '#c99a00', accent: '#ff5d8f' },
    dark: { bg: '#2b1832', card: '#3b2443', ink: '#fcf0f6', soft: '#cdb2c8', line: '#523660', field: '#2b1832', btn: '#ffd84d', btnInk: '#3a1f3d', btnSh: '#c99a00', sun: '#ffc93c', sunSh: '#c99a00', accent: '#ff7fa8' },
  },
  avatar: (c, mood = 'wide') => svg(`<path d="${HEAD}" fill="${c}"/>
    <path d="M13.5 10 Q16 17 15 22 L22 16.5Z M50.5 10 Q48 17 49 22 L42 16.5Z" fill="#ffd0dc" opacity=".8"/>
    <ellipse cx="32" cy="47" rx="11" ry="7.5" fill="#fff" opacity=".35"/>${eyes(mood)}
    <path d="M29.6 42.6 q2.4 -1.6 4.8 0 l-2.4 2.6z" fill="#ff6f9a"/>
    ${mood === 'sad' ? '<path d="M28 48 q4 -3.5 8 0" stroke="#2a1530" stroke-width="2" fill="none" stroke-linecap="round"/>' : '<path d="M32 45 q-1.6 3.4 -5 2.2 M32 45 q1.6 3.4 5 2.2" stroke="#2a1530" stroke-width="1.7" fill="none" stroke-linecap="round"/>'}${blush()}`),
  mascotHands: () => hands('#ff8a3d', '<path d="M23 14v6M30 14v6M37 14v6M67 14v6M74 14v6M81 14v6" stroke="#c4531f" stroke-width="2" stroke-linecap="round"/>'),
  pattern: () => tile(`<g fill="#fff" opacity=".3"><path transform="translate(18 24) rotate(-12 32 32)" d="${HEAD}"/><path transform="translate(150 140) rotate(10 32 32) scale(.85)" d="${HEAD}"/></g><g fill="#ffe27a" opacity=".75">${scatter(`<path d="${STAR}"/>`, [[170, 30, 0.9], [40, 170, 0.6], [225, 225, 0.45], [110, 95, 0.4]])}</g><g fill="#fff" opacity=".5"><circle cx="130" cy="40" r="2"/><circle cx="235" cy="110" r="2.5"/><circle cx="95" cy="230" r="2"/></g>`),
  decor: () => {
    const bow = (cls) => svg(['#ff5a5a', '#ff9f3d', '#ffd84d', '#4fd17a', '#4da6ff', '#9b6cf0'].map((c, i) => `<path d="M${8 + i * 9} 100 A${92 - i * 9} ${92 - i * 9} 0 0 1 ${192 - i * 9} 100" stroke="${c}" stroke-width="9.5" fill="none"/>`).join('')
      + '<g fill="#fff"><circle cx="16" cy="98" r="10"/><circle cx="30" cy="100" r="9"/><circle cx="184" cy="98" r="10"/><circle cx="170" cy="100" r="9"/></g>', `deco ${cls}`, '0 0 200 104');
    return bow('big') + bow('small wide');
  },
  flyer() { return { svg: this.avatar(pick(['#ff8a3d', '#4d8cf5', '#9b6cf0', '#ef4a8a', '#e8a400', '#20b487']), pick(['happy', 'wide'])), glide: false }; },
  particles: { palette: ['#ffc93c', '#ff5d8f', '#ff7a3d', '#4da6ff', '#9b6cf0', '#4fd17a'], shapes: ['heart', 'star', 'rect'] },
  words: { leader: 'Top cat', kicker: 'The top cat is', steady: 'Steady paws', ready: 'Ready to flip', more: 'More meows!', again: 'Fresh game, same crew' },
  sfx: {
    tap: () => tone(620, 980, 0.07, 'sine', 0.12),
    untap: () => tone(700, 420, 0.07, 'sine', 0.08),
    chime: () => arp([523, 659, 784, 1047], { step: 0.08, dur: 0.35 }),
    bust: () => { tone(400, 140, 0.5, 'triangle', 0.18); meow(0.15, 420, true); },
    flip7: () => { arp([784, 988, 1175, 1568], { step: 0.07, vol: 0.15 }); meow(0.35, 820); },
    win: () => { arp([523, 659, 784, 1047, 1319], { step: 0.1, dur: 0.5, vol: 0.16 }); for (let i = 0; i < 16; i++) meow(0.3 + i * 0.22 + Math.random() * 0.15, 500 + Math.random() * 600); },
    hello: () => meow(0, 760),
  },
});

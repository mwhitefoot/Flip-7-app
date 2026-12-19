/** Halloween: friendly pumpkins, bats and ghostly "ooo"s. */
import { defineTheme, svg, tile, pick, eyes, blush, hands, scatter, STAR } from './kit.js';
import { tone, brass, noise, warble, squeak, thump } from '../sound.js';

const BAT = '<path d="M0 0 q-6 -6 -14 -2 q4 2 4 6 q4 -3 6 0 q2 -4 4 -4 q2 0 4 4 q2 -3 6 0 q0 -4 4 -6 q-8 -4 -14 2z"/>';
const bat = () => svg(`<g transform="translate(32 30) scale(2.1)"><path d="M0 0 q-6 -6 -14 -2 q4 2 4 6 q4 -3 6 0 q2 -4 4 -4 q2 0 4 4 q2 -3 6 0 q0 -4 4 -6 q-8 -4 -14 2z" fill="#3a2352"/><circle cx="-1.6" cy="-.6" r=".9" fill="#ffd84d"/><circle cx="1.6" cy="-.6" r=".9" fill="#ffd84d"/></g>`);
const ghost = () => svg('<path d="M14 58 V30 a18 18 0 0 1 36 0 V58 l-6 -5 -6 5 -6 -5 -6 5 -6 -5z" fill="#f6f2ff"/><ellipse cx="25" cy="32" rx="3.5" ry="4.5" fill="#2a1530"/><ellipse cx="39" cy="32" rx="3.5" ry="4.5" fill="#2a1530"/><ellipse cx="32" cy="42" rx="3" ry="3.6" fill="#2a1530"/>');
/** A ghostly "ooo": a vibrato sine that slides down. */
const ooo = (at = 0, f = 440, dur = 1) => { warble(f, dur, at, 0.1, 5, 0.05); tone(f * 1.01, f * 0.7, dur, 'sine', 0.06, at); };

export default defineTheme({
  id: 'halloween', name: 'Halloween', blurb: 'Pumpkins, bats and ghosts', group: 'Seasons',
  hear: 'Ghostly ooos, creaky doors, bat squeaks and a spooky organ',
  font: { display: 'Fredoka', weight: 700, heading: 'Creepster', headingWeight: 400 },
  mascotColor: '#ff7a1a',
  palette: {
    dark: { bg: '#1a1024', card: '#2a1838', ink: '#fff3e6', soft: '#d6bde3', line: '#41285a', field: '#140b1c', btn: '#ff7a1a', btnInk: '#1a1024', btnSh: '#a84a00', sun: '#b6f03b', sunSh: '#6e9a12', accent: '#ff7a1a' },
  },
  avatar: (c, mood = 'wide') => svg(`<path d="M32 15 q1 -8 7 -10" stroke="#5b3a1a" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M36 9 q8 -4 12 2 q-7 3 -12 -2z" fill="#5fb85a"/>
    <ellipse cx="19" cy="39" rx="14" ry="19" fill="${c}"/><ellipse cx="45" cy="39" rx="14" ry="19" fill="${c}"/><ellipse cx="32" cy="38" rx="15" ry="21" fill="${c}"/>
    <path d="M25 19 q-6 20 0 38 M39 19 q6 20 0 38" stroke="#000" stroke-opacity=".18" stroke-width="2" fill="none"/>
    ${eyes(mood, 0)}${mood === 'sad' ? '<path d="M25 50 q7 -5 14 0" stroke="#2a1530" stroke-width="2.4" fill="none" stroke-linecap="round"/>' : '<path d="M22 45 q10 9 20 0 l-3 1.4 -2 -2 -3 2 -3 -2 -3 2 -2 -2z" fill="#2a1530"/>'}${blush(44, 13, 51)}`),
  mascotHands: () => hands('#5a2d82'),
  finish: (on) => svg(`<path d="M12 2 a10 10 0 1 0 8 15 a8 8 0 1 1 -8 -15z" fill="${on ? '#ffd84d' : '#6b5a80'}"/>`, 'finish', '0 0 24 24'),
  trophy: svg('<path d="M6 36 L30 2 L54 36z" fill="#3a2352" stroke="#b6f03b" stroke-width="2.5" stroke-linejoin="round"/><path d="M2 36 h56" stroke="#3a2352" stroke-width="6" stroke-linecap="round"/><path d="M22 28 h16" stroke="#b6f03b" stroke-width="4"/>', 'trophy', '0 0 60 40'),
  pattern: () => tile(`<g fill="#9a6cc8" opacity=".35">${scatter(BAT, [[50, 40, 1.4], [200, 90, 1], [110, 190, 1.2], [230, 230, 0.8]])}</g><g fill="#ffd84d" opacity=".25"><path d="M170 20 a14 14 0 1 0 11 21 a11 11 0 1 1 -11 -21z"/>${scatter(`<path d="${STAR}"/>`, [[30, 150, 0.4], [150, 120, 0.35], [80, 100, 0.3]])}</g>`),
  decor: () => svg('<circle cx="160" cy="70" r="56" fill="#ffe9a8"/><circle cx="140" cy="56" r="8" fill="#f2d68a"/><circle cx="176" cy="92" r="11" fill="#f2d68a"/><path d="M0 200 V150 l20 -10 v-20 l14 -16 14 16 v20 h20 v-30 l18 -20 18 20 v30 h16 v-14 l12 -12 12 12 v34 l30 -6 l40 10 V200z" fill="#140b1c"/><rect x="40" y="134" width="6" height="8" fill="#ffd84d"/><rect x="92" y="118" width="6" height="8" fill="#ffd84d"/><rect x="134" y="160" width="6" height="8" fill="#ff7a1a"/>', 'deco big ground', '0 0 240 200'),
  flyer() {
    const r = Math.random();
    if (r < 0.4) return { glide: true, svg: bat() };
    if (r < 0.7) return { glide: true, svg: ghost() };
    return { glide: false, svg: this.avatar(pick(['#ff7a1a', '#9b6cf0', '#5fb85a', '#ef4a8a']), pick(['happy', 'wide'])) };
  },
  particles: { palette: ['#ff7a1a', '#9b6cf0', '#b6f03b', '#f6f2ff', '#ffd84d'], shapes: ['bat', 'star', 'circle'] },
  words: { leader: 'Spookiest', kicker: 'Boo! The winner is', steady: 'Lurking', ready: 'Ready to haunt', more: 'More boos!', deal: 'Summon the game', again: 'Back from the grave' },
  sfx: {
    tap: () => tone(880, 830, 0.12, 'sine', 0.1),
    untap: () => tone(587, 520, 0.12, 'sine', 0.08),
    chime: () => [220, 262, 330, 440].forEach((f, i) => brass(f, 0.5, i * 0.1, 0.09)),
    bust: () => { noise(0.9, 250, 900, 0.12, 0, 9); ooo(0.4, 330, 1.1); },
    flip7: () => { warble(523, 0.4, 0, 0.1, 9, 0.06); warble(784, 0.4, 0.3, 0.1, 9, 0.06); for (let i = 0; i < 5; i++) squeak(0.7 + i * 0.07, 2600, 0.06); },
    win: () => {
      [[220, 262, 330], [175, 220, 262], [196, 247, 294], [220, 277, 330]].forEach((ch, i) => ch.forEach((f) => { brass(f, 0.85, i * 0.85, 0.07); brass(f / 2, 0.85, i * 0.85, 0.05); }));
      ooo(0.4, 523, 1.2); ooo(1.8, 440, 1.2); ooo(3.2, 587, 1.4);
      for (let i = 0; i < 10; i++) squeak(0.6 + Math.random() * 3.2, 2400 + Math.random() * 800, 0.05);
      thump(3.4, 90, 0.3);
    },
    hello: () => ooo(0, 440, 0.9),
  },
});

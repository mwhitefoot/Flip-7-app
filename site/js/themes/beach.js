/** Beach: crabs, sandcastles and steel drums. */
import { defineTheme, randomAvatar, svg, tile, eyes, mouth, blush, hands, scatter, shade, pick } from './kit.js';
import { tone, noise, chirp } from '../sound.js';

const SHELL = '<path d="M0 8 L-10 -4 Q0 -14 10 -4Z" fill="#ffb3a0"/><path d="M0 8 L-5 -8 M0 8 V-10 M0 8 L5 -8" stroke="#e07a62" stroke-width="1.2"/>';
const STARFISH = '<path d="M0 -11 L3 -3 L11 -3 L5 2 L7 10 L0 5 L-7 10 L-5 2 L-11 -3 L-3 -3Z" fill="#ff9f43"/>';
/** A steel drum note: a bright fundamental plus a quick-fading octave. */
const pan = (f, at = 0, vol = 0.12) => { tone(f, f, 0.5, 'sine', vol, at); tone(f * 2.01, f * 2, 0.18, 'sine', vol * 0.5, at); tone(f * 3.02, f * 3, 0.08, 'triangle', vol * 0.25, at); };
const tune = (notes, at = 0, step = 0.18, vol = 0.12) => notes.forEach((f, i) => f && pan(f, at + i * step, vol));
const gull = (at = 0) => { tone(1500, 1000, 0.18, 'sawtooth', 0.04, at); tone(1600, 1100, 0.22, 'sine', 0.08, at + 0.22); };

export default defineTheme({
  id: 'beach', name: 'Beach', blurb: 'Crabs and sandcastles', group: 'Seasons',
  hear: 'Steel drums, waves and seagulls',
  mascotColor: '#ff6b4a',
  palette: {
    light: { bg: '#fdebc4', card: '#fffcf4', ink: '#21252e', soft: '#565348', line: '#fbf0d6', field: '#ffffff', btn: '#0f7a8c', btnInk: '#ffffff', btnSh: '#08505c', sun: '#ffd23f', sunSh: '#c49a0c', accent: '#e8523a' },
    dark: { bg: '#0c2232', card: '#133247', ink: '#f2fbff', soft: '#a9cbdc', line: '#1f4a66', field: '#0c2232', btn: '#ffd23f', btnInk: '#1a1406', btnSh: '#c49a0c', sun: '#ffd23f', sunSh: '#c49a0c', accent: '#ff8a6a' },
  },
  avatar: (c, mood = 'wide') => svg(`<path d="M10 40 q-9 -6 -7 -16 q4 -4 9 -1 l-3 4 q4 3 5 8z M54 40 q9 -6 7 -16 q-4 -4 -9 -1 l3 4 q-4 3 -5 8z" fill="${c}"/>
    <path d="M14 52 l-6 6 M18 55 l-4 7 M50 52 l6 6 M46 55 l4 7" stroke="${shade(c, -0.25)}" stroke-width="3" stroke-linecap="round"/>
    <path d="M24 26 V14 M40 26 V14" stroke="${c}" stroke-width="3.5"/>
    <ellipse cx="32" cy="42" rx="23" ry="16" fill="${c}"/>
    <path d="M14 36 q18 -8 36 0" stroke="${shade(c, 0.3)}" stroke-width="2.4" fill="none" opacity=".7"/>
    <circle cx="23" cy="13" r="8" fill="#fff"/><circle cx="41" cy="13" r="8" fill="#fff"/>
    ${eyes(mood, -23)}${mouth(mood, 46)}${blush(45, 17, 47)}`),
  mascotHands: () => hands('#ff6b4a'),
  finish: (on) => svg(`<g transform="translate(12 12) scale(.9)">${on ? STARFISH : STARFISH.replace('#ff9f43', '#efe1c3')}</g>`, 'finish', '0 0 24 24'),
  trophy: svg('<path d="M8 38 v-18 h8 v-6 h6 v6 h6 v-12 h6 v12 h6 v-6 h6 v6 h6 v18z" fill="#f2c879" stroke="#21252e" stroke-width="2"/><path d="M31 2 v-0 M31 2 l10 3 -10 3z" fill="#e8523a"/><rect x="26" y="28" width="8" height="10" rx="4" fill="#c89a4e"/>', 'trophy', '0 0 60 40'),
  pattern: () => tile(`${scatter(SHELL, [[40, 50, 1.2, -10], [190, 200, 1, 20]])}${scatter(STARFISH, [[200, 60, 1.1, 15], [70, 190, 1, -20]])}<g stroke="#0f7a8c" stroke-width="3" fill="none" opacity=".25" stroke-linecap="round"><path d="M100 120 q10 -8 20 0 t20 0 t20 0"/><path d="M0 250 q10 -8 20 0 t20 0"/></g><g fill="#c89a4e" opacity=".35">${scatter('<circle r="1.4"/>', [[130, 40], [150, 70], [20, 120], [240, 130], [120, 230]])}</g>`),
  decor: () => svg('<circle cx="190" cy="50" r="30" fill="#ffd23f"/><path d="M0 120 q30 -8 60 0 t60 0 t60 0 t60 0 v30 h-240z" fill="#29a9c4"/><path d="M0 150 q120 -20 240 0 v50 h-240z" fill="#f2c879"/><path d="M70 186 L90 90" stroke="#8a5a2e" stroke-width="4"/><path d="M40 100 Q90 50 140 100z" fill="#e8523a"/><path d="M60 100 Q90 60 90 100 M90 100 Q90 60 120 100" stroke="#fff" stroke-width="6" fill="none" opacity=".8"/>', 'deco big ground', '0 0 240 200'),
  flyer() {
    if (Math.random() < 0.35) return { glide: false, svg: svg('<circle cx="32" cy="32" r="24" fill="#fff"/><path d="M32 8 a24 24 0 0 1 22 14 L32 32z" fill="#e8523a"/><path d="M54 40 a24 24 0 0 1 -14 14 L32 32z" fill="#ffd23f"/><path d="M24 55 a24 24 0 0 1 -16 -14 L32 32z" fill="#29a9c4"/><circle cx="32" cy="32" r="4" fill="#fff"/>') };
    return randomAvatar(this, ['#ff6b4a', '#e8523a', '#ff9f43', '#d94a6f', '#f76c5e']);
  },
  particles: { palette: ['#ffd23f', '#29a9c4', '#ff9f43', '#ffffff', '#ff6b4a'], shapes: ['star', 'circle', 'ring'] },
  words: { leader: 'Top crab', kicker: 'Beach champion', steady: 'Soaking up the sun', ready: "Surf's up", more: 'Splash again!', deal: 'Hit the beach', again: 'New game, same beach' },
  sfx: {
    tap: () => pan(1175, 0, 0.11),
    untap: () => pan(880, 0, 0.09),
    chime: () => tune([880, 1109, 1319], 0, 0.1),
    bust: () => { noise(1.2, 1200, 300, 0.18, 0, 0.6); tone(440, 220, 0.5, 'sine', 0.1, 0.1); },
    flip7: () => { tune([1319, 1480, 1760, 2217], 0, 0.08); gull(0.5); chirp(0.8, 3, 0.05); },
    win: () => {
      tune([659, 0, 659, 740, 880, 0, 740, 659, 587, 659, 740, 880, 988, 880, 1109, 1319], 0.1, 0.2);
      noise(3, 900, 400, 0.08, 0, 0.5);
      gull(1.2); gull(2.6);
    },
    hello: () => { gull(0); pan(1319, 0.4, 0.1); },
  },
});

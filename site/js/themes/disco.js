/** Disco: mirror balls, dance floors and four-on-the-floor. Night only. */
import { defineTheme, randomAvatar, svg, tile, face, hands, scatter, shade, pick } from './kit.js';
import { tone, noise, thump } from '../sound.js';

const NOTE = '<ellipse cx="-3" cy="6" rx="5" ry="3.6" transform="rotate(-20 -3 6)"/><rect x="1" y="-12" width="2.4" height="18"/><path d="M3 -12 q8 2 6 10 q0 -6 -6 -6z"/>';
const SPARK = '<path d="M0 -10 L2 -2 L10 0 L2 2 L0 10 L-2 2 L-10 0 L-2 -2Z"/>';
const kick = (at = 0, vol = 0.3) => thump(at, 120, vol);
const hat = (at = 0, vol = 0.07) => noise(0.05, 9000, 7000, vol, at, 2);
/** A short synth-string chord stab. */
const stab = (chord, at = 0, vol = 0.05, dur = 0.22) => chord.forEach((f) => { tone(f, f, dur, 'sawtooth', vol, at); tone(f * 1.006, f * 1.006, dur, 'sawtooth', vol * 0.7, at); });
const AM = [440, 523, 659], DM = [587, 698, 880], FM = [349, 440, 523], EM = [330, 415, 494];

export default defineTheme({
  id: 'disco', name: 'Disco', blurb: 'Mirror balls and grooves', group: 'Fun',
  hear: 'A four-on-the-floor beat, string stabs and a funky bass',
  mascotColor: '#c9d2e3',
  palette: { dark: { bg: '#190a2e', card: '#2a1450', ink: '#fbf4ff', soft: '#cdb6ee', line: '#43237a', field: '#190a2e', btn: '#ff3dc7', btnInk: '#190a2e', btnSh: '#a81f80', sun: '#ffd84d', sunSh: '#b8901c', accent: '#3de0ff' } },
  avatar: (c, mood = 'wide') => svg(`<path d="M32 0 v8" stroke="#9aa0b4" stroke-width="2"/>
    <circle cx="32" cy="36" r="27" fill="${c}"/>
    <g stroke="${shade(c, -0.25)}" stroke-width="1.4" fill="none" opacity=".8"><path d="M5 36 h54 M8 24 h48 M8 48 h48 M15 14 h34 M15 58 h34"/><path d="M32 9 v54 M20 11 q-6 25 0 50 M44 11 q6 25 0 50 M11 18 q-6 18 0 36 M53 18 q6 18 0 36"/></g>
    <g fill="#fff" opacity=".85"><rect x="40" y="15" width="6" height="6"/><rect x="47" y="25" width="5" height="5"/><rect x="14" y="42" width="5" height="5" opacity=".6"/></g>
    <path transform="translate(50 6) scale(.5)" d="M0 -10 L2 -2 L10 0 L2 2 L0 10 L-2 2 L-10 0 L-2 -2Z" fill="#fff"/>
    ${face(mood, { dy: 0, mouthY: 45, blushY: 43 })}`),
  mascotHands: () => hands('#ff3dc7'),
  finish: (on) => svg(`<path transform="translate(12 12) scale(.9)" d="M0 -10 L2 -2 L10 0 L2 2 L0 10 L-2 2 L-10 0 L-2 -2Z" fill="${on ? '#ffd84d' : '#43237a'}"/>`, 'finish', '0 0 24 24'),
  pattern: () => tile(`<g fill="#ff3dc7" opacity=".45">${scatter(NOTE, [[40, 50, 1.3, -10], [200, 170, 1.2, 10]])}</g><g fill="#3de0ff" opacity=".45">${scatter(NOTE, [[150, 60, 1], [60, 200, 1.1, -15]])}</g><g fill="#ffd84d" opacity=".8">${scatter(SPARK, [[110, 130, 0.9], [230, 50, 0.7], [20, 130, 0.6], [140, 240, 0.7]])}</g>`),
  decor: () => svg(`<path d="M120 0 L30 200 M120 0 L90 200 M120 0 L150 200 M120 0 L210 200" stroke="#fff" stroke-width="18" opacity=".06"/><path d="M120 0 v20" stroke="#9aa0b4" stroke-width="3"/><circle cx="120" cy="50" r="30" fill="#c9d2e3"/><g stroke="#8a94a8" stroke-width="1.5" fill="none"><path d="M90 50 h60 M94 36 h52 M94 64 h52 M120 20 v60 M106 22 q-8 28 0 56 M134 22 q8 28 0 56"/></g><g>${[0, 1, 2, 3, 4, 5].map((i) => [0, 1].map((j) => `<rect x="${i * 40}" y="${160 + j * 20}" width="40" height="20" fill="${['#ff3dc7', '#3de0ff', '#ffd84d', '#b67bff'][(i + j * 3) % 4]}" opacity=".85"/>`).join('')).join('')}</g>`, 'deco big', '0 0 240 200'),
  flyer() {
    if (Math.random() < 0.35) return { glide: false, svg: svg(`<g transform="translate(32 32) scale(2)" fill="${pick(['#ff3dc7', '#3de0ff', '#ffd84d'])}">${NOTE}</g>`) };
    return { ...randomAvatar(this, ['#c9d2e3', '#ffd84d', '#ff8fd8', '#8fe8ff', '#d6b8ff']), glide: true };
  },
  particles: { palette: ['#ff3dc7', '#3de0ff', '#ffd84d', '#b67bff', '#ffffff'], shapes: ['note', 'diamond', 'star', 'spark'] },
  words: { leader: 'Star of the floor', kicker: 'Disco champion', steady: 'Grooving along', ready: 'Ready to boogie', more: 'Dance again!', deal: 'Hit the dance floor', again: 'New set, same dancers' },
  sfx: {
    tap: () => { hat(0, 0.25); tone(160, 90, 0.07, 'sine', 0.16); },
    untap: () => tone(500, 300, 0.06, 'triangle', 0.12),
    chime: () => stab(AM, 0, 0.06),
    bust: () => { noise(0.4, 4000, 300, 0.14, 0, 1.5); tone(400, 60, 0.5, 'sawtooth', 0.08); },
    flip7: () => { for (let i = 0; i < 4; i++) { kick(i * 0.25); hat(i * 0.25 + 0.125); } stab(AM, 0, 0.05); stab(DM, 0.5, 0.05); stab([880, 1047, 1319], 1, 0.05, 0.4); },
    win: () => {
      const chords = [AM, AM, DM, DM, FM, FM, EM, EM];
      for (let i = 0; i < 16; i++) { const t = 0.1 + i * 0.25; kick(t, 0.26); hat(t + 0.125, 0.06); if (i % 2 === 0) stab(chords[(i / 2) % 8], t + 0.125, 0.04); }
      [110, 220, 110, 220, 147, 294, 147, 294, 87, 175, 87, 175, 82, 165, 82, 165].forEach((f, i) => tone(f, f, 0.2, 'triangle', 0.18, 0.1 + i * 0.25));
    },
    hello: () => { kick(0, 0.26); hat(0.12); stab(AM, 0.12, 0.05); },
  },
});

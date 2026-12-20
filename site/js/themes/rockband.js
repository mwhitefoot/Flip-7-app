/** Rock band: electric guitars, stage lights and power chords. Night only. */
import { defineTheme, randomAvatar, svg, tile, face, hands, scatter, shade, pick } from './kit.js';
import { tone, noise, thump } from '../sound.js';

const BOLT = '<path d="M3 -14 L-6 2 H0 L-3 14 L7 -3 H1Z"/>';
const PICK = '<path d="M-8 -8 q8 -4 16 0 q0 10 -8 18 q-8 -8 -8 -18z"/>';
/** A distorted power chord: root, fifth and octave on detuned saws. */
const power = (f, at = 0, dur = 0.5, vol = 0.05) => [f, f * 1.5, f * 2].forEach((g) => { tone(g, g, dur, 'sawtooth', vol, at); tone(g * 1.01, g * 1.01, dur, 'square', vol * 0.6, at); });
const snare = (at = 0, vol = 0.16) => { noise(0.15, 2500, 1500, vol, at, 1); tone(220, 160, 0.08, 'triangle', vol * 0.6, at); };
const crash = (at = 0, vol = 0.12) => noise(1.2, 8000, 4000, vol, at, 0.6);
const kick = (at = 0, vol = 0.3) => thump(at, 110, vol);

export default defineTheme({
  id: 'rockband', name: 'Rock band', blurb: 'Guitars and stage lights', group: 'Fun',
  hear: 'Power chords, drum fills and a cymbal crash',
  mascotColor: '#e3262f',
  font: { display: 'Fredoka', weight: 700, heading: 'Fredoka', headingWeight: 700 },
  palette: { dark: { bg: '#121212', card: '#1f1f24', ink: '#f6f6f6', soft: '#bdbdc6', line: '#36363f', field: '#121212', btn: '#ffd23f', btnInk: '#121212', btnSh: '#b8901c', sun: '#ffd23f', sunSh: '#b8901c', accent: '#ff4a5a' } },
  avatar: (c, mood = 'wide') => svg(`<rect x="29" y="4" width="6" height="20" rx="1" fill="#6b4a2a"/><path d="M27 0 h10 l-1 7 h-8z" fill="#2b2f36"/><g fill="#e0e0e0"><circle cx="25" cy="2" r="1.8"/><circle cx="25" cy="6" r="1.8"/><circle cx="39" cy="2" r="1.8"/><circle cx="39" cy="6" r="1.8"/></g><path d="M30 10 h4 M30 15 h4 M30 20 h4" stroke="#e0c080" stroke-width="1"/>
    <path d="M32 18 c-12 -4 -24 4 -20 16 c-8 6 -6 24 8 26 c6 1 8 -2 12 -2 c4 0 6 3 12 2 c14 -2 16 -20 8 -26 c4 -12 -8 -20 -20 -16z" fill="${c}"/>
    <path d="M14 28 q-4 -8 4 -12" stroke="${shade(c, 0.35)}" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".7"/>
    <rect x="23" y="50" width="18" height="5" rx="1.5" fill="#2b2f36"/><path d="M30.5 7 V50 M32 7 V50 M33.5 7 V50" stroke="#f2f2f2" stroke-width=".6" opacity=".55"/><circle cx="48" cy="48" r="2.4" fill="#e0e0e0"/><circle cx="52" cy="42" r="2" fill="#e0e0e0"/>
    ${face(mood, { dy: 2, mouthY: 46, blushY: 44 })}`),
  mascotHands: () => hands('#e3262f'),
  finish: (on) => svg(`<g transform="translate(12 12) scale(.8)" fill="${on ? '#ffd23f' : '#36363f'}">${BOLT}</g>`, 'finish', '0 0 24 24'),
  trophy: svg('<circle cx="30" cy="20" r="16" fill="#ffd23f" stroke="#121212" stroke-width="2.5"/><circle cx="30" cy="20" r="11" fill="none" stroke="#b8901c" stroke-width="1.5"/><circle cx="30" cy="20" r="4" fill="#121212"/>', 'trophy', '0 0 60 40'),
  pattern: () => tile(`<g fill="#ffd23f" opacity=".5">${scatter(BOLT, [[40, 50, 1.3, 10], [200, 170, 1.2, -10]])}</g><g fill="#ff4a5a" opacity=".45">${scatter(PICK, [[170, 50, 1.1, 20], [70, 200, 1, -20]])}</g><g fill="#bdbdc6" opacity=".25">${scatter('<ellipse cx="-3" cy="6" rx="5" ry="3.6" transform="rotate(-20 -3 6)"/><rect x="1" y="-12" width="2.4" height="18"/>', [[120, 130, 1.2], [230, 80], [20, 140]])}</g>`),
  decor: () => svg(`<path d="M40 0 L0 200 M120 0 L80 200 M200 0 L240 200" stroke="#ffd23f" stroke-width="40" opacity=".07"/><rect x="10" y="110" width="56" height="80" rx="4" fill="#2b2f36"/><rect x="174" y="110" width="56" height="80" rx="4" fill="#2b2f36"/><circle cx="38" cy="150" r="20" fill="#121212" stroke="#4a4f58" stroke-width="3"/><circle cx="202" cy="150" r="20" fill="#121212" stroke="#4a4f58" stroke-width="3"/><circle cx="38" cy="150" r="6" fill="#4a4f58"/><circle cx="202" cy="150" r="6" fill="#4a4f58"/><path d="M0 190 h240 v10 h-240z" fill="#3a2a1a"/><g fill="#ffd23f" transform="translate(120 100) scale(3)">${BOLT}</g>`, 'deco big', '0 0 240 200'),
  flyer() {
    if (Math.random() < 0.3) return { glide: false, svg: svg(`<g transform="translate(32 32) scale(2.2)" fill="${pick(['#ffd23f', '#ff4a5a', '#3de0ff'])}">${Math.random() < 0.5 ? BOLT : PICK}</g>`) };
    return { ...randomAvatar(this, ['#e3262f', '#2f6fd1', '#ffd23f', '#3fd48a', '#b67bff', '#f2f2f2']), glide: Math.random() < 0.5 };
  },
  particles: { palette: ['#ffd23f', '#ff4a5a', '#3de0ff', '#ffffff', '#b67bff'], shapes: ['star', 'spark', 'note'] },
  words: { leader: 'Rock star', kicker: 'Headliner', steady: 'Rocking steady', ready: 'Ready to rock', more: 'Encore!', deal: 'Turn it up', again: 'New gig, same band' },
  sfx: {
    tap: () => tone(98, 90, 0.08, 'sawtooth', 0.12),
    untap: () => tone(82, 75, 0.08, 'sawtooth', 0.1),
    chime: () => power(196, 0, 0.45, 0.05),
    bust: () => { tone(330, 40, 0.8, 'sawtooth', 0.08); crash(0.05, 0.08); },
    flip7: () => { for (let i = 0; i < 6; i++) snare(i * 0.09, 0.12 + i * 0.01); kick(0.55); crash(0.55); power(220, 0.55, 0.9, 0.05); },
    win: () => {
      const riff = [165, 165, 196, 220, 165, 165, 247, 220];
      riff.forEach((f, i) => { power(f, 0.1 + i * 0.3, 0.26, 0.045); kick(0.1 + i * 0.3, 0.26); if (i % 2) snare(0.1 + i * 0.3, 0.12); });
      for (let i = 0; i < 6; i++) snare(2.5 + i * 0.08, 0.12);
      kick(3.05); crash(3.05, 0.12); power(165, 3.05, 1.4, 0.05);
    },
    hello: () => { kick(0); power(196, 0, 0.5, 0.05); },
  },
});

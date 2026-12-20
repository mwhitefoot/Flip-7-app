/** Future: robots, neon and synths. */
import { defineTheme, randomAvatar, svg, tile, isSad } from './kit.js';
import { tone, arp, laser, noise, chirp } from '../sound.js';

const robotEyes = {
  happy: '<path d="M19 35 q4 -5 8 0 M37 35 q4 -5 8 0" stroke="#6ff6ff" stroke-width="3" fill="none" stroke-linecap="round"/>',
  sad: '<path d="M19 37 h8 M37 37 h8" stroke="#ff5c7a" stroke-width="3" stroke-linecap="round"/><path d="M20 32 l6 2 M44 32 l-6 2" stroke="#ff5c7a" stroke-width="2" stroke-linecap="round"/>',
  laugh: '<path d="M19 32 l7 3.5 -7 3.5 M45 32 l-7 3.5 7 3.5" stroke="#6ff6ff" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  angry: '<rect x="18" y="33" width="10" height="5" rx="1.5" fill="#ff5c7a"/><rect x="36" y="33" width="10" height="5" rx="1.5" fill="#ff5c7a"/><path d="M17 28 l10 4 M47 28 l-10 4" stroke="#ff5c7a" stroke-width="2.6" stroke-linecap="round"/>',
  wide: '<rect x="18" y="30" width="10" height="9" rx="3" fill="#6ff6ff"/><rect x="36" y="30" width="10" height="9" rx="3" fill="#6ff6ff"/><rect x="20" y="31.5" width="3" height="3" rx="1" fill="#fff"/><rect x="38" y="31.5" width="3" height="3" rx="1" fill="#fff"/>',
};
export default defineTheme({
  id: 'future', name: 'Future', blurb: 'Robots and synths', group: 'Machines', hear: 'Digital blips, glitches, synth runs and robot chirps',
  font: { display: 'Orbitron', weight: 800, wide: true, glow: true },
  palette: { dark: { bg: '#0b0f17', card: '#131a26', ink: '#e6faff', soft: '#8fb0c4', line: '#22314a', field: '#0b111b', btn: '#19e3ff', btnInk: '#041018', btnSh: '#0a7d92', sun: '#b6ff3b', sunSh: '#6a9a1a', accent: '#ff3df2' } },
  mascotColor: '#19c3e6',
  avatar: (c, mood = 'wide') => svg(`<path d="M32 13 V5" stroke="${c}" stroke-width="3" stroke-linecap="round"/><circle cx="32" cy="5" r="3.6" fill="#ff3df2"/>
    <rect x="7" y="13" width="50" height="44" rx="14" fill="${c}"/>
    <rect x="3" y="28" width="5" height="14" rx="2.5" fill="${c}"/><rect x="56" y="28" width="5" height="14" rx="2.5" fill="${c}"/>
    <rect x="13" y="22" width="38" height="24" rx="9" fill="#0b1220"/>
    ${robotEyes[mood] || robotEyes.wide}
    <path d="${mood === 'laugh' ? 'M26 40 q6 7 12 0z' : isSad(mood) ? 'M27 43 q5 -3 10 0' : 'M27 41 q5 4 10 0'}" stroke="${isSad(mood) ? '#ff5c7a' : '#6ff6ff'}" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M22 51 h20" stroke="#0b1220" stroke-width="2" opacity=".5" stroke-dasharray="3 2"/>
    <rect x="11" y="16" width="14" height="3" rx="1.5" fill="#fff" opacity=".3"/>`),
  mascotHands: () => svg('<rect x="18" y="4" width="24" height="18" rx="6" fill="#8a9bb0"/><rect x="62" y="4" width="24" height="18" rx="6" fill="#8a9bb0"/><circle cx="30" cy="13" r="3" fill="#ff3df2"/><circle cx="74" cy="13" r="3" fill="#ff3df2"/>', 'paws', '0 0 104 30'),
  finish: (done) => svg(`<path d="M12 1 l9.5 5.5 v11 L12 23 2.5 17.5 v-11z" fill="${done ? '#ff3df2' : '#1f2b3d'}" stroke="#19e3ff" stroke-width="1.6"/><path d="M13 5 l-5 8 h4 l-1 6 5 -8 h-4z" fill="#b6ff3b"/>`, 'finish', '0 0 24 24'),
  trophy: svg('<path d="M30 2 l24 13 v14 L30 40 6 29 V15z" fill="#0b1220" stroke="#19e3ff" stroke-width="2.5"/><path d="M32 8 l-10 14 h8 l-2 12 10 -14 h-8z" fill="#b6ff3b"/>', 'trophy', '0 0 60 42'),
  pattern: () => tile('<g fill="none" stroke="#19e3ff" stroke-width="1.3" opacity=".22"><path d="M10 40 h50 l20 20 h40"/><path d="M150 10 v40 l20 20 h70"/><path d="M30 250 v-60 l25 -25 h40"/><path d="M180 250 v-40 h50"/><path transform="translate(200 120)" d="M14 0 l12 7 v14 l-12 7 -12 -7 V7z"/><path transform="translate(70 100) scale(.7)" d="M14 0 l12 7 v14 l-12 7 -12 -7 V7z"/></g><g fill="#19e3ff" opacity=".4"><circle cx="120" cy="60" r="2.5"/><circle cx="240" cy="70" r="2.5"/><circle cx="95" cy="165" r="2.5"/><circle cx="230" cy="210" r="2.5"/></g><g fill="#ff3df2" opacity=".35"><circle cx="60" cy="40" r="2"/><circle cx="170" cy="70" r="2"/><circle cx="55" cy="165" r="2"/></g>'),
  decor: () => svg(`<defs><linearGradient id="sun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd84d"/><stop offset="1" stop-color="#ff3df2"/></linearGradient></defs><circle cx="120" cy="90" r="62" fill="url(#sun)"/>${[70, 86, 100, 112, 122, 130].map((y, i) => `<rect x="50" y="${y}" width="140" height="${2 + i}" fill="#0b0f17"/>`).join('')}<rect x="0" y="130" width="240" height="70" fill="#0b0f17"/>${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M0 ${132 + i * i * 2.4} H240" stroke="#19e3ff" stroke-width="1.4" opacity="${0.9 - i * 0.1}"/>`).join('')}${[-200, -120, -60, -20, 20, 60, 120, 200].map((x) => `<path d="M120 132 L${120 + x * 1.6} 200" stroke="#19e3ff" stroke-width="1.4" opacity=".8"/>`).join('')}`, 'deco big ground', '0 0 240 200'),
  flyer() {
    if (Math.random() < 0.5) return { glide: true, svg: svg('<ellipse cx="32" cy="36" rx="28" ry="9" fill="#1f2b3d" stroke="#19e3ff" stroke-width="2"/><path d="M18 34 q14 -22 28 0z" fill="#6ff6ff" opacity=".85"/><circle cx="16" cy="38" r="2.5" fill="#ff3df2"/><circle cx="32" cy="40" r="2.5" fill="#b6ff3b"/><circle cx="48" cy="38" r="2.5" fill="#ff3df2"/><path d="M14 46 l-6 12 M50 46 l6 12" stroke="#6ff6ff" stroke-width="2" opacity=".5"/>') };
    return randomAvatar(this, ['#19c3e6', '#ff3df2', '#b6ff3b', '#8a7bff', '#ff9b3d']);
  },
  particles: { palette: ['#19e3ff', '#ff3df2', '#b6ff3b', '#fff', '#8a7bff'], shapes: ['hex', 'rect', 'ring'] },
  words: { leader: 'Top unit', kicker: 'Champion online', steady: 'Systems nominal', ready: 'Booting up', more: 'Replay sequence', deal: 'Initialise game', again: 'System reset complete' },
  sfx: {
    tap: () => tone(1320, 1320, 0.05, 'square', 0.22),
    untap: () => tone(700, 700, 0.05, 'square', 0.11),
    chime: () => arp([523, 784, 1047, 1568, 2093], { type: 'square', step: 0.045, dur: 0.12, vol: 0.1 }),
    bust: () => { for (let i = 0; i < 6; i++) tone(200 + Math.random() * 800, 60, 0.06, 'square', 0.07, i * 0.05); noise(0.35, 3000, 300, 0.1, 0.3, 3); tone(400, 40, 0.5, 'sawtooth', 0.08, 0.35); },
    flip7: () => { tone(200, 2400, 0.45, 'sawtooth', 0.08); arp([1047, 1568, 2093], { type: 'square', step: 0.06, at: 0.45, dur: 0.15, vol: 0.06 }); },
    win: () => {
      const seq = [440, 523, 659, 880, 659, 523, 587, 698, 880, 1175, 880, 698, 659, 784, 1047, 1319];
      seq.forEach((f, i) => { tone(f, f, 0.16, 'sawtooth', 0.1, i * 0.12); tone(f / 2, f / 2, 0.16, 'square', 0.06, i * 0.12); });
      chirp(2.1, 5); chirp(2.8, 4);
      for (let i = 0; i < 6; i++) laser(2.2 + i * 0.25, 2600, 400, 0.05);
      arp([1047, 1319, 1568, 2093], { type: 'square', step: 0.07, at: 3.6, dur: 0.5, vol: 0.06 });
    },
    hello: () => chirp(0, 4),
  },
});

/** Planes: skies, cabin chimes and fly-pasts. */
import { defineTheme, svg, tile, pick, eyes, mouth, blush, scatter } from './kit.js';
import { tone, arp, noise, engine } from '../sound.js';

const CLOUD = '<path d="M0 10 h40 a10 10 0 0 0 -6 -18 a13 13 0 0 0 -24 2 a9 9 0 0 0 -10 16z" fill="#fff"/>';
const sidePlane = (c) => svg(`<path d="M-6 34 h20" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/><path d="M8 30 q0 -6 8 -6 h30 q12 0 14 8 q-2 6 -14 6 h-30 q-8 0 -8 -8z" fill="${c}"/><path d="M12 26 l-4 -12 h8 l8 12z" fill="${c}"/><path d="M28 32 l-6 14 h8 l12 -14z" fill="${c}" opacity=".85"/><path d="M48 26 q8 0 10 6 h-10z" fill="#d9f2ff"/><g fill="#fff">${[22, 28, 34, 40].map((x) => `<circle cx="${x}" cy="29" r="1.6"/>`).join('')}</g>`, 'av', '-8 0 72 64');
/** Two-tone cabin chime. */
const dingdong = (at = 0, vol = 0.1) => { tone(1047, 1047, 0.7, 'sine', vol, at); tone(784, 784, 0.9, 'sine', vol, at + 0.35); };
const flyby = (at = 0, dur = 1.6) => { noise(dur, 200, 2400, 0.26, at, 0.7); noise(dur, 2400, 300, 0.16, at + dur * 0.5, 0.7); tone(320, 180, dur, 'sawtooth', 0.03, at + dur * 0.4); };

export default defineTheme({
  id: 'planes', name: 'Planes', blurb: 'Clouds and fly-pasts', group: 'Machines',
  hear: 'Cabin chimes, propellers and a jet fly-past',
  mascotColor: '#1f6fd1',
  palette: {
    light: { bg: '#bfe3ff', card: '#ffffff', ink: '#0f2a44', soft: '#3c5a78', line: '#e6f3ff', field: '#ffffff', btn: '#1a5fb4', btnInk: '#ffffff', btnSh: '#0f3e78', sun: '#ffcf4a', sunSh: '#b8922a', accent: '#ff6b6b' },
    dark: { bg: '#0c1b2e', card: '#142a44', ink: '#eef6ff', soft: '#a6c3e0', line: '#1f3b5c', field: '#0c1b2e', btn: '#ffcf4a', btnInk: '#0c1b2e', btnSh: '#b8922a', sun: '#ffcf4a', sunSh: '#b8922a', accent: '#ff8585' },
  },
  avatar: (c, mood = 'wide') => svg(`<path d="M30 22 l2 -16 2 16z" fill="${c}"/><ellipse cx="32" cy="41" rx="30" ry="5.5" fill="${c}"/><ellipse cx="32" cy="42" rx="30" ry="3" fill="#000" opacity=".15"/>
    <path d="M24 50 v6 M40 50 v6" stroke="#2b2f36" stroke-width="2"/><circle cx="24" cy="57" r="3" fill="#2b2f36"/><circle cx="40" cy="57" r="3" fill="#2b2f36"/>
    <circle cx="32" cy="35" r="17" fill="${c}"/><path d="M19 30 q13 -10 26 0" stroke="#fff" stroke-width="2" opacity=".35" fill="none"/>
    ${eyes(mood, -4)}${mouth(mood, 40)}${blush(38, 20, 44)}
    <circle cx="32" cy="48" r="3.6" fill="#ffcf4a"/><ellipse cx="32" cy="48" rx="14" ry="2" fill="#fff" opacity=".65"/>`),
  mascotHands: () => svg(`<g transform="translate(6 4) scale(.6)">${CLOUD}</g><g transform="translate(68 4) scale(.6)">${CLOUD}</g>`, 'paws', '0 0 104 30'),
  finish: (on) => svg(`<path d="M2 20 h20" stroke="#0f2a44" stroke-width="1.6"/><path d="M12 3 v14" stroke="#0f2a44" stroke-width="1.4"/><path d="M12 4 l8 3 -8 3z" fill="${on ? '#ff6b6b' : '#f3a6a6'}"/><path d="M4 17 h16" stroke="#0f2a44" stroke-width="2" stroke-dasharray="3 2"/>`, 'finish', '0 0 24 24'),
  trophy: svg('<path d="M30 4 l6 12 13 2 -9.5 9 2.3 13 -11.8 -6.2 -11.8 6.2 2.3 -13 -9.5 -9 13 -2z" fill="#ffcf4a" stroke="#0f2a44" stroke-width="2.2" stroke-linejoin="round"/><path d="M8 20 h-8 M52 20 h8" stroke="#ffcf4a" stroke-width="4" stroke-linecap="round"/>', 'trophy', '0 0 60 40'),
  pattern: () => tile(`<g opacity=".75">${scatter(CLOUD, [[20, 40, 1], [160, 110, 1.3], [60, 200, 0.8]])}</g><path d="M0 160 q80 -70 160 -30 t100 -60" stroke="#fff" stroke-width="2" stroke-dasharray="6 7" fill="none" opacity=".7"/><g fill="#0f2a44" opacity=".14"><path transform="translate(210 30) rotate(-25)" d="M0 0 h18 l4 -3 h3 l-2 3 h5 l-1 2 h-5 l2 3 h-3 l-4 -3 h-17z"/></g>`),
  decor: () => svg(`<circle cx="120" cy="96" r="44" fill="#ffcf4a"/>${[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((a) => `<path d="M120 96 m${Math.cos(a * Math.PI / 180) * 54} ${Math.sin(a * Math.PI / 180) * 54} l${Math.cos(a * Math.PI / 180) * 16} ${Math.sin(a * Math.PI / 180) * 16}" stroke="#ffcf4a" stroke-width="6" stroke-linecap="round"/>`).join('')}<g transform="translate(10 150) scale(1.6)">${CLOUD}</g><g transform="translate(150 160) scale(1.8)">${CLOUD}</g>`, 'deco big low', '0 0 240 200'),
  flyer() { return { glide: true, svg: sidePlane(pick(['#1f6fd1', '#ff6b6b', '#ffcf4a', '#20b487', '#9b6cf0', '#ffffff'])) }; },
  particles: { palette: ['#ffffff', '#ffcf4a', '#ff6b6b', '#1f6fd1', '#bfe3ff'], shapes: ['circle', 'star', 'rect'] },
  words: { leader: 'Flying high', kicker: 'Top pilot', steady: 'Cruising altitude', ready: 'Cleared for take-off', more: 'Fly past!', deal: 'Ready for take-off', again: 'Back on the runway' },
  sfx: {
    tap: () => tone(1319, 1319, 0.18, 'sine', 0.09),
    untap: () => tone(880, 880, 0.16, 'sine', 0.07),
    chime: () => dingdong(0),
    bust: () => { engine(0, 220, 40, 1, 0.12); noise(0.5, 400, 120, 0.08, 0.5, 1); },
    flip7: () => { noise(0.7, 300, 3000, 0.14, 0, 0.7); arp([784, 1047, 1319, 1568], { type: 'sine', step: 0.08, at: 0.5, vol: 0.1 }); },
    win: () => {
      flyby(0, 1.8); dingdong(1.6);
      arp([523, 659, 784, 1047, 784, 1047, 1319], { type: 'triangle', step: 0.18, at: 2.4, dur: 0.4, vol: 0.18 });
      flyby(3.4, 1.2);
    },
    hello: () => dingdong(0, 0.09),
  },
});

/** Safari: lion cubs, acacia trees and djembe drums. */
import { defineTheme, randomAvatar, svg, tile, eyes, mouth, blush, hands, scatter, shade } from './kit.js';
import { tone, thump, roar, kalimba, noise } from '../sound.js';

const ACACIA = '<path d="M0 30 V0 M0 4 l-10 -10 M0 2 l12 -12" stroke="#6b4a2a" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cy="-12" rx="30" ry="9" fill="#7a9a3a"/>';
const PAW = '<ellipse rx="6" ry="5"/><circle cx="-6" cy="-7" r="2.4"/><circle cx="-2" cy="-10" r="2.4"/><circle cx="2.5" cy="-10" r="2.4"/><circle cx="6.5" cy="-7" r="2.4"/>';
const djembe = (at = 0, f = 240, vol = 0.22) => { tone(f, f * 0.6, 0.12, 'sine', vol, at); noise(0.03, 2200, 1500, vol * 0.4, at, 2); };

export default defineTheme({
  id: 'safari', name: 'Safari', blurb: 'Lion cubs and acacias', group: 'Explore',
  hear: 'Djembe drums, a kalimba and little roars',
  mascotColor: '#e8a33c',
  palette: {
    light: { bg: '#f6dca0', card: '#fffaee', ink: '#2e1f0a', soft: '#655130', line: '#f9ebc6', field: '#ffffff', btn: '#3c6b2a', btnInk: '#ffffff', btnSh: '#24441a', sun: '#ffc93c', sunSh: '#b8860b', accent: '#b8501c' },
    dark: { bg: '#24170c', card: '#352312', ink: '#fff6e6', soft: '#dfc49a', line: '#4e361d', field: '#24170c', btn: '#ffb347', btnInk: '#24170c', btnSh: '#b8741c', sun: '#ffc93c', sunSh: '#b8860b', accent: '#9bd06a' },
  },
  avatar: (c, mood = 'wide') => {
    const mane = shade(c, -0.3);
    return svg(`<g fill="${mane}">${[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((r) => `<ellipse cx="32" cy="10" rx="8" ry="10" transform="rotate(${r} 32 36)"/>`).join('')}</g>
    <circle cx="18" cy="20" r="6" fill="${c}"/><circle cx="46" cy="20" r="6" fill="${c}"/><circle cx="18" cy="20" r="3" fill="${shade(c, 0.4)}"/><circle cx="46" cy="20" r="3" fill="${shade(c, 0.4)}"/>
    <circle cx="32" cy="36" r="19" fill="${c}"/>
    <ellipse cx="32" cy="45" rx="9" ry="6.5" fill="${shade(c, 0.55)}"/>
    ${eyes(mood, -2)}<path d="M29 41 h6 l-3 3z" fill="#5a2a14"/>${mouth(mood, 47)}${blush(42, 19, 45)}`);
  },
  mascotHands: () => hands('#e8a33c', '<g fill="#b8701c"><circle cx="24" cy="10" r="2.4"/><circle cx="30" cy="8" r="2.4"/><circle cx="36" cy="10" r="2.4"/><circle cx="68" cy="10" r="2.4"/><circle cx="74" cy="8" r="2.4"/><circle cx="80" cy="10" r="2.4"/></g>'),
  finish: (on) => svg(`<g transform="translate(12 13) scale(.6)" fill="${on ? '#b8501c' : '#e6d6b4'}">${PAW}</g>`, 'finish', '0 0 24 24'),
  pattern: () => tile(`<g opacity=".45">${scatter(ACACIA, [[60, 70, 1.2], [200, 190, 1]])}</g><g fill="#8a5a2e" opacity=".14">${scatter(PAW, [[170, 40, 1.1, 20], [190, 70, 1.1, 30], [40, 180, 1.1, -20], [60, 210, 1.1, -10]])}</g><g stroke="#7a9a3a" stroke-width="2" opacity=".4" stroke-linecap="round"><path d="M120 140 l-4 -12 M124 140 v-14 M128 140 l4 -12"/><path d="M230 100 l-3 -9 M234 100 v-10"/></g>`),
  decor: () => svg(`<circle cx="120" cy="120" r="70" fill="#ffb347"/><path d="M0 150 q120 -24 240 0 v50 h-240z" fill="#c99335"/><g transform="translate(60 120) scale(2.2)">${ACACIA}</g><g transform="translate(190 136) scale(1.4)">${ACACIA}</g>`, 'deco big ground', '0 0 240 200'),
  flyer() { return { ...randomAvatar(this, ['#e8a33c', '#d9902a', '#f0b85a', '#c98a4b', '#e0c070']), glide: Math.random() < 0.3 }; },
  particles: { palette: ['#ffc93c', '#7a9a3a', '#b8501c', '#ffffff', '#ffb347'], shapes: ['leaf', 'circle', 'star'] },
  words: { leader: 'Leader of the pride', kicker: 'Pride champion', steady: 'Prowling steadily', ready: 'Ready to roar', more: 'Roar again!', deal: 'Into the wild', again: 'New game, same pride' },
  sfx: {
    tap: () => djembe(0, 300, 0.2),
    untap: () => djembe(0, 200, 0.16),
    chime: () => kalimba([659, 784, 988], 0, 0.11),
    bust: () => { roar(0, 130, 0.8, 0.18); djembe(0.1, 120, 0.2); },
    flip7: () => { for (let i = 0; i < 6; i++) djembe(i * 0.08, 260 + (i % 2) * 80, 0.18); roar(0.55, 180, 0.6, 0.16); },
    win: () => {
      for (let i = 0; i < 16; i++) djembe(0.1 + i * 0.22, [300, 200, 300, 300, 200, 300, 380, 200][i % 8], 0.18);
      kalimba([659, 784, 988, 784, 659, 587, 659, 784, 988, 1175, 1319], 0.3, 0.28);
      roar(3.4, 170, 0.8, 0.14);
    },
    hello: () => roar(0, 200, 0.5, 0.14),
  },
});

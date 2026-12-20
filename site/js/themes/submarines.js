/** Submarines: periscopes, sonar pings and the deep blue. Night only. */
import { defineTheme, randomAvatar, svg, tile, eyes, blush, hands, scatter, shade, isSad } from './kit.js';
import { tone, bubble, bell, noise, warble } from '../sound.js';

const FISH = '<path d="M-10 0 q8 -8 16 0 q-8 8 -16 0z M6 0 l6 -5 v10z"/>';
const ping = (at = 0, f = 1400, vol = 0.12) => { tone(f, f, 1.2, 'sine', vol, at); tone(f, f, 1, 'sine', vol * 0.35, at + 0.45); };

export default defineTheme({
  id: 'submarines', name: 'Submarines', blurb: 'Sonar and the deep blue', group: 'Machines',
  hear: 'Sonar pings, bubbles and a deep-sea hum',
  mascotColor: '#ffc21a',
  palette: { dark: { bg: '#062236', card: '#0c3150', ink: '#eaf8ff', soft: '#9fc7de', line: '#164a72', field: '#062236', btn: '#ffc21a', btnInk: '#1a1406', btnSh: '#a87a00', sun: '#ffc21a', sunSh: '#a87a00', accent: '#4fe0c0' } },
  avatar: (c, mood = 'wide') => svg(`<path d="M30 16 V6 h10" stroke="${shade(c, -0.3)}" stroke-width="4" fill="none" stroke-linecap="round"/><rect x="38" y="3" width="6" height="6" rx="1" fill="${shade(c, -0.3)}"/>
    <rect x="22" y="14" width="20" height="12" rx="4" fill="${shade(c, -0.15)}"/>
    <path d="M58 38 l6 -8 v16z" fill="${shade(c, -0.3)}"/>
    <ellipse cx="32" cy="38" rx="28" ry="16" fill="${c}"/>
    <circle cx="23" cy="36" r="8.5" fill="#cfe8ff" stroke="${shade(c, -0.3)}" stroke-width="3"/><circle cx="41" cy="36" r="8.5" fill="#cfe8ff" stroke="${shade(c, -0.3)}" stroke-width="3"/>
    ${eyes(mood, 0)}
    <path d="M28 ${isSad(mood) ? 49 : 47} q4 ${isSad(mood) ? -3 : 3} 8 0" stroke="#2a1530" stroke-width="2" fill="none" stroke-linecap="round"/>${blush(46, 13, 51)}
    <path d="M10 44 h44" stroke="${shade(c, -0.15)}" stroke-width="2" opacity=".6"/>`),
  mascotHands: () => hands('#ffc21a'),
  finish: (on) => svg(`<circle cx="12" cy="12" r="9" fill="${on ? '#cfe8ff' : '#1d4a6a'}" stroke="${on ? '#ffc21a' : '#2f6a90'}" stroke-width="3"/>`, 'finish', '0 0 24 24'),
  trophy: svg('<path d="M10 36 q20 -28 40 0" fill="none" stroke="#ffc21a" stroke-width="4"/><circle cx="30" cy="14" r="10" fill="#cfe8ff" stroke="#ffc21a" stroke-width="3.5"/><path d="M14 36 h32" stroke="#ffc21a" stroke-width="4" stroke-linecap="round"/>', 'trophy', '0 0 60 40'),
  pattern: () => tile(`<g fill="none" stroke="#4fe0c0" opacity=".3"><circle cx="70" cy="70" r="20" stroke-width="2"/><circle cx="70" cy="70" r="36" stroke-width="1.5"/><circle cx="70" cy="70" r="52" stroke-width="1"/></g><g fill="#eaf8ff" opacity=".45">${scatter('<circle r="3"/><circle cx="5" cy="-8" r="2"/><circle cx="-2" cy="-14" r="1.4"/>', [[200, 60], [40, 200], [180, 220]])}</g><g fill="#ff9f43" opacity=".5">${scatter(FISH, [[190, 150, 1.4], [110, 220, 1.1, 180]])}</g>`),
  decor: () => svg('<path d="M0 170 q40 -20 80 -4 q40 -30 80 -6 q40 -20 80 0 v40 h-240z" fill="#0a3a5a"/><path d="M30 170 q-6 -30 6 -50 q6 20 2 50 M200 166 q10 -40 -4 -64 q-4 30 0 64" fill="#2fa86a"/><path d="M100 168 q-2 -20 6 -30 M108 170 q4 -14 14 -20" stroke="#ff7a8a" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M60 0 L20 160 M180 0 L220 160" stroke="#bfe8ff" stroke-width="30" opacity=".06"/>', 'deco big ground', '0 0 240 200'),
  flyer() {
    if (Math.random() < 0.35) return { glide: true, svg: svg(`<g transform="translate(32 32) scale(2.4)" fill="${['#ff9f43', '#4fe0c0', '#ff7a8a'][Math.floor(Math.random() * 3)]}">${FISH}</g>`) };
    return { ...randomAvatar(this, ['#ffc21a', '#ff7a3c', '#4fe0c0', '#e8e8e8', '#ff5a7a']), glide: true };
  },
  particles: { palette: ['#eaf8ff', '#4fe0c0', '#ffc21a', '#9fc7de', '#ff9f43'], shapes: ['bubble', 'bubble', 'circle'] },
  words: { leader: 'Captain of the deep', kicker: 'Deep-sea champion', steady: 'Cruising quietly', ready: 'Ready to dive', more: 'Dive again!', deal: 'Dive, dive, dive!', again: 'New voyage, same crew' },
  sfx: {
    tap: () => bubble(0, 320, 0.15),
    untap: () => bubble(0, 220, 0.11),
    chime: () => ping(0, 1568, 0.1),
    bust: () => { noise(0.8, 300, 80, 0.2, 0, 0.6); tone(200, 60, 0.8, 'sine', 0.16); for (let i = 0; i < 5; i++) bubble(0.2 + i * 0.08); },
    flip7: () => { ping(0, 1400, 0.11); ping(0.5, 1760, 0.1); for (let i = 0; i < 8; i++) bubble(0.9 + i * 0.07, 300 + i * 50); },
    win: () => {
      warble(110, 4, 0, 0.12, 0.4, 0.02);
      [1047, 1319, 1568, 1319, 1760, 2093].forEach((f, i) => ping(0.2 + i * 0.55, f, 0.08));
      for (let i = 0; i < 14; i++) bubble(0.4 + Math.random() * 3.6);
      bell(2093, 3.6, 0.08, 1.4);
    },
    hello: () => ping(0, 1400, 0.12),
  },
});

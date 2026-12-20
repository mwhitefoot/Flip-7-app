/** Frogs: lily pads, ponds and ribbits. */
import { defineTheme, randomAvatar, svg, tile, eyes, blush, hands, scatter, shade, isSad } from './kit.js';
import { tone, bubble, marimba, noise } from '../sound.js';

const PAD = '<path d="M0 0 L16 -6 A17 17 0 1 0 16 6Z"/>';
const LILY = '<g fill="#ff9fc0"><path d="M0 0 q-10 -6 -6 -16 q6 4 6 16z M0 0 q10 -6 6 -16 q-6 4 -6 16z M0 0 q-4 -10 0 -18 q4 8 0 18z"/></g><circle cy="-2" r="2.5" fill="#ffd84d"/>';
const ribbit = (at = 0, f = 210, vol = 0.14) => { tone(f, f * 0.85, 0.06, 'square', vol * 0.5, at); tone(f * 1.25, f, 0.09, 'square', vol * 0.5, at + 0.09); };

export default defineTheme({
  id: 'frogs', name: 'Frogs', blurb: 'Lily pads and ponds', group: 'Animals',
  hear: 'Ribbits, plops and a bubbly marimba',
  mascotColor: '#5fbf4a',
  palette: {
    light: { bg: '#cdeccb', card: '#fbfff8', ink: '#13301a', soft: '#3c5e40', line: '#e0f3dc', field: '#ffffff', btn: '#2f7d32', btnInk: '#ffffff', btnSh: '#1b5220', sun: '#ffd84d', sunSh: '#b8901c', accent: '#d6457a' },
    dark: { bg: '#0f2216', card: '#173322', ink: '#effff0', soft: '#a7d3ad', line: '#24492f', field: '#0f2216', btn: '#7ddc6a', btnInk: '#0f2216', btnSh: '#3f9a33', sun: '#ffd84d', sunSh: '#b8901c', accent: '#ff8fb8' },
  },
  avatar: (c, mood = 'wide') => svg(`<circle cx="21" cy="22" r="11" fill="${c}"/><circle cx="43" cy="22" r="11" fill="${c}"/>
    <ellipse cx="32" cy="40" rx="27" ry="20" fill="${c}"/>
    <ellipse cx="32" cy="49" rx="17" ry="9" fill="${shade(c, 0.55)}"/>
    <circle cx="23" cy="23" r="7.5" fill="#fff"/><circle cx="41" cy="23" r="7.5" fill="#fff"/>
    ${eyes(mood, -13)}
    ${isSad(mood) ? '<path d="M20 45 q12 -5 24 0" stroke="#2a1530" stroke-width="2.2" fill="none" stroke-linecap="round"/>' : '<path d="M16 40 q16 12 32 0" stroke="#2a1530" stroke-width="2.2" fill="none" stroke-linecap="round"/>'}
    <circle cx="29" cy="34" r="1" fill="#2a1530"/><circle cx="35" cy="34" r="1" fill="#2a1530"/>${blush(40, 13, 51)}`),
  mascotHands: () => hands('#5fbf4a', '<g fill="#3f9a33"><circle cx="20" cy="8" r="3"/><circle cx="30" cy="5" r="3"/><circle cx="40" cy="8" r="3"/><circle cx="64" cy="8" r="3"/><circle cx="74" cy="5" r="3"/><circle cx="84" cy="8" r="3"/></g>'),
  finish: (on) => svg(`<g transform="translate(11 12) scale(.6)" fill="${on ? '#5fbf4a' : '#cfe8cb'}">${PAD}</g>${on ? '<g transform="translate(12 12) scale(.45)">' + LILY + '</g>' : ''}`, 'finish', '0 0 24 24'),
  trophy: svg('<g transform="translate(30 26) scale(1.1)" fill="#5fbf4a">' + PAD + '</g><g transform="translate(30 22) scale(1.1)">' + LILY + '</g>', 'trophy', '0 0 60 40'),
  pattern: () => tile(`<g fill="#3f9a33" opacity=".25">${scatter(PAD, [[50, 50, 1.4, 20], [190, 90, 1.2, 140], [80, 190, 1.5, 250], [220, 220, 1, 60]])}</g><g opacity=".8">${scatter(LILY, [[60, 46], [86, 186, 0.9]])}</g><g fill="none" stroke="#2f7d32" stroke-width="1.5" opacity=".3"><circle cx="140" cy="150" r="10"/><circle cx="140" cy="150" r="18"/></g><path d="M150 30 l6 -3 M150 30 l6 3" stroke="#13301a" stroke-width="1.5" opacity=".35"/><ellipse cx="146" cy="30" rx="4" ry="2" fill="#13301a" opacity=".35"/>`),
  decor: () => svg('<path d="M0 150 q120 -20 240 0 v50 h-240z" fill="#4f9ad6"/><g transform="translate(120 160) scale(3)" fill="#5fbf4a">' + PAD + '</g><g transform="translate(60 168) scale(1.6)" fill="#3f9a33">' + PAD + '</g><g transform="translate(184 166) scale(1.8)">' + LILY + '</g><path d="M20 150 v-70 M28 150 v-56 M210 150 v-64" stroke="#2f7d32" stroke-width="4"/><g fill="#7a4a1e"><rect x="15" y="70" width="10" height="24" rx="5"/><rect x="23" y="84" width="10" height="22" rx="5"/><rect x="205" y="74" width="10" height="24" rx="5"/></g>', 'deco big ground', '0 0 240 200'),
  flyer() {
    if (Math.random() < 0.3) return { glide: true, svg: svg('<ellipse cx="32" cy="34" rx="10" ry="4" fill="#3a7bd5"/><ellipse cx="26" cy="26" rx="12" ry="5" fill="#cfefff" opacity=".85" transform="rotate(-25 26 26)"/><ellipse cx="38" cy="26" rx="12" ry="5" fill="#cfefff" opacity=".85" transform="rotate(25 38 26)"/><circle cx="20" cy="34" r="4" fill="#3a7bd5"/>') };
    return randomAvatar(this, ['#5fbf4a', '#7ddc6a', '#3f9a33', '#a3d977', '#4fb3a6']);
  },
  particles: { palette: ['#7ddc6a', '#ff9fc0', '#ffd84d', '#ffffff', '#4f9ad6'], shapes: ['leaf', 'bubble', 'circle'] },
  words: { leader: 'King of the pond', kicker: 'Top frog', steady: 'Sitting pretty', ready: 'Ready to hop', more: 'Hop again!', deal: 'Leap in', again: 'New game, same pond' },
  sfx: {
    tap: () => bubble(0, 360, 0.14),
    untap: () => bubble(0, 240, 0.11),
    chime: () => marimba([392, 523, 659], 0, 0.1),
    bust: () => { noise(0.25, 900, 200, 0.16); tone(300, 90, 0.4, 'sine', 0.18, 0.05); },
    flip7: () => { ribbit(0, 210); ribbit(0.22, 250); ribbit(0.44, 300); marimba([784, 1047, 1319], 0.7, 0.1); },
    win: () => {
      marimba([392, 523, 659, 523, 392, 523, 659, 784, 659, 784, 1047], 0.1, 0.2);
      for (let i = 0; i < 9; i++) ribbit(0.3 + i * 0.42 + Math.random() * 0.1, 190 + Math.random() * 120, 0.12);
      for (let i = 0; i < 8; i++) bubble(0.5 + Math.random() * 3.5);
    },
    hello: () => ribbit(0, 230, 0.16),
  },
});

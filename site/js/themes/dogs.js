/** Dogs: puppies, bones and woofs. */
import { defineTheme, randomAvatar, svg, tile, eyes, mouth, blush, hands, scatter, shade, isSad, isHappy } from './kit.js';
import { tone, noise, arp, marimba, squeak, woodblock } from '../sound.js';

const BONE = '<path d="M-13 -3 h26 v6 h-26z"/><circle cx="-13" cy="-3.5" r="4.2"/><circle cx="-13" cy="3.5" r="4.2"/><circle cx="13" cy="-3.5" r="4.2"/><circle cx="13" cy="3.5" r="4.2"/>';
const PAW = '<ellipse rx="6" ry="5"/><circle cx="-6" cy="-7" r="2.4"/><circle cx="-2" cy="-10" r="2.4"/><circle cx="2.5" cy="-10" r="2.4"/><circle cx="6.5" cy="-7" r="2.4"/>';
/** A short bark: a buzzy drop plus a breathy edge. */
const woof = (at = 0, f = 320, vol = 0.2) => { tone(f * 1.35, f * 0.75, 0.13, 'square', vol * 0.45, at); tone(f, f * 0.7, 0.12, 'sawtooth', vol * 0.35, at); noise(0.09, 1100, 600, vol * 0.5, at, 2); };

export default defineTheme({
  id: 'dogs', name: 'Dogs', blurb: 'Puppies and bones', group: 'Animals',
  hear: 'Woofs, happy yips and a bouncy marimba',
  mascotColor: '#c98a4b',
  palette: {
    light: { bg: '#fbe6c8', card: '#fffaf2', ink: '#3a2414', soft: '#6e4b33', line: '#f6e3cc', field: '#ffffff', btn: '#2f6fd1', btnInk: '#ffffff', btnSh: '#1d4a91', sun: '#ffc93c', sunSh: '#c4911a', accent: '#d2541f' },
    dark: { bg: '#24190f', card: '#352618', ink: '#fff6ea', soft: '#dcc3a6', line: '#4d3725', field: '#24190f', btn: '#6fa8ff', btnInk: '#14213a', btnSh: '#3d6fbf', sun: '#ffc93c', sunSh: '#c4911a', accent: '#ff9a5a' },
  },
  avatar: (c, mood = 'wide') => {
    const ear = shade(c, -0.35);
    const droop = isSad(mood) ? 8 : 0;
    return svg(`<path d="M15 16 q-13 2 -11 ${24 + droop} q2 7 9 3 q5 -12 6 -25z M49 16 q13 2 11 ${24 + droop} q-2 7 -9 3 q-5 -12 -6 -25z" fill="${ear}"/>
    <ellipse cx="32" cy="36" rx="21" ry="21" fill="${c}"/>
    <ellipse cx="41" cy="33" rx="7.5" ry="7" fill="${ear}" opacity=".55"/>
    <ellipse cx="32" cy="46" rx="11" ry="8" fill="#fff" opacity=".85"/>
    ${eyes(mood, -2)}<ellipse cx="32" cy="41.5" rx="4" ry="2.8" fill="#2a1530"/>
    ${isSad(mood) ? mouth('sad', 47) : `<path d="M27 46 q2.5 3 5 0 q2.5 3 5 0" stroke="#2a1530" stroke-width="2" fill="none" stroke-linecap="round"/>${isHappy(mood) ? '<path d="M30 48 q2 7 4 0z" fill="#ff7f9a"/>' : ''}`}
    ${blush(44, 16, 48)}`);
  },
  mascotHands: () => hands('#c98a4b', '<g fill="#8a5a2e"><circle cx="24" cy="11" r="2.6"/><circle cx="30" cy="9" r="2.6"/><circle cx="36" cy="11" r="2.6"/><circle cx="68" cy="11" r="2.6"/><circle cx="74" cy="9" r="2.6"/><circle cx="80" cy="11" r="2.6"/></g>'),
  finish: (on) => svg(`<g transform="translate(12 12) rotate(-30) scale(.62)" fill="${on ? '#ffc93c' : '#f2e3cf'}" stroke="#3a2414" stroke-width="1.6">${BONE}</g>`, 'finish', '0 0 24 24'),
  trophy: svg('<path d="M10 4 h40 v8 q0 18 -20 22 q-20 -4 -20 -22z" fill="#ffc93c" stroke="#3a2414" stroke-width="2.5"/><g transform="translate(30 16) scale(.55)" fill="#3a2414">' + PAW + '</g>', 'trophy', '0 0 60 40'),
  pattern: () => tile(`<g fill="#8a5a2e" opacity=".13">${scatter(PAW, [[40, 40, 1.1, -20], [70, 80, 1.1, 10], [180, 170, 1.2, 25], [210, 210, 1.1, -10]])}</g><g fill="#fff" opacity=".7">${scatter(BONE, [[170, 50, 1, 25], [60, 200, 1, -30]])}</g><circle cx="130" cy="130" r="9" fill="#c6e04a" opacity=".6"/><path d="M122 126 q8 5 16 0 M122 134 q8 -5 16 0" stroke="#fff" stroke-width="2" fill="none" opacity=".8"/>`),
  decor: () => svg('<path d="M48 110 L120 52 L192 110 Z" fill="#d0473b"/><path d="M48 110 L120 52 L192 110" stroke="#9c2f27" stroke-width="8" fill="none" stroke-linejoin="round"/><rect x="64" y="106" width="112" height="82" fill="#e8a65c"/><path d="M64 128 h112 M64 150 h112 M64 172 h112" stroke="#c98a4b" stroke-width="3"/><path d="M98 188 v-36 a22 22 0 0 1 44 0 v36z" fill="#3a2414"/><rect x="96" y="114" width="48" height="16" rx="4" fill="#fff"/><g fill="#d0473b" transform="translate(120 122) scale(.5)">' + PAW + '</g><path d="M0 186 h240 v14 h-240z" fill="#7cb342"/>', 'deco big ground', '0 0 240 200'),
  flyer() {
    const r = Math.random();
    if (r < 0.25) return { glide: false, svg: svg('<circle cx="32" cy="32" r="22" fill="#c6e04a"/><path d="M14 24 q18 12 36 0 M14 40 q18 -12 36 0" stroke="#fff" stroke-width="4" fill="none"/>') };
    if (r < 0.45) return { glide: true, svg: svg(`<g transform="translate(32 32) rotate(-20) scale(1.6)" fill="#fff4e0" stroke="#8a5a2e" stroke-width="1.2">${BONE}</g>`) };
    return randomAvatar(this, ['#c98a4b', '#f2d2a9', '#7a5230', '#e8e2d8', '#3b3330', '#d9a066']);
  },
  particles: { palette: ['#ffc93c', '#ff7fa8', '#8ad8ff', '#ffffff', '#c98a4b'], shapes: ['heart', 'star', 'circle'] },
  words: { leader: 'Top dog', kicker: 'Best in show', steady: 'Good and steady', ready: 'Sit, stay, flip', more: 'Fetch again!', deal: 'Walkies!', again: 'New game, same pack' },
  sfx: {
    tap: () => woodblock(1100, 0, 0.18),
    untap: () => woodblock(800, 0, 0.14),
    chime: () => marimba([523, 659, 784], 0, 0.1),
    bust: () => { tone(1100, 620, 0.35, 'sine', 0.13); tone(900, 500, 0.45, 'sine', 0.11, 0.38); },
    flip7: () => { woof(0, 360); woof(0.2, 400); woof(0.4, 440); arp([784, 988, 1175, 1568], { type: 'triangle', step: 0.08, at: 0.65, vol: 0.14 }); },
    win: () => {
      marimba([523, 523, 659, 784, 659, 784, 1047, 988, 880, 784, 880, 1047], 0.1, 0.22);
      for (let i = 0; i < 8; i++) woof(0.2 + i * 0.55 + Math.random() * 0.1, 300 + Math.random() * 160, 0.16);
      for (let i = 0; i < 6; i++) squeak(0.5 + Math.random() * 3.2, 1500 + Math.random() * 600, 0.06);
    },
    hello: () => { woof(0, 380); woof(0.18, 430); },
  },
});

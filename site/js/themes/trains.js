/** Trains: steam engines, tracks and whistles. */
import { defineTheme, randomAvatar, svg, tile, eyes, blush, hands, scatter, shade } from './kit.js';
import { tone, noise, dingdong, marimba } from '../sound.js';

const TRACK = '<path d="M-30 -6 H30 M-30 6 H30" stroke="#6b5a4a" stroke-width="2.4"/><g stroke="#a0805a" stroke-width="4">' + [-24, -12, 0, 12, 24].map((x) => `<path d="M${x} -10 V10"/>`).join('') + '</g>';
const SIGNAL = '<rect x="-2" y="-4" width="4" height="24" fill="#6b5a4a"/><rect x="-7" y="-20" width="14" height="18" rx="4" fill="#2b2f36"/><circle cy="-15" r="3.4" fill="#e74c3c"/><circle cy="-7" r="3.4" fill="#3fd48a"/>';
const chuff = (at = 0, vol = 0.14) => noise(0.12, 1500, 700, vol, at, 1.2);
/** A two-note steam whistle. */
const whistle = (at = 0, dur = 0.6, vol = 0.07) => { tone(740, 760, dur, 'sine', vol, at); tone(932, 950, dur, 'sine', vol, at); tone(1109, 1120, dur, 'triangle', vol * 0.5, at); };

export default defineTheme({
  id: 'trains', name: 'Trains', blurb: 'Steam engines and tracks', group: 'Machines',
  hear: 'Chuffing steam, a train whistle and station chimes',
  mascotColor: '#2f6fd1',
  palette: {
    light: { bg: '#d8e8d0', card: '#fbfff8', ink: '#16221a', soft: '#455a48', line: '#e6f0e0', field: '#ffffff', btn: '#b5221c', btnInk: '#ffffff', btnSh: '#741512', sun: '#ffcf33', sunSh: '#b8901c', accent: '#2f6fd1' },
    dark: { bg: '#121a1e', card: '#1c282e', ink: '#f2f8f6', soft: '#b4c9c4', line: '#2c3f47', field: '#121a1e', btn: '#ff6a5a', btnInk: '#1a0a08', btnSh: '#b5302a', sun: '#ffcf33', sunSh: '#b8901c', accent: '#7cb6ff' },
  },
  avatar: (c, mood = 'wide') => svg(`<circle cx="16" cy="${mood === 'sad' ? 10 : 6}" r="${mood === 'sad' ? 3 : 5}" fill="#dfe6ee"/><circle cx="10" cy="${mood === 'sad' ? 6 : 1}" r="${mood === 'sad' ? 2 : 3.6}" fill="#dfe6ee"/>
    <rect x="12" y="12" width="9" height="12" rx="1" fill="#2b2f36"/><rect x="10" y="10" width="13" height="4" rx="1" fill="#2b2f36"/>
    <rect x="4" y="24" width="34" height="22" rx="10" fill="${c}"/><rect x="2" y="34" width="4" height="8" rx="1" fill="#2b2f36"/>
    <rect x="34" y="12" width="26" height="34" rx="4" fill="${shade(c, -0.2)}"/><path d="M32 12 h30" stroke="#2b2f36" stroke-width="4" stroke-linecap="round"/>
    <rect x="38" y="18" width="18" height="15" rx="4" fill="#fff"/>
    <g transform="translate(15 -10) scale(.9)">${eyes(mood, 0)}</g>
    ${blush(38, 40, 54)}
    <path d="M4 46 h58" stroke="#2b2f36" stroke-width="3"/>
    <circle cx="14" cy="52" r="7" fill="#2b2f36"/><circle cx="14" cy="52" r="2.6" fill="#ffcf33"/><circle cx="30" cy="54" r="5" fill="#2b2f36"/><circle cx="48" cy="52" r="7" fill="#2b2f36"/><circle cx="48" cy="52" r="2.6" fill="#ffcf33"/>
    <path d="M14 52 H48" stroke="#ffcf33" stroke-width="2"/>`),
  mascotHands: () => hands('#2b2f36'),
  finish: (on) => svg(`<g transform="translate(12 13) scale(.5)">${on ? SIGNAL.replace('#e74c3c', '#5a3030') : SIGNAL.replace('#3fd48a', '#1f3a2a')}</g>`, 'finish', '0 0 24 24'),
  trophy: svg('<path d="M10 4 h40 l-4 22 h-32z" fill="#ffcf33" stroke="#16221a" stroke-width="2.5"/><path d="M14 36 h32" stroke="#16221a" stroke-width="3"/><path d="M30 26 v10" stroke="#16221a" stroke-width="3"/><circle cx="30" cy="14" r="6" fill="#fff" stroke="#16221a" stroke-width="2"/><path d="M30 10 v4 l3 2" stroke="#16221a" stroke-width="1.6" fill="none"/>', 'trophy', '0 0 60 40'),
  pattern: () => tile(`<g opacity=".5">${scatter(TRACK, [[70, 40], [190, 130], [70, 220]])}</g>${scatter(SIGNAL, [[200, 40, 1], [40, 140, 0.9]])}<g fill="#fff" opacity=".7">${scatter('<circle r="7"/><circle cx="8" cy="-4" r="5"/>', [[150, 80], [120, 190]])}</g>`),
  decor: () => svg(`<path d="M0 120 q60 -50 120 -10 q60 -50 120 0 v90 h-240z" fill="#7cb342"/><path d="M0 150 h240" stroke="#a0805a" stroke-width="10" stroke-dasharray="6 10"/><path d="M0 146 h240 M0 156 h240" stroke="#6b5a4a" stroke-width="2.5"/><g fill="#5a3a2a"><rect x="40" y="150" width="10" height="50"/><rect x="190" y="150" width="10" height="50"/></g><path d="M20 200 q100 -60 200 0" fill="none" stroke="#c49a6a" stroke-width="8"/>`, 'deco big ground', '0 0 240 200'),
  flyer() { return { ...randomAvatar(this, ['#2f6fd1', '#b5221c', '#2f9d55', '#ffb12b', '#8e44ad']), glide: true }; },
  particles: { palette: ['#ffffff', '#dfe6ee', '#ffcf33', '#b5221c', '#2f6fd1'], shapes: ['circle', 'circle', 'star'] },
  words: { leader: 'Engine driver', kicker: 'First to the station', steady: 'Chugging along', ready: 'All aboard', more: 'Full steam ahead!', deal: 'All aboard!', again: 'New journey, same passengers' },
  sfx: {
    tap: () => { chuff(0, 0.3); tone(600, 500, 0.06, 'sine', 0.1); },
    untap: () => { chuff(0, 0.22); tone(450, 380, 0.06, 'sine', 0.08); },
    chime: () => dingdong(0, 0.1),
    bust: () => { tone(2400, 1800, 0.6, 'sawtooth', 0.04); noise(0.9, 3000, 1500, 0.12, 0.1, 1); },
    flip7: () => { for (let i = 0; i < 6; i++) chuff(i * 0.14, 0.13); whistle(0.9, 0.7, 0.08); },
    win: () => {
      for (let i = 0; i < 20; i++) chuff(0.1 + i * Math.max(0.09, 0.3 - i * 0.012), 0.11);
      whistle(0.2, 0.5, 0.07); whistle(3.2, 0.9, 0.07);
      marimba([392, 494, 587, 784, 587, 494, 587, 784, 988, 784], 1.2, 0.2);
    },
    hello: () => whistle(0, 0.45, 0.08),
  },
});

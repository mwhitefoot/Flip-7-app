/** Fire engines: ladders, sirens and bells. */
import { defineTheme, randomAvatar, svg, tile, eyes, mouth, blush, hands, scatter, shade } from './kit.js';
import { tone, noise, bell, horn, arp } from '../sound.js';

const HELMET = '<path d="M-14 6 q0 -18 14 -18 q14 0 14 18z" fill="#e3262f"/><rect x="-17" y="4" width="34" height="5" rx="2.5" fill="#e3262f"/><path d="M-4 -10 h8 v10 h-8z" fill="#ffc93c"/>';
const HYDRANT = '<rect x="-7" y="-8" width="14" height="20" rx="3" fill="#e3262f"/><path d="M-8 -8 q8 -10 16 0z" fill="#e3262f"/><rect x="-11" y="0" width="22" height="5" rx="2" fill="#c41e1e"/><rect x="-9" y="12" width="18" height="4" rx="1" fill="#c41e1e"/>';
const DROP = '<path d="M0 -10 q8 10 0 16 q-8 -6 0 -16z" fill="#4da6ff"/>';
/** The two-tone siren. */
const siren = (at = 0, n = 4, vol = 0.07) => { for (let i = 0; i < n; i++) { tone(700, 700, 0.42, 'square', vol * 0.5, at + i * 0.9); tone(940, 940, 0.42, 'square', vol * 0.5, at + i * 0.9 + 0.45); } };
const ding = (at = 0, vol = 0.12) => bell(1760, at, vol, 0.7);

export default defineTheme({
  id: 'fireengines', name: 'Fire engines', blurb: 'Sirens and ladders', group: 'Machines',
  hear: 'A two-tone siren, the fire bell and a big horn',
  mascotColor: '#e3262f',
  palette: {
    light: { bg: '#f6d6cf', card: '#fffaf8', ink: '#2a0f0c', soft: '#6b3a33', line: '#fae6e1', field: '#ffffff', btn: '#b5141c', btnInk: '#ffffff', btnSh: '#700b10', sun: '#ffc93c', sunSh: '#b8860b', accent: '#1f5fa8' },
    dark: { bg: '#1b1214', card: '#2b1c1f', ink: '#fff2f0', soft: '#e0b6b0', line: '#4a2e33', field: '#1b1214', btn: '#ff5a5a', btnInk: '#1b0808', btnSh: '#b52a2a', sun: '#ffc93c', sunSh: '#b8860b', accent: '#7cc6ff' },
  },
  avatar: (c, mood = 'wide') => svg(`<rect x="22" y="2" width="20" height="7" rx="3" fill="#4da6ff"/><rect x="28" y="0" width="8" height="4" rx="2" fill="#bfe3ff"/>
    <path d="M10 10 h44" stroke="#c9ced6" stroke-width="3"/><path d="M14 8 v5 M22 8 v5 M30 8 v5 M38 8 v5 M46 8 v5" stroke="#c9ced6" stroke-width="2"/>
    <rect x="6" y="12" width="52" height="40" rx="9" fill="${c}"/>
    <rect x="11" y="17" width="42" height="18" rx="5" fill="#cfe8ff"/><path d="M32 17 v18" stroke="${c}" stroke-width="3"/>
    ${eyes(mood, -10)}
    <rect x="18" y="40" width="28" height="9" rx="3" fill="${shade(c, -0.3)}"/>${mouth(mood, 43, '#fff')}
    <circle cx="12" cy="44" r="4" fill="#ffe08a"/><circle cx="52" cy="44" r="4" fill="#ffe08a"/>${blush(39, 12, 52)}
    <rect x="4" y="50" width="56" height="5" rx="2" fill="#c9ced6"/><rect x="8" y="54" width="10" height="8" rx="3" fill="#2b2f36"/><rect x="46" y="54" width="10" height="8" rx="3" fill="#2b2f36"/>`),
  mascotHands: () => hands('#2b2f36', '<path d="M18 10 h24 M62 10 h24" stroke="#ffc93c" stroke-width="3"/>'),
  finish: (on) => svg(`<g transform="translate(12 14) scale(.6)">${on ? HELMET : HELMET.replaceAll('#e3262f', '#e8d4d0').replace('#ffc93c', '#f0e6d0')}</g>`, 'finish', '0 0 24 24'),
  trophy: svg(`<g transform="translate(30 26) scale(1.4)">${HELMET}</g>`, 'trophy', '0 0 60 40'),
  pattern: () => tile(`${scatter(HYDRANT, [[40, 50, 1.1], [200, 190]])}<g opacity=".7">${scatter(DROP, [[160, 60, 1.2], [110, 130], [60, 200, 1.1], [230, 100, 0.9]])}</g><g opacity=".5">${scatter(HELMET, [[110, 230, 0.8], [200, 30, 0.7]])}</g>`),
  decor: () => svg(`<rect x="30" y="70" width="180" height="120" fill="#c41e1e"/><path d="M20 76 L120 26 L220 76z" fill="#8a1414"/><rect x="60" y="110" width="120" height="80" fill="#2b2f36"/><path d="M60 126 h120 M60 142 h120 M60 158 h120 M60 174 h120" stroke="#4a4f58" stroke-width="3"/><circle cx="120" cy="64" r="16" fill="#ffc93c"/><path d="M120 54 v10 l6 4" stroke="#2a0f0c" stroke-width="3" fill="none"/><path d="M0 188 h240 v12 h-240z" fill="#8a929c"/>`, 'deco big ground', '0 0 240 200'),
  flyer() {
    if (Math.random() < 0.3) return { glide: true, svg: svg(`<g transform="translate(32 32) scale(2.4)">${DROP}</g>`) };
    return { ...randomAvatar(this, ['#e3262f', '#c41e1e', '#ff4a3c', '#ffc21a']), glide: true };
  },
  particles: { palette: ['#4da6ff', '#bfe3ff', '#e3262f', '#ffc93c', '#ffffff'], shapes: ['circle', 'star', 'bubble'] },
  words: { leader: 'Fire chief', kicker: 'Hero of the day', steady: 'On standby', ready: 'Ready to roll', more: 'Roll out again!', deal: 'Sirens on!', again: 'New shift, same crew' },
  sfx: {
    tap: () => ding(0, 0.11),
    untap: () => bell(1319, 0, 0.08, 0.5),
    chime: () => { ding(0); ding(0.15); ding(0.3); },
    bust: () => { noise(0.9, 1500, 400, 0.16, 0, 0.6); tone(600, 300, 0.4, 'sine', 0.1); },
    flip7: () => { siren(0, 2, 0.08); horn(1.85, 0.12); },
    win: () => {
      siren(0, 3, 0.06);
      for (let i = 0; i < 10; i++) ding(0.1 + i * 0.18, 0.07);
      arp([523, 659, 784, 1047, 784, 1047, 1319], { type: 'triangle', step: 0.18, at: 2.8, vol: 0.12 });
      horn(4.2, 0.12);
    },
    hello: () => { ding(0); ding(0.18); },
  },
});

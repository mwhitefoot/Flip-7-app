/** Diggers: building sites, cones and beeping reverses. */
import { defineTheme, randomAvatar, svg, tile, eyes, blush, hands, scatter, shade, isSad } from './kit.js';
import { tone, noise, thump, engine, horn } from '../sound.js';

const CONE = '<path d="M-9 10 L-3 -12 h6 L9 10z" fill="#ff7a1a"/><path d="M-6 -1 h12 M-7.5 5 h15" stroke="#fff" stroke-width="3"/><rect x="-12" y="10" width="24" height="4" rx="1" fill="#ff7a1a"/>';
const HAZARD = '<rect x="-30" y="-5" width="60" height="10" fill="#ffc21a"/><g fill="#2b2f36">' + [-30, -18, -6, 6, 18].map((x) => `<path d="M${x} 5 l6 -10 h6 l-6 10z"/>`).join('') + '</g>';
const beep = (at = 0, f = 1200, vol = 0.1) => tone(f, f, 0.14, 'square', vol * 0.6, at);

export default defineTheme({
  id: 'diggers', name: 'Diggers', blurb: 'Building sites and cones', group: 'Machines',
  hear: 'Reversing beeps, engines, a horn and a crash of rubble',
  mascotColor: '#ffc21a',
  palette: {
    light: { bg: '#f1e2c4', card: '#fffbf2', ink: '#24200f', soft: '#5d5232', line: '#f7edd7', field: '#ffffff', btn: '#24200f', btnInk: '#ffc21a', btnSh: '#000000', sun: '#ffc21a', sunSh: '#b8860b', accent: '#d9531a' },
    dark: { bg: '#1c1a14', card: '#2a271d', ink: '#fffbea', soft: '#d9cfa8', line: '#433d2c', field: '#1c1a14', btn: '#ffc21a', btnInk: '#1c1a14', btnSh: '#a87a00', sun: '#ffc21a', sunSh: '#b8860b', accent: '#ff8a3c' },
  },
  avatar: (c, mood = 'wide') => svg(`<path d="M44 30 L56 10 L62 14 L58 32" stroke="${shade(c, -0.2)}" stroke-width="6" fill="none" stroke-linejoin="round"/><path d="M52 30 h12 l-2 10 h-10 z" fill="#5d6570"/>
    <rect x="4" y="12" width="30" height="30" rx="5" fill="${c}"/><rect x="8" y="16" width="22" height="16" rx="3" fill="#cfe8ff"/>
    <rect x="28" y="26" width="22" height="16" rx="3" fill="${c}"/><rect x="38" y="20" width="4" height="8" fill="#2b2f36"/>
    <g transform="translate(-13 -12) scale(1)">${eyes(mood, 0)}</g>${blush(32, 10, 28)}
    <path d="M14 38 q5 ${isSad(mood) ? -3 : 3} 10 0" stroke="#2a1530" stroke-width="2" fill="none" stroke-linecap="round"/>
    <rect x="2" y="44" width="50" height="16" rx="8" fill="#2b2f36"/><g fill="#8a929c"><circle cx="10" cy="52" r="4"/><circle cx="21" cy="52" r="3"/><circle cx="33" cy="52" r="3"/><circle cx="44" cy="52" r="4"/></g>
    <rect x="12" y="6" width="8" height="6" rx="2" fill="#ff7a1a"/>`),
  mascotHands: () => hands('#2b2f36'),
  finish: (on) => svg(`<g transform="translate(12 11) scale(.7)">${on ? CONE : CONE.replaceAll('#ff7a1a', '#ddd2bd')}</g>`, 'finish', '0 0 24 24'),
  trophy: svg('<path d="M8 22 q22 -24 44 0z" fill="#ffc21a" stroke="#24200f" stroke-width="2.5"/><rect x="4" y="22" width="52" height="6" rx="3" fill="#ffc21a" stroke="#24200f" stroke-width="2.5"/><path d="M30 6 v12" stroke="#e0a800" stroke-width="4"/>', 'trophy', '0 0 60 40'),
  pattern: () => tile(`${scatter(CONE, [[40, 50, 1.2], [200, 180, 1]])}<g opacity=".5">${scatter(HAZARD, [[160, 50, 1, -20], [70, 200, 1, 15]])}</g><g fill="#a0805a" opacity=".35">${scatter('<path d="M-8 4 L0 -6 L8 4z"/>', [[120, 120, 1.4], [230, 110], [20, 120]])}</g>`),
  decor: () => svg('<path d="M150 20 v150 M150 24 h80 M150 24 L190 60 M196 24 v50" stroke="#ffc21a" stroke-width="6" fill="none"/><rect x="184" y="74" width="24" height="14" fill="#5d6570"/><path d="M10 190 q50 -80 100 0z" fill="#c49a6a"/><path d="M40 160 l8 -6 M60 150 l10 -4 M80 160 l6 -8" stroke="#a0805a" stroke-width="4" stroke-linecap="round"/><path d="M0 188 h240 v12 h-240z" fill="#8a6a4a"/>', 'deco big ground', '0 0 240 200'),
  flyer() {
    if (Math.random() < 0.3) return { glide: false, svg: svg(`<g transform="translate(32 34) scale(2)">${CONE}</g>`) };
    return { ...randomAvatar(this, ['#ffc21a', '#ff8a1a', '#ffd84d', '#e0a800']), glide: true };
  },
  particles: { palette: ['#ffc21a', '#ff7a1a', '#2b2f36', '#ffffff', '#c49a6a'], shapes: ['rect', 'diamond', 'circle'] },
  words: { leader: 'Site boss', kicker: 'Top digger', steady: 'Digging deep', ready: 'Hard hats on', more: 'Dig again!', deal: 'Start the engines', again: 'New site, same crew' },
  sfx: {
    tap: () => beep(0, 1300, 0.2),
    untap: () => beep(0, 900, 0.15),
    chime: () => { beep(0, 1200); beep(0.25, 1200); beep(0.5, 1600); },
    bust: () => { thump(0, 100, 0.34); noise(0.7, 1800, 300, 0.18, 0.02, 0.8); },
    flip7: () => { engine(0, 50, 160, 0.8, 0.14); beep(0.8, 1400); beep(1, 1400); horn(1.25, 0.1); },
    win: () => {
      engine(0, 50, 140, 1.4, 0.12);
      for (let i = 0; i < 8; i++) beep(0.2 + i * 0.4, 1200, 0.08);
      [523, 659, 784, 659, 784, 1047].forEach((f, i) => { tone(f, f, 0.2, 'square', 0.06, 1.5 + i * 0.25); });
      horn(3.3, 0.1); horn(3.6, 0.1);
    },
    hello: () => { beep(0, 1200); beep(0.2, 1200); },
  },
});

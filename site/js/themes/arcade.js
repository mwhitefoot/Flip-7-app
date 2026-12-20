/** Arcade: pixel heroes, coins and chiptune. Night only. */
import { defineTheme, randomAvatar, svg, tile, scatter, shade } from './kit.js';
import { tone } from '../sound.js';

/** Draw pixel art from rows of characters: each letter picks a colour from `pal`, '.' is empty. */
const pix = (rows, pal, x0 = 0, y0 = 0, k = 4) => rows.map((r, y) => [...r].map((ch, x) => (pal[ch] ? `<rect x="${x0 + x * k}" y="${y0 + y * k}" width="${k}" height="${k}" fill="${pal[ch]}"/>` : '')).join('')).join('');
const COIN = ['.yyy.', 'yyoyy', 'yyoyy', 'yyoyy', '.yyy.'];
const HEART = ['.r.r.', 'rrrrr', 'rrrrr', '.rrr.', '..r..'];
const sq = (f, at = 0, dur = 0.08, vol = 0.07) => tone(f, f, dur, 'square', vol, at);
const run = (notes, at = 0, step = 0.07, vol = 0.07) => notes.forEach((f, i) => f && sq(f, at + i * step, step * 0.9, vol));

export default defineTheme({
  id: 'arcade', name: 'Arcade', blurb: 'Pixels and high scores', group: 'Machines',
  hear: 'Chiptune blips, coin pings and an 8-bit victory tune',
  mascotColor: '#3fd48a',
  font: { display: 'Fredoka', weight: 700, heading: 'Press Start 2P', headingWeight: 400, wide: true },
  palette: { dark: { bg: '#0d0b1f', card: '#1a1638', ink: '#f2f0ff', soft: '#b6b0e8', line: '#2e2866', field: '#0d0b1f', btn: '#ff3d8b', btnInk: '#0d0b1f', btnSh: '#a81f58', sun: '#ffe14d', sunSh: '#b89c1c', accent: '#3de0ff' } },
  avatar: (c, mood = 'wide') => {
    const d = shade(c, -0.35);
    const body = ['....bbbbbb....', '..bbbbbbbbbb..', '.bbbbbbbbbbbb.', 'bbbbbbbbbbbbbb', 'bbbbbbbbbbbbbb', 'bbbbbbbbbbbbbb', 'bbbbbbbbbbbbbb', 'bbbbbbbbbbbbbb', 'bbbbbbbbbbbbbb', 'bbbbbbbbbbbbbb', '.bbbbbbbbbbbb.', '..bbbbbbbbbb..', '..dd......dd..'];
    const eyesBy = {
      wide: ['..............', '..............', '..............', '...ww....ww...', '...wk....wk...', '...kk....kk...'],
      happy: ['..............', '..............', '..............', '..............', '..k..k..k..k..', '...kk....kk...'],
      sad: ['..............', '..............', '....k....k....', '...k......k...', '...kk....kk...', '...kk....kk...'],
      angry: ['..............', '..............', '..k........k..', '...k......k...', '....k....k....', '...kk....kk...'],
      laugh: ['..............', '..............', '..............', '..k........k..', '...k......k...', '..k........k..'],
    };
    const mouthBy = { wide: ['......kk......'], happy: ['....k....k....', '.....kkkk.....'], laugh: ['....kkkkkk....', '....kkppkk....', '.....kkkk.....'], sad: ['.....kkkk.....', '....k....k....'], angry: ['....kkkkkk....'] };
    const m = mouthBy[mood] || mouthBy.wide;
    const e = eyesBy[mood] || eyesBy.wide;
    return svg(`<g shape-rendering="crispEdges">${pix(body, { b: c, d }, 4, 6)}${pix(e, { w: '#fff', k: '#1a1030' }, 4, 10)}${pix(m, { k: '#1a1030', p: '#ff7fa8' }, 4, 38)}${pix(['pp....pp'], { p: '#ff7fa8' }, 12, 34)}${pix(['h'], { h: '#fff' }, 12, 12)}</g>`);
  },
  mascotHands: () => svg('<g shape-rendering="crispEdges" fill="#3fd48a"><rect x="18" y="4" width="24" height="16"/><rect x="62" y="4" width="24" height="16"/></g>', 'paws', '0 0 104 30'),
  finish: (on) => svg(`<g shape-rendering="crispEdges">${pix(COIN, on ? { y: '#ffe14d', o: '#b89c1c' } : { y: '#3a3566', o: '#2e2866' }, 2, 2, 4)}</g>`, 'finish', '0 0 24 24'),
  trophy: svg(`<g shape-rendering="crispEdges">${pix(['yyyyyyyyyy', 'yyyyyyyyyy', 'y.yyyyyy.y', 'y.yyyyyy.y', '..yyyyyy..', '...yyyy...', '....yy....', '....yy....', '..yyyyyy..'], { y: '#ffe14d' }, 10, 2, 4)}</g>`, 'trophy', '0 0 60 40'),
  pattern: () => tile(`<g shape-rendering="crispEdges">${pix(COIN, { y: '#ffe14d', o: '#b89c1c' }, 40, 40, 5)}${pix(HEART, { r: '#ff3d8b' }, 180, 150, 5)}${pix(COIN, { y: '#ffe14d', o: '#b89c1c' }, 200, 30, 4)}${pix(HEART, { r: '#3de0ff' }, 60, 190, 4)}</g><g fill="#fff" opacity=".6">${scatter('<rect width="3" height="3"/>', [[120, 20], [20, 120], [130, 130], [240, 90], [150, 240]])}</g>`),
  decor: () => svg(`<g shape-rendering="crispEdges"><rect x="70" y="20" width="100" height="170" fill="#5a2ec2"/><rect x="62" y="10" width="116" height="24" fill="#ff3d8b"/><rect x="82" y="46" width="76" height="60" fill="#0d0b1f"/>${pix(COIN, { y: '#ffe14d', o: '#b89c1c' }, 100, 62, 4)}${pix(HEART, { r: '#ff3d8b' }, 124, 62, 4)}<rect x="76" y="116" width="88" height="22" fill="#3a1f8a"/><rect x="94" y="122" width="6" height="12" fill="#2b2f36"/><rect x="90" y="118" width="14" height="6" fill="#ff3d8b"/><rect x="130" y="122" width="8" height="8" fill="#ffe14d"/><rect x="146" y="122" width="8" height="8" fill="#3de0ff"/><rect x="108" y="150" width="24" height="16" fill="#0d0b1f"/><rect x="116" y="154" width="8" height="8" fill="#ffe14d"/></g>`, 'deco big', '0 0 240 200'),
  flyer() {
    if (Math.random() < 0.35) return { glide: false, svg: svg(`<g shape-rendering="crispEdges">${pix(Math.random() < 0.5 ? COIN : HEART, { y: '#ffe14d', o: '#b89c1c', r: '#ff3d8b' }, 12, 12, 8)}</g>`) };
    return { ...randomAvatar(this, ['#3fd48a', '#ff3d8b', '#3de0ff', '#ffe14d', '#b67bff', '#ff8a3c']), glide: true };
  },
  particles: { palette: ['#ffe14d', '#ff3d8b', '#3de0ff', '#3fd48a', '#b67bff'], shapes: ['rect', 'diamond', 'star'] },
  words: { leader: 'High score', kicker: 'Player one wins', steady: 'Level up', ready: 'Press start', more: 'Insert coin!', deal: 'Press start', again: 'New game, same players' },
  sfx: {
    tap: () => sq(880, 0, 0.06, 0.15),
    untap: () => sq(440, 0, 0.06, 0.12),
    chime: () => { sq(988, 0, 0.07); sq(1319, 0.07, 0.2); },
    bust: () => run([784, 740, 698, 659, 622, 587, 554, 523, 0, 392, 0, 262], 0, 0.06, 0.08),
    flip7: () => run([523, 659, 784, 1047, 659, 784, 1047, 1319, 784, 1047, 1319, 1568], 0, 0.05, 0.07),
    win: () => {
      run([523, 523, 523, 0, 523, 0, 659, 784, 0, 659, 784, 0, 1047, 1047, 1047, 0], 0.1, 0.12, 0.07);
      run([262, 0, 262, 0, 330, 0, 392, 0, 330, 0, 392, 0, 523, 0, 523, 0], 0.1, 0.12, 0.05);
      run([784, 988, 1175, 1568, 1175, 1568, 2093], 2.2, 0.1, 0.07);
      run([988, 1319, 0, 988, 1319, 0, 1568, 2093], 3.2, 0.08, 0.06);
    },
    hello: () => { sq(988, 0, 0.07); sq(1319, 0.07, 0.25); },
  },
});

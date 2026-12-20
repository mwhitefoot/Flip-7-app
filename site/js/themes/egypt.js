/** Ancient Egypt: pyramids, scarabs and cheeky mummies. */
import { defineTheme, randomAvatar, svg, tile, eyes, mouth, blush, hands, scatter, shade } from './kit.js';
import { tone, noise, thump, flute, kalimba, bell } from '../sound.js';

const PYR = '<path d="M-20 12 L0 -14 L20 12Z" fill="#e8b85a"/><path d="M0 -14 L20 12 H6Z" fill="#c99335"/>';
const SCARAB = '<ellipse cy="2" rx="7" ry="9" fill="#1f9d8f"/><path d="M0 -7 V11" stroke="#0f5c55" stroke-width="1.2"/><circle cy="-8" r="3.6" fill="#0f5c55"/><path d="M-7 -2 l-5 -3 M7 -2 l5 -3 M-7 5 l-5 2 M7 5 l5 2" stroke="#0f5c55" stroke-width="1.6"/>';
const ANKH = '<ellipse cy="-8" rx="4.5" ry="6" fill="none" stroke-width="2.6"/><path d="M0 -2 V14 M-8 1 H8" stroke-width="2.6"/>';
/** The Hijaz scale gives it a desert sound. */
const HIJAZ = [440, 466, 554, 587, 659, 698, 831, 880];
const sand = (at = 0, vol = 0.12) => noise(0.5, 2500, 900, vol, at, 0.8);

export default defineTheme({
  id: 'egypt', name: 'Ancient Egypt', blurb: 'Pyramids and mummies', group: 'Explore',
  hear: 'A desert flute, frame drums and shifting sand',
  mascotColor: '#efe4cc',
  font: { display: 'Fredoka', weight: 700, heading: 'Cinzel', headingWeight: 900 },
  palette: {
    light: { bg: '#f6dfa8', card: '#fffaee', ink: '#2c1d08', soft: '#665028', line: '#f9ecc9', field: '#ffffff', btn: '#14675f', btnInk: '#ffffff', btnSh: '#0b423c', sun: '#ffc93c', sunSh: '#b8860b', accent: '#2850a8' },
    dark: { bg: '#141b33', card: '#1f2848', ink: '#fdf6e3', soft: '#d6c79e', line: '#313d6a', field: '#141b33', btn: '#ffc93c', btnInk: '#1a1406', btnSh: '#b8860b', sun: '#ffc93c', sunSh: '#b8860b', accent: '#4fd1c5' },
  },
  avatar: (c, mood = 'wide') => {
    const band = shade(c, -0.18);
    return svg(`<ellipse cx="32" cy="35" rx="23" ry="25" fill="${c}"/>
    <path d="M10 22 q22 -8 44 0 M9 50 q23 8 46 0 M12 56 q20 6 40 -2" stroke="${band}" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M14 14 q18 -6 36 2" stroke="${band}" stroke-width="3" fill="none" stroke-linecap="round"/>
    <rect x="12" y="28" width="40" height="15" rx="7" fill="#3a2a1a"/>
    ${eyes(mood, -1, '#fff')}
    <path d="M44 50 q8 2 12 8" stroke="${c}" stroke-width="4" stroke-linecap="round" fill="none"/>
    ${mouth(mood, 47)}${blush(46, 18, 46)}`);
  },
  mascotHands: () => hands('#efe4cc', '<path d="M18 10 h24 M64 10 h24 M20 16 h20 M66 16 h20" stroke="#d8c9a8" stroke-width="2"/>'),
  finish: (on) => svg(`<g transform="translate(12 13) scale(.55)">${on ? PYR : PYR.replace('#e8b85a', '#eee2c6').replace('#c99335', '#ddd0b2')}</g>`, 'finish', '0 0 24 24'),
  trophy: svg(`<g transform="translate(30 22) scale(1.3)" stroke="#ffc93c" fill="none">${ANKH}</g><path d="M14 38 h32" stroke="#2c1d08" stroke-width="3"/>`, 'trophy', '0 0 60 40'),
  pattern: () => tile(`<g opacity=".55">${scatter(PYR, [[50, 60, 1.6], [200, 200, 1.4]])}</g>${scatter(SCARAB, [[190, 60, 1.2, 20], [70, 190, 1, -15]])}<g stroke="#14675f" opacity=".35">${scatter(ANKH, [[130, 130, 1.3]])}</g><g fill="#c99335" opacity=".4">${scatter('<circle r="1.4"/>', [[20, 140], [110, 40], [240, 110], [150, 240]])}</g>`),
  decor: () => svg('<circle cx="180" cy="50" r="28" fill="#ffc93c"/><path d="M20 180 L100 60 L180 180Z" fill="#e8b85a"/><path d="M100 60 L180 180 H130Z" fill="#c99335"/><path d="M140 180 L190 106 L240 180Z" fill="#e8b85a"/><path d="M190 106 L240 180 H214Z" fill="#c99335"/><path d="M0 178 q120 -10 240 0 v22 h-240z" fill="#f2c879"/>', 'deco big ground', '0 0 240 200'),
  flyer() {
    if (Math.random() < 0.3) return { glide: true, svg: svg(`<g transform="translate(32 32) scale(2.2)">${SCARAB}</g>`) };
    return randomAvatar(this, ['#efe4cc', '#f5e9d3', '#e3d6b8', '#d9ccb0']);
  },
  particles: { palette: ['#ffc93c', '#1f9d8f', '#2850a8', '#e8b85a', '#ffffff'], shapes: ['diamond', 'circle', 'star'] },
  words: { leader: 'Pharaoh', kicker: 'Ruler of the Nile', steady: 'All wrapped up', ready: 'Ready to explore', more: 'Explore again!', deal: 'Enter the tomb', again: 'New dig, same team' },
  sfx: {
    tap: () => thump(0, 220, 0.2),
    untap: () => thump(0, 160, 0.16),
    chime: () => kalimba([HIJAZ[4], HIJAZ[6], HIJAZ[7]], 0, 0.1),
    bust: () => { sand(0, 0.16); tone(330, 110, 0.7, 'triangle', 0.12, 0.1); },
    flip7: () => { flute([HIJAZ[3], HIJAZ[4], HIJAZ[5], HIJAZ[6], HIJAZ[7]], 0, 0.1); bell(1760, 0.6, 0.08, 1.2); },
    win: () => {
      flute([HIJAZ[0], HIJAZ[1], HIJAZ[2], HIJAZ[3], HIJAZ[4], HIJAZ[3], HIJAZ[2], HIJAZ[1], HIJAZ[2], HIJAZ[4], HIJAZ[6], HIJAZ[7]], 0.1, 0.28);
      for (let i = 0; i < 14; i++) thump(0.1 + i * 0.25, i % 2 ? 200 : 120, i % 2 ? 0.14 : 0.24);
      sand(3.4, 0.1); bell(880, 3.6, 0.1, 1.6);
    },
    hello: () => flute([HIJAZ[4], HIJAZ[5], HIJAZ[4]], 0, 0.12),
  },
});

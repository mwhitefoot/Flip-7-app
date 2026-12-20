/** Monsters: friendly one-eyed monsters, stomps and boings. */
import { defineTheme, randomAvatar, svg, tile, blush, hands, scatter, shade, isSad, isHappy } from './kit.js';
import { tone, thump, roar, marimba, arp, bubble } from '../sound.js';

const FOOT = '<ellipse rx="9" ry="12"/><circle cx="-7" cy="-13" r="3.4"/><circle cx="0" cy="-15" r="3.4"/><circle cx="7" cy="-13" r="3.4"/>';
const boing = (at = 0, f = 180, vol = 0.14) => { tone(f, f * 3, 0.16, 'triangle', vol, at); tone(f * 3, f * 1.6, 0.16, 'triangle', vol * 0.7, at + 0.16); };
/** Two mismatched eyes, one big and one small, for each mood. */
const eye = (x, y, r, mood) => {
  const base = `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/>`;
  if (mood === 'angry') return base + `<path d="M${x - r} ${y - r * 0.9} L${x + r} ${y - r * 0.2}" stroke="#2a1530" stroke-width="3.4" stroke-linecap="round"/><circle cx="${x}" cy="${y + r * 0.2}" r="${r * 0.45}" fill="#2a1530"/>`;
  if (isHappy(mood)) return base + `<path d="M${x - r * 0.65} ${y + 2} q${r * 0.65} ${-r * 0.75} ${r * 1.3} 0" stroke="#2a1530" stroke-width="${r > 8 ? 3 : 2.4}" fill="none" stroke-linecap="round"/>`;
  if (isSad(mood)) return base + `<path d="M${x - r} ${y - 1} q${r} ${-r * 0.7} ${r * 2} 0 v${-r} h${-r * 2}z" fill="#9aa0b4"/><circle cx="${x}" cy="${y + r * 0.3}" r="${r * 0.45}" fill="#2a1530"/>`;
  return base + `<circle cx="${x + r * 0.1}" cy="${y + r * 0.1}" r="${r * 0.58}" fill="#2a1530"/><circle cx="${x - r * 0.15}" cy="${y - r * 0.2}" r="${r * 0.2}" fill="#fff"/>`;
};
const bigEye = (mood) => eye(23, 31, 10, mood) + (mood === 'angry'
  ? '<circle cx="44" cy="33" r="6.5" fill="#fff"/><path d="M50 27 L38 31" stroke="#2a1530" stroke-width="2.6" stroke-linecap="round"/><circle cx="44" cy="34.5" r="3" fill="#2a1530"/>'
  : eye(44, 33, 6.5, mood));

export default defineTheme({
  id: 'monsters', name: 'Monsters', blurb: 'Friendly and fuzzy', group: 'Fantasy',
  hear: 'Boings, stomps, grumbly roars and a goofy marimba',
  mascotColor: '#3fc4b4',
  palette: {
    light: { bg: '#e2d6fb', card: '#fdfbff', ink: '#21153a', soft: '#53467a', line: '#eee7fc', field: '#ffffff', btn: '#5a2ec2', btnInk: '#ffffff', btnSh: '#3a1a85', sun: '#a8f06b', sunSh: '#5fa82a', accent: '#d6337e' },
    dark: { bg: '#170f2c', card: '#241947', ink: '#f6f1ff', soft: '#c3b6ea', line: '#3a2c6a', field: '#170f2c', btn: '#a8f06b', btnInk: '#170f2c', btnSh: '#5fa82a', sun: '#a8f06b', sunSh: '#5fa82a', accent: '#ff8fc7' },
  },
  avatar: (c, mood = 'wide') => svg(`<path d="M16 18 q-6 -12 2 -16 q0 8 6 12z M48 18 q6 -12 -2 -16 q0 8 -6 12z" fill="#fff4d6"/>
    <path d="M8 40 q0 -26 24 -26 q24 0 24 26 q0 20 -24 20 q-24 0 -24 -20z" fill="${c}"/>
    <path d="M20 15 q3 -6 6 0 q3 -6 6 0 q3 -6 6 0 q3 -6 6 0" fill="${c}"/>
    <path d="M8 40 l-4 3 5 1 -4 4 5 0 M56 40 l4 3 -5 1 4 4 -5 0" stroke="${c}" stroke-width="3" fill="none" stroke-linejoin="round"/><circle cx="14" cy="52" r="2" fill="${shade(c, -0.2)}"/><circle cx="52" cy="50" r="2.6" fill="${shade(c, -0.2)}"/>
    ${bigEye(mood)}
    ${mood === 'laugh' ? '<path d="M18 45 q14 15 28 0z" fill="#2a1530"/><path d="M22 46 l2.5 4 2.5 -4z M39 46 l2.5 4 2.5 -4z" fill="#fff"/><path d="M26 53 q6 -3 12 0 q-6 4 -12 0z" fill="#ff7f9a"/>' : isSad(mood) ? '<path d="M22 52 q10 -7 20 0" stroke="#2a1530" stroke-width="2.4" fill="none" stroke-linecap="round"/>' : '<path d="M20 46 q12 10 24 0z" fill="#2a1530"/><path d="M24 47 l2.5 4 2.5 -4z M35 47 l2.5 4 2.5 -4z" fill="#fff"/>'}
    ${blush(46, 13, 51)}`),
  mascotHands: () => hands('#3fc4b4', '<g fill="#fff4d6"><path d="M18 6 l3 -6 3 6z M28 4 l3 -6 3 6z M38 6 l3 -6 3 6z M62 6 l3 -6 3 6z M72 4 l3 -6 3 6z M82 6 l3 -6 3 6z"/></g>'),
  finish: (on) => svg(`<circle cx="12" cy="12" r="9" fill="#fff" stroke="#21153a" stroke-width="1.4"/><circle cx="12" cy="12" r="${on ? 5 : 3}" fill="${on ? '#5a2ec2' : '#c9c1dc'}"/>`, 'finish', '0 0 24 24'),
  pattern: () => tile(`<g fill="#5a2ec2" opacity=".15">${scatter(FOOT, [[40, 60, 1.1, -15], [70, 120, 1.1, 10], [190, 170, 1.2, -20], [220, 230, 1.1, 15]])}</g>${scatter('<circle r="10" fill="#fff"/><circle r="5" fill="#21153a"/><circle cx="-2" cy="-2" r="1.6" fill="#fff"/>', [[170, 50], [60, 210, 0.8], [130, 140, 0.7]])}`),
  decor: () => svg('<path d="M40 200 q0 -150 80 -150 q80 0 80 150z" fill="#b67bff"/><path d="M60 80 q6 -10 12 0 q6 -10 12 0 M150 70 q6 -10 12 0 q6 -10 12 0" stroke="#9a5ef0" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M62 56 q-14 -30 6 -40 q0 18 12 26z M178 56 q14 -30 -6 -40 q0 18 -12 26z" fill="#fff4d6"/><circle cx="94" cy="98" r="24" fill="#fff"/><circle cx="152" cy="106" r="14" fill="#fff"/><circle cx="96" cy="102" r="12" fill="#21153a"/><circle cx="153" cy="109" r="7" fill="#21153a"/><circle cx="91" cy="96" r="4" fill="#fff"/><path d="M86 140 q34 30 68 0z" fill="#21153a"/><path d="M96 142 l6 10 6 -10z M132 142 l6 10 6 -10z" fill="#fff"/>', 'deco big ground', '0 0 240 200'),
  flyer() { return { ...randomAvatar(this, ['#3fc4b4', '#ff8fc7', '#6fb7ff', '#ffb347', '#b67bff', '#ff7a5a']), glide: Math.random() < 0.3 }; },
  particles: { palette: ['#a8f06b', '#ff8fc7', '#6fb7ff', '#ffe066', '#b67bff'], shapes: ['circle', 'star', 'hex'] },
  words: { leader: 'Top monster', kicker: 'Monster champion', steady: 'Lurking nicely', ready: 'Ready to stomp', more: 'Stomp again!', deal: 'Unleash the game', again: 'New game, same monsters' },
  sfx: {
    tap: () => bubble(0, 260, 0.14),
    untap: () => tone(400, 200, 0.08, 'triangle', 0.12),
    chime: () => { boing(0, 220, 0.12); marimba([659, 784], 0.2, 0.1); },
    bust: () => { roar(0, 120, 0.8, 0.2); thump(0.1, 90, 0.3); },
    flip7: () => { thump(0, 110, 0.32); thump(0.25, 110, 0.32); boing(0.5, 200); boing(0.8, 260); roar(1, 160, 0.6, 0.14); },
    win: () => {
      marimba([392, 330, 392, 523, 494, 392, 330, 392, 587, 523, 494, 523], 0.1, 0.22);
      for (let i = 0; i < 8; i++) thump(0.1 + i * 0.45, 100, 0.26);
      for (let i = 0; i < 5; i++) boing(0.4 + i * 0.7 + Math.random() * 0.1, 160 + Math.random() * 120, 0.1);
      roar(3.2, 150, 0.9, 0.16);
    },
    hello: () => { boing(0, 200, 0.14); },
  },
});

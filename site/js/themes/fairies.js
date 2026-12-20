/** Fairies: flower crowns, wings and sparkle. */
import { defineTheme, randomAvatar, svg, tile, face, hands, scatter, shade, STAR, isSad } from './kit.js';
import { tone, bell, harp, arp, kalimba } from '../sound.js';

const PETAL = '<g><ellipse cx="0" cy="-6" rx="3.5" ry="6"/><ellipse cx="6" cy="0" rx="6" ry="3.5"/><ellipse cx="0" cy="6" rx="3.5" ry="6"/><ellipse cx="-6" cy="0" rx="6" ry="3.5"/></g>';
const twinkle = (at = 0, vol = 0.08) => [2093, 2637, 3136].forEach((f, i) => bell(f, at + i * 0.05, vol, 0.6));

export default defineTheme({
  id: 'fairies', name: 'Fairies', blurb: 'Wings and flower crowns', group: 'Fantasy',
  hear: 'Twinkles, harp sweeps and a music-box tune',
  mascotColor: '#c38bff',
  palette: {
    light: { bg: '#f7dcf3', card: '#fffaff', ink: '#2d1236', soft: '#664472', line: '#f8e8f6', field: '#ffffff', btn: '#8c3fc9', btnInk: '#ffffff', btnSh: '#5d2190', sun: '#ffe066', sunSh: '#c4a21a', accent: '#d4337e' },
    dark: { bg: '#1c1230', card: '#2a1d45', ink: '#fbf2ff', soft: '#cdb8e8', line: '#3f2d63', field: '#1c1230', btn: '#e3b5ff', btnInk: '#22113a', btnSh: '#a46fd1', sun: '#ffe066', sunSh: '#c4a21a', accent: '#ff8fc7' },
  },
  avatar: (c, mood = 'wide') => svg(`<ellipse cx="11" cy="28" rx="11" ry="15" fill="#eaf6ff" opacity=".85" stroke="#b9dcf7" stroke-width="1" transform="rotate(-25 11 28)"/><ellipse cx="53" cy="28" rx="11" ry="15" fill="#eaf6ff" opacity=".85" stroke="#b9dcf7" stroke-width="1" transform="rotate(25 53 28)"/>
    <ellipse cx="13" cy="46" rx="7" ry="9" fill="#eaf6ff" opacity=".85" transform="rotate(30 13 46)"/><ellipse cx="51" cy="46" rx="7" ry="9" fill="#eaf6ff" opacity=".85" transform="rotate(-30 51 46)"/>
    <ellipse cx="32" cy="38" rx="20" ry="20" fill="${c}"/>
    <ellipse cx="25" cy="26" rx="6" ry="3" fill="#fff" opacity=".35" transform="rotate(-20 25 26)"/>
    <g fill="#ff8fc7">${scatter('<circle r="3.4"/>', [[18, 20], [46, 20]])}</g><g fill="#ffe066">${scatter('<circle r="3.4"/>', [[25, 16], [39, 16]])}</g><circle cx="32" cy="14.5" r="3.8" fill="#8fe3a8"/>
    ${face(mood, { dy: 1, mouthY: 47, blushY: 44 })}
    ${isSad(mood) ? '' : `<path transform="translate(51 4) scale(.42)" d="${STAR}" fill="#ffe066"/>`}`),
  mascotHands: () => hands('#c38bff'),
  finish: (on) => svg(`<g transform="translate(12 12)" fill="${on ? '#ff8fc7' : '#e8d4ef'}">${PETAL}</g><circle cx="12" cy="12" r="2.6" fill="${on ? '#ffe066' : '#f5eef7'}"/>`, 'finish', '0 0 24 24'),
  trophy: svg(`<path d="M30 38 L30 14" stroke="#c38bff" stroke-width="3"/><path transform="translate(17 0) scale(1.1)" d="${STAR}" fill="#ffe066" stroke="#2d1236" stroke-width="1.5"/>`, 'trophy', '0 0 60 40'),
  pattern: () => tile(`<g fill="#ff8fc7" opacity=".45">${scatter(PETAL, [[40, 40], [190, 70, 0.8], [100, 190, 1.1], [230, 220, 0.7]])}</g><g fill="#c38bff" opacity=".45">${scatter(PETAL, [[150, 150, 0.8], [30, 230, 0.7]])}</g><g fill="#ffe066">${scatter(`<path transform="scale(.4) translate(-12 -12)" d="${STAR}"/>`, [[100, 60], [220, 140], [60, 130], [170, 240]])}</g>`),
  decor: () => svg(`<path d="M120 196 q-6 -60 0 -110" stroke="#5fa83a" stroke-width="6" fill="none"/><path d="M120 150 q30 -20 44 -6 q-20 18 -44 6z" fill="#7cc35a"/><g transform="translate(120 70) scale(5)" fill="#ff8fc7">${PETAL}</g><circle cx="120" cy="70" r="12" fill="#ffe066"/>${scatter(`<path transform="scale(.8) translate(-12 -12)" d="${STAR}" fill="#ffe066"/>`, [[50, 50], [190, 40], [200, 120], [40, 130]])}`, 'deco big', '0 0 240 200'),
  flyer() { return { ...randomAvatar(this, ['#c38bff', '#ff8fc7', '#8fe3a8', '#7cc6ff', '#ffb36b']), glide: true }; },
  particles: { palette: ['#ffe066', '#ff8fc7', '#c38bff', '#ffffff', '#8fe3a8'], shapes: ['star', 'spark', 'heart'] },
  words: { leader: 'Fairy queen', kicker: 'Most magical', steady: 'Fluttering along', ready: 'Ready to sparkle', more: 'Sparkle again!', deal: 'Sprinkle the dust', again: 'New game, same glade' },
  sfx: {
    tap: () => bell(2349, 0, 0.08, 0.5),
    untap: () => bell(1760, 0, 0.06, 0.4),
    chime: () => twinkle(0, 0.09),
    bust: () => { tone(1500, 400, 0.6, 'sine', 0.12); bell(523, 0.35, 0.08, 1); },
    flip7: () => { harp(0, true, 0.09, true); twinkle(0.6, 0.09); },
    win: () => {
      kalimba([1047, 1319, 1568, 1319, 1175, 1047, 1175, 1319, 1568, 2093, 1568], 0.1, 0.24);
      harp(0.05, true, 0.07, true); harp(2.8, false, 0.06, true);
      for (let i = 0; i < 6; i++) twinkle(0.6 + i * 0.55, 0.06);
    },
    hello: () => { twinkle(0, 0.09); arp([1568, 2093], { type: 'sine', step: 0.1, at: 0.2, vol: 0.08 }); },
  },
});

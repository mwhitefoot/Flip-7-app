/** Fireworks: rockets, sparklers and big bangs. Night only. */
import { defineTheme, randomAvatar, svg, tile, eyes, mouth, blush, hands, scatter, shade, pick } from './kit.js';
import { tone, noise, thump } from '../sound.js';

const BURST = (c) => `<g stroke="${c}" stroke-width="2.4" stroke-linecap="round">${[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((r) => `<path d="M0 -6 V-16" transform="rotate(${r})"/>`).join('')}</g><g fill="${c}">${[15, 75, 135, 195, 255, 315].map((r) => `<circle cy="-20" r="1.8" transform="rotate(${r})"/>`).join('')}</g>`;
const whistle = (at = 0, from = 900, to = 2400, vol = 0.07) => tone(from, to, 0.7, 'sine', vol, at);
const bang = (at = 0, vol = 0.3) => { thump(at, 90, vol); noise(0.9, 2400, 200, vol * 0.6, at, 0.6); };
const crackle = (at = 0, n = 10, vol = 0.1) => { for (let i = 0; i < n; i++) noise(0.02, 5000, 3500, vol, at + Math.random() * 0.6, 3); };

export default defineTheme({
  id: 'fireworks', name: 'Fireworks', blurb: 'Rockets and sparklers', group: 'Seasons',
  hear: 'Whistling rockets, big bangs and crackles',
  mascotColor: '#ff4f6d',
  palette: { dark: { bg: '#0e1028', card: '#1a1d44', ink: '#f5f3ff', soft: '#b8b6e6', line: '#2d3170', field: '#0e1028', btn: '#ffcf33', btnInk: '#1a1206', btnSh: '#b8901c', sun: '#ffcf33', sunSh: '#b8901c', accent: '#ff6fae' } },
  avatar: (c, mood = 'wide') => svg(`<path d="M25 53 q7 16 14 0" fill="#ffcf33"/><path d="M28 53 q4 10 8 0" fill="#ff7a2a"/>
    <path d="M18 38 l-10 16 h12z M46 38 l10 16 h-12z" fill="${shade(c, -0.25)}"/>
    <rect x="17" y="20" width="30" height="35" rx="9" fill="${c}"/>
    <path d="M17 26 Q32 -4 47 26z" fill="${shade(c, -0.25)}"/><circle cx="32" cy="6" r="2.6" fill="#ffcf33"/>
    <path d="M17 52 h30" stroke="#fff" stroke-width="3" opacity=".55"/>
    ${eyes(mood, 0)}${mouth(mood, 45)}${blush(43, 21, 43)}`),
  mascotHands: () => hands('#ff4f6d'),
  finish: (on) => svg(`<g transform="translate(12 12) scale(.55)">${BURST(on ? '#ffcf33' : '#4a4f8a')}</g>`, 'finish', '0 0 24 24'),
  pattern: () => tile(`<g opacity=".55">${scatter(BURST('#ff6fae'), [[60, 60, 1.2]])}${scatter(BURST('#ffcf33'), [[190, 150, 1.4]])}${scatter(BURST('#7cc6ff'), [[70, 210, 0.9]])}</g><g fill="#fff">${scatter('<circle r="1.2"/>', [[140, 30], [230, 40], [20, 130], [130, 100], [240, 240], [150, 230]])}</g>`),
  decor: () => svg(`<g transform="translate(70 60) scale(2.8)">${BURST('#ffcf33')}</g><g transform="translate(170 50) scale(2.2)">${BURST('#ff6fae')}</g><g transform="translate(130 120) scale(1.8)">${BURST('#7cc6ff')}</g><path d="M70 200 q2 -70 0 -80 M170 200 q-4 -80 0 -96" stroke="#ffcf33" stroke-width="2" stroke-dasharray="3 6" opacity=".7"/>`, 'deco big', '0 0 240 200'),
  flyer() {
    if (Math.random() < 0.4) return { glide: false, svg: svg(`<g transform="translate(32 32) scale(1.5)">${BURST(pick(['#ffcf33', '#ff6fae', '#7cc6ff', '#8fe3a8']))}</g>`) };
    return { ...randomAvatar(this, ['#ff4f6d', '#4da6ff', '#ffb347', '#9b6cf0', '#3fd48a']), glide: true };
  },
  particles: { palette: ['#ffcf33', '#ff6fae', '#7cc6ff', '#8fe3a8', '#ffffff', '#ff7a2a'], shapes: ['spark', 'star', 'circle'] },
  words: { leader: 'Brightest spark', kicker: 'Star of the show', steady: 'Fizzing nicely', ready: 'Light the fuse', more: 'Fire again!', deal: 'Light it up', again: 'New show, same crowd' },
  sfx: {
    tap: () => { noise(0.06, 5000, 3000, 0.3, 0, 1.5); tone(2400, 2000, 0.06, 'sine', 0.12); },
    untap: () => tone(1200, 700, 0.07, 'sine', 0.1),
    chime: () => whistle(0, 1200, 2600, 0.08),
    bust: () => { noise(0.8, 3000, 300, 0.16, 0, 1); tone(500, 120, 0.7, 'sine', 0.1); },
    flip7: () => { whistle(0); bang(0.7); crackle(0.8); whistle(0.3, 1000, 2800); bang(1, 0.26); crackle(1.1); },
    win: () => {
      for (let i = 0; i < 6; i++) { const t = i * 0.55 + Math.random() * 0.15; whistle(t, 800 + Math.random() * 400, 2200 + Math.random() * 800, 0.06); bang(t + 0.7, 0.22 + Math.random() * 0.08); crackle(t + 0.8, 8, 0.08); }
    },
    hello: () => whistle(0, 900, 2200, 0.09),
  },
});

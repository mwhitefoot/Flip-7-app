/** Owls: moonlit woods and hoots. Night only. */
import { defineTheme, randomAvatar, svg, tile, eyes, hands, scatter, shade, isSad } from './kit.js';
import { tone, warble, harp, bell, noise } from '../sound.js';

const LEAF = '<path d="M0 0 q8 -12 18 -6 q-6 12 -18 6z"/>';
const hoot = (at = 0, f = 420, vol = 0.16) => { warble(f, 0.22, at, vol, 5, 0.02); tone(f * 0.94, f * 0.88, 0.32, 'sine', vol * 0.8, at + 0.24); };

export default defineTheme({
  id: 'owls', name: 'Owls', blurb: 'Moonlit woods', group: 'Animals',
  hear: 'Soft hoots, rustling leaves, a harp and night bells',
  mascotColor: '#a8774a',
  palette: { dark: { bg: '#141a30', card: '#1f2745', ink: '#f6f2ff', soft: '#b9b4dc', line: '#313b66', field: '#141a30', btn: '#ffcf5c', btnInk: '#1a1530', btnSh: '#b8901c', sun: '#ffcf5c', sunSh: '#b8901c', accent: '#ff9f6b' } },
  avatar: (c, mood = 'wide') => svg(`<path d="M12 10 l8 14 -12 2z M52 10 l-8 14 12 2z" fill="${shade(c, -0.3)}"/>
    <ellipse cx="32" cy="38" rx="25" ry="23" fill="${c}"/>
    <path d="M22 50 l3 3 3 -3 M30 54 l3 3 3 -3 M38 50 l3 3 3 -3" stroke="${shade(c, 0.45)}" stroke-width="1.8" fill="none" stroke-linecap="round"/>
    <circle cx="22.5" cy="35" r="10" fill="${shade(c, 0.7)}"/><circle cx="41.5" cy="35" r="10" fill="${shade(c, 0.7)}"/>
    ${isSad(mood) ? `<path d="M13 26 l10 4 M51 26 l-10 4" stroke="${shade(c, -0.4)}" stroke-width="3" stroke-linecap="round"/>` : ''}
    ${eyes(mood, -1)}<path d="M29 41 l3 6 3 -6z" fill="#ffb547" stroke="#c47a10" stroke-width="1"/>`),
  mascotHands: () => hands('#7a5230', '<path d="M22 16 l3 6 M30 16 v7 M38 16 l-3 6 M66 16 l3 6 M74 16 v7 M82 16 l-3 6" stroke="#ffb547" stroke-width="2.5" stroke-linecap="round"/>'),
  finish: (on) => svg(`<circle cx="12" cy="12" r="9" fill="${on ? '#ffcf5c' : '#4a5584'}"/><circle cx="16" cy="9" r="8" fill="${on ? 'none' : '#1f2745'}"/>`, 'finish', '0 0 24 24'),
  pattern: () => tile(`<g fill="#fff">${scatter('<circle r="1.3"/>', [[20, 20], [80, 50], [150, 20], [230, 60], [40, 130], [120, 110], [200, 160], [60, 230], [170, 240]])}</g><g fill="#ffcf5c" opacity=".9"><circle cx="190" cy="70" r="14"/><circle cx="197" cy="64" r="12" fill="#141a30"/></g><g fill="#5b7a4a" opacity=".45">${scatter(LEAF, [[30, 180, 1.2, -20], [110, 200, 1, 40], [230, 220, 1.1, 160], [100, 60, 0.9, 200]])}</g>`),
  decor: () => svg('<circle cx="160" cy="70" r="52" fill="#ffe8a3"/><circle cx="144" cy="56" r="8" fill="#f5d27a"/><circle cx="176" cy="88" r="11" fill="#f5d27a"/><path d="M0 150 q60 -24 120 -10 q40 10 120 -16" stroke="#5a3a22" stroke-width="12" fill="none" stroke-linecap="round"/><g fill="#5b7a4a">' + scatter(LEAF, [[40, 136, 1.6, -40], [96, 140, 1.4, 200], [200, 126, 1.6, -30]]) + '</g>', 'deco big', '0 0 240 200'),
  flyer() {
    if (Math.random() < 0.3) return { glide: true, svg: svg('<path d="M8 40 q20 -30 50 -28 q-10 10 -20 14 q-16 8 -30 14z" fill="#f6f2ff"/><path d="M14 38 q18 -14 40 -24" stroke="#b9b4dc" stroke-width="2" fill="none"/>') };
    return randomAvatar(this, ['#a8774a', '#8a6a50', '#c9a27a', '#7a8aa8', '#d9c8b0']);
  },
  particles: { palette: ['#ffcf5c', '#f6f2ff', '#b9b4dc', '#7ddc6a', '#ff9f6b'], shapes: ['star', 'leaf', 'circle'] },
  words: { leader: 'Wisest owl', kicker: 'Night champion', steady: 'Keeping watch', ready: 'Ready? Hoo!', more: 'Hoot again!', deal: "Who's playing?", again: 'New game, same flock' },
  sfx: {
    tap: () => bell(1760, 0, 0.08, 0.5),
    untap: () => bell(1320, 0, 0.06, 0.4),
    chime: () => { bell(1047, 0, 0.1, 1); bell(1319, 0.12, 0.09, 1); bell(1568, 0.24, 0.08, 1.2); },
    bust: () => { hoot(0, 330, 0.16); noise(0.4, 2500, 1200, 0.06, 0.1, 1); },
    flip7: () => { harp(0, true, 0.09); hoot(0.55, 440, 0.14); bell(2093, 0.95, 0.08, 1.2); },
    win: () => {
      harp(0, true, 0.09, true);
      [523, 659, 784, 659, 880, 784, 659, 784, 1047].forEach((f, i) => bell(f, 0.6 + i * 0.32, 0.1, 1.2));
      for (let i = 0; i < 4; i++) hoot(0.9 + i * 0.85, 380 + Math.random() * 80, 0.12);
    },
    hello: () => hoot(0, 420, 0.17),
  },
});

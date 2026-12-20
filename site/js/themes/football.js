/** Football: balls, goal nets, whistles and the crowd. */
import { defineTheme, randomAvatar, svg, tile, face, hands, scatter, shade } from './kit.js';
import { tone, noise, thump, brass, warble } from '../sound.js';

/** A ball: white with five-sided patches in colour c. */
const BALL = (c, r = 20) => `<circle r="${r}" fill="#fff" stroke="#2b2f36" stroke-width="${r / 12}"/><path d="M0 ${-r * 0.32} l${r * 0.3} ${r * 0.22} -${r * 0.12} ${r * 0.36} h-${r * 0.36} l-${r * 0.12} -${r * 0.36}z" fill="${c}"/>`;
const whistle = (at = 0, dur = 0.3, vol = 0.1) => warble(2900, dur, at, vol, 28, 0.04);
const crowd = (at = 0, dur = 1.6, vol = 0.12) => { noise(dur, 900, 1400, vol, at, 0.4); noise(dur, 2200, 2600, vol * 0.5, at, 0.5); };
const kickBall = (at = 0, vol = 0.24) => { thump(at, 160, vol); noise(0.04, 1500, 800, vol * 0.4, at, 2); };

export default defineTheme({
  id: 'football', name: 'Football', blurb: 'Goals and big crowds', group: 'Fun',
  hear: "Referee's whistle, a roaring crowd and a brass chant",
  mascotColor: '#2f6fd1',
  palette: {
    light: { bg: '#cfeec0', card: '#fbfff8', ink: '#122012', soft: '#3f5a3f', line: '#e2f4da', field: '#ffffff', btn: '#1e6b2a', btnInk: '#ffffff', btnSh: '#11421a', sun: '#ffd23f', sunSh: '#b8901c', accent: '#2f6fd1' },
    dark: { bg: '#0e1a12', card: '#18291d', ink: '#f2fff2', soft: '#b0d0b6', line: '#284530', field: '#0e1a12', btn: '#7ddc6a', btnInk: '#0e1a12', btnSh: '#3f9a33', sun: '#ffd23f', sunSh: '#b8901c', accent: '#7cb6ff' },
  },
  avatar: (c, mood = 'wide') => svg(`<circle cx="32" cy="34" r="27" fill="#fff" stroke="#2b2f36" stroke-width="2.5"/>
    <g fill="${c}"><path d="M32 7 l7 5 -2 6 h-10 l-2 -6z"/><path d="M6 26 l7 -2 4 6 -3 8 -7 1 q-3 -6 -1 -13z"/><path d="M58 26 l-7 -2 -4 6 3 8 7 1 q3 -6 1 -13z"/><path d="M15 54 l3 -7 h8 l2 7 q-7 4 -13 0z"/><path d="M49 54 l-3 -7 h-8 l-2 7 q7 4 13 0z"/></g>
    <path d="M27 18 L17 30 M37 18 L47 30 M18 38 L22 47 M46 38 L42 47 M28 54 h8" stroke="#c9ced6" stroke-width="1.4"/>
    ${face(mood, { dy: -1, mouthY: 44, blushY: 42 })}`),
  mascotHands: () => hands('#2f6fd1'),
  finish: (on) => svg(`<g transform="translate(12 12)">${BALL(on ? '#2b2f36' : '#d8ddd6', 9)}</g>`, 'finish', '0 0 24 24'),
  trophy: svg('<path d="M16 2 h28 v8 q0 14 -14 16 q-14 -2 -14 -16z" fill="#ffd23f" stroke="#122012" stroke-width="2.5"/><path d="M16 6 q-10 0 -8 8 q2 6 10 6 M44 6 q10 0 8 8 q-2 6 -10 6" stroke="#ffd23f" stroke-width="3" fill="none"/><rect x="26" y="26" width="8" height="6" fill="#ffd23f"/><rect x="18" y="32" width="24" height="6" rx="2" fill="#ffd23f" stroke="#122012" stroke-width="2"/>', 'trophy', '0 0 60 40'),
  pattern: () => tile(`<g stroke="#fff" stroke-width="3" fill="none" opacity=".7"><path d="M130 0 V260"/><circle cx="130" cy="130" r="40"/><circle cx="130" cy="130" r="3" fill="#fff"/></g>${scatter(BALL('#2b2f36', 12), [[50, 50], [210, 200]])}<g fill="#ffd23f" opacity=".8"><path d="M200 40 l3 8 8 0 -6 5 2 8 -7 -5 -7 5 2 -8 -6 -5 8 0z"/></g>`),
  decor: () => svg('<path d="M30 60 H210 V190" stroke="#fff" stroke-width="8" fill="none"/><path d="M30 60 V190" stroke="#fff" stroke-width="8"/><g stroke="#fff" stroke-width="1.5" opacity=".6">' + [50, 70, 90, 110, 130, 150, 170, 190].map((x) => `<path d="M${x} 64 V190"/>`).join('') + [80, 100, 120, 140, 160, 180].map((y) => `<path d="M34 ${y} H206"/>`).join('') + '</g><path d="M0 190 h240 v10 h-240z" fill="#3f9a33"/><g transform="translate(120 160)">' + BALL('#2b2f36', 20) + '</g>', 'deco big ground', '0 0 240 200'),
  flyer() {
    if (Math.random() < 0.35) return { glide: false, svg: svg(`<g transform="translate(32 32)">${BALL('#2b2f36', 24)}</g>`) };
    return randomAvatar(this, ['#2f6fd1', '#e3262f', '#2f9d55', '#ffb12b', '#8e44ad', '#2b2f36']);
  },
  particles: { palette: ['#ffd23f', '#ffffff', '#2f6fd1', '#e3262f', '#3fd48a'], shapes: ['rect', 'star', 'circle'] },
  words: { leader: 'Top of the league', kicker: 'Player of the match', steady: 'Holding the line', ready: 'Ready for kick-off', more: 'Rematch!', deal: 'Kick off', again: 'New match, same teams' },
  sfx: {
    tap: () => kickBall(0, 0.22),
    untap: () => thump(0, 120, 0.16),
    chime: () => whistle(0, 0.22, 0.1),
    bust: () => { noise(1.2, 1400, 400, 0.14, 0, 0.5); tone(300, 180, 1, 'sine', 0.06); },
    flip7: () => { kickBall(0); crowd(0.15, 1.6, 0.14); whistle(0.2, 0.2, 0.08); whistle(0.5, 0.2, 0.08); },
    win: () => {
      whistle(0, 0.25, 0.1); whistle(0.35, 0.25, 0.1); whistle(0.7, 0.8, 0.1);
      crowd(0.6, 3.6, 0.13);
      [392, 392, 392, 330, 392, 440, 392, 330, 294, 330, 392].forEach((f, i) => brass(f, 0.26, 1 + i * 0.28, 0.14));
      for (let i = 0; i < 6; i++) thump(1 + i * 0.56, 100, 0.22);
    },
    hello: () => whistle(0, 0.3, 0.1),
  },
});

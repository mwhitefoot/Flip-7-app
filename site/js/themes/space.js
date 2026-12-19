/** Space: aliens, rockets and lasers. */
import { defineTheme, svg, tile, pick, eyes, hands, blush, STAR } from './kit.js';
import { tone, arp, laser, noise, warble } from '../sound.js';
const smile = (y = 45) => `<path d="M28 ${y} q4 4 8 0" stroke="#2a1530" stroke-width="2" fill="none" stroke-linecap="round"/>`;
const frown = (y = 47) => `<path d="M28 ${y} q4 -3.5 8 0" stroke="#2a1530" stroke-width="2" fill="none" stroke-linecap="round"/>`;

export default defineTheme({
  id: 'space', name: 'Space', blurb: 'Aliens and rockets', group: 'Explore', hear: 'Bloops, lasers, a theremin and a rocket lift-off',
  palette: { dark: { bg: '#17153b', card: '#25225c', ink: '#f3f0ff', soft: '#b3adeb', line: '#3a3688', field: '#1b1946', btn: '#ffb347', btnInk: '#1b1440', btnSh: '#b8741c', sun: '#ffd84d', sunSh: '#b8901c', accent: '#ff6fae' } },
  mascotColor: '#4fd17a',
  avatar: (c, mood = 'wide') => svg(`<path d="M22 18 L15 5 M42 18 L49 5" stroke="${c}" stroke-width="3" stroke-linecap="round"/>
    <circle cx="15" cy="5" r="4" fill="#ffd84d"/><circle cx="49" cy="5" r="4" fill="#ffd84d"/>
    <ellipse cx="32" cy="36" rx="25" ry="22" fill="${c}"/>
    <ellipse cx="25" cy="22" rx="8" ry="4" fill="#fff" opacity=".3" transform="rotate(-20 25 22)"/>
    <circle cx="47" cy="47" r="2.2" fill="#fff" opacity=".25"/><circle cx="15" cy="30" r="1.6" fill="#fff" opacity=".25"/>
    ${eyes(mood, -1)}${mood === 'sad' ? frown(48) : smile(45)}${blush(42)}`),
  mascotHands: () => svg('<ellipse cx="30" cy="14" rx="13" ry="10" fill="#4fd17a"/><ellipse cx="74" cy="14" rx="13" ry="10" fill="#4fd17a"/><circle cx="24" cy="9" r="3" fill="#3aa65e"/><circle cx="36" cy="9" r="3" fill="#3aa65e"/><circle cx="68" cy="9" r="3" fill="#3aa65e"/><circle cx="80" cy="9" r="3" fill="#3aa65e"/>', 'paws', '0 0 104 30'),
  finish: (done) => svg(`<circle cx="12" cy="12" r="7" fill="${done ? '#ffb347' : '#8a84d6'}"/><ellipse cx="12" cy="12" rx="11.5" ry="3.6" fill="none" stroke="${done ? '#ffd84d' : '#c9c4ff'}" stroke-width="1.8" transform="rotate(-20 12 12)"/>`, 'finish', '0 0 24 24'),
  trophy: svg(`<path d="M18 2 h24 l-6 14 h-12z" fill="#ff6fae"/><circle cx="30" cy="26" r="13" fill="#ffd84d" stroke="#1b1440" stroke-width="2.5"/><path transform="translate(22 18) scale(.68)" d="${STAR}" fill="#ff8c42"/>`, 'trophy', '0 0 60 40'),
  pattern: () => tile(`<g fill="#fff"><circle cx="20" cy="30" r="1.4" opacity=".8"/><circle cx="90" cy="14" r="1" opacity=".6"/><circle cx="140" cy="60" r="1.6" opacity=".9"/><circle cx="230" cy="30" r="1.1" opacity=".7"/><circle cx="60" cy="120" r="1" opacity=".6"/><circle cx="200" cy="150" r="1.4" opacity=".8"/><circle cx="30" cy="220" r="1.2" opacity=".7"/><circle cx="120" cy="200" r="1" opacity=".5"/><circle cx="250" cy="240" r="1.3" opacity=".7"/></g><g fill="#ffd84d" opacity=".8"><path d="M180 92 l2 6 6 2 -6 2 -2 6 -2 -6 -6 -2 6 -2z"/><path d="M70 170 l1.4 4 4 1.4 -4 1.4 -1.4 4 -1.4 -4 -4 -1.4 4 -1.4z"/></g><g opacity=".35"><circle cx="210" cy="210" r="16" fill="#ff6fae"/><ellipse cx="210" cy="210" rx="27" ry="7" fill="none" stroke="#ffd84d" stroke-width="2.5" transform="rotate(-18 210 210)"/><circle cx="50" cy="60" r="9" fill="#8a84d6"/><circle cx="47" cy="57" r="2" fill="#6b64c8"/></g><path d="M110 120 l40 -16" stroke="#fff" stroke-width="1.4" opacity=".35" stroke-linecap="round"/>`),
  decor: () => svg('<defs><radialGradient id="pl" cx="40%" cy="35%"><stop offset="0" stop-color="#ffb08a"/><stop offset="1" stop-color="#e0507a"/></radialGradient></defs><circle cx="100" cy="100" r="70" fill="url(#pl)"/><path d="M48 70 q52 -16 104 6" stroke="#fff" stroke-width="5" opacity=".25" fill="none"/><path d="M40 112 q60 -14 120 4" stroke="#7a2050" stroke-width="7" opacity=".25" fill="none"/><ellipse cx="100" cy="100" rx="100" ry="22" fill="none" stroke="#ffd84d" stroke-width="7" transform="rotate(-12 100 100)"/>', 'deco big low', '-10 0 220 200')
    + svg('<circle cx="40" cy="40" r="30" fill="#c9c4ff"/><circle cx="30" cy="32" r="6" fill="#a59fe8"/><circle cx="50" cy="50" r="4" fill="#a59fe8"/>', 'deco small', '0 0 80 80'),
  flyer() {
    if (Math.random() < 0.6) {
      const c = pick(['#ff6fae', '#4da6ff', '#ffb347', '#9b6cf0']);
      return { glide: true, svg: svg(`<path d="M4 32 q8 -10 18 -6 q-8 6 -18 6 q8 2 18 6 q-10 4 -18 -6z" fill="#ffd84d"/><path d="M8 32 q6 -5 14 -3 q-6 3 -14 3 q6 1 14 3 q-8 2 -14 -3z" fill="#ff7a3d"/><path d="M20 24 h28 q14 0 16 8 q-2 8 -16 8 h-28z" fill="#f4f2ff"/><path d="M50 24 q12 1 14 8 q-2 7 -14 8z" fill="${c}"/><circle cx="38" cy="32" r="5" fill="#4da6ff" stroke="#1b1440" stroke-width="2"/><path d="M24 24 l-6 -9 h10 l6 9z M24 40 l-6 9 h10 l6 -9z" fill="${c}"/>`, 'av') };
    }
    return { glide: false, svg: this.avatar(pick(['#4fd17a', '#ff6fae', '#4da6ff', '#ffb347', '#9b6cf0']), pick(['happy', 'wide'])) };
  },
  particles: { palette: ['#ffd84d', '#ff6fae', '#8ad8ff', '#c9c4ff', '#fff', '#ffb347'], shapes: ['star', 'spark', 'circle'] },
  words: { leader: 'Mission leader', kicker: 'Galactic champion', steady: 'Steady orbit', ready: 'Ready for launch', more: 'Launch again!', deal: 'Launch the game', again: 'New mission, same crew' },
  sfx: {
    tap: () => tone(320, 760, 0.09, 'sine', 0.13),
    untap: () => tone(640, 240, 0.1, 'sine', 0.09),
    chime: () => [880, 1175, 1568, 1760, 2349].forEach((f, i) => { tone(f, f, 0.5, 'sine', 0.08, i * 0.07); tone(f, f, 0.5, 'sine', 0.03, i * 0.07 + 0.18); }),
    bust: () => { tone(600, 50, 0.8, 'sawtooth', 0.1); noise(0.5, 400, 80, 0.12, 0.1); },
    flip7: () => { laser(0, 900, 2600); laser(0.12, 1100, 3000); laser(0.24, 1300, 3400); warble(1568, 0.6, 0.35, 0.1, 9, 0.05); },
    win: () => {
      noise(2.2, 200, 4000, 0.18, 0, 0.7);                            // rocket lift-off whoosh
      [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => warble(f, 0.45, 0.6 + i * 0.28, 0.12, 6, 0.03)); // theremin tune
      for (let i = 0; i < 8; i++) laser(2.6 + i * 0.18 + Math.random() * 0.1, 2200, 300, 0.07);
      arp([1047, 1319, 1568, 2093], { type: 'sine', step: 0.09, at: 4.2, dur: 0.8, vol: 0.12 });
    },
    hello: () => warble(660, 0.7, 0, 0.12, 8, 0.1),
  },
});

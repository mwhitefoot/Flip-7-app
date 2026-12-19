/**
 * themes.js - The four worlds: Cats, Space, Castles and Future.
 *
 * A theme supplies everything that gives the app its character. Colours and
 * fonts live in css/app.css under :root[data-skin="<id>"]; this file supplies:
 *
 *   name, blurb        shown in the theme picker
 *   tile               picker tile colours {bg, ink}
 *   mascotColor        colour of the theme's own character (setup screen, header)
 *   meta               browser bar colour
 *   avatar(c, mood)    a player's character in colour c; mood 'happy' | 'sad' | 'wide'
 *   mascot()           the character peeking over the setup card
 *   finish(done)       icon at the end of each progress track
 *   trophy             icon above the winner's character
 *   pattern()          tiled page background (CSS url)
 *   decor()            backdrop for the winner screen
 *   flyer()            something that flies across the winner screen: {svg, glide}
 *   particles          {palette, shapes} for confetti bursts and rain
 *   words              wording used around the app
 *   sfx                tap, untap, chime, bust, flip7, win, hello
 *
 * All artwork is original inline SVG. Colours passed to avatar() are trusted:
 * they only ever come from rules.COLORS.
 */
import { tone, arp, brass, bell, laser, noise, meow, warble, chirp } from './sound.js';

const STAR = 'M12 0l3.5 7.6 8.3 1-6.1 5.7 1.6 8.2L12 18.4 4.7 22.5l1.6-8.2L.2 8.6l8.3-1z';
const svg = (body, cls = 'av', vb = '0 0 64 64') => `<svg class="${cls}" viewBox="${vb}" aria-hidden="true">${body}</svg>`;
const url = (s) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="260" height="260">${s}</svg>`)}")`;
const pick = (a) => a[Math.floor(Math.random() * a.length)];

/** Dark-ink eyes shared by the cat, alien and knight. */
const EYES = {
  happy: '<path d="M19 36 q4 -5 8 0 M37 36 q4 -5 8 0" stroke="#2a1530" stroke-width="2.8" fill="none" stroke-linecap="round"/>',
  sad: '<path d="M19 33 l7 3 M45 33 l-7 3" stroke="#2a1530" stroke-width="2.6" stroke-linecap="round"/><ellipse cx="23" cy="39" rx="2.8" ry="3.4" fill="#2a1530"/><ellipse cx="41" cy="39" rx="2.8" ry="3.4" fill="#2a1530"/>',
  wide: '<ellipse cx="23" cy="36" rx="4.6" ry="5.4" fill="#2a1530"/><ellipse cx="41" cy="36" rx="4.6" ry="5.4" fill="#2a1530"/><circle cx="21.4" cy="34" r="1.8" fill="#fff"/><circle cx="39.4" cy="34" r="1.8" fill="#fff"/><circle cx="25" cy="38.4" r=".9" fill="#fff"/><circle cx="43" cy="38.4" r=".9" fill="#fff"/>',
};
const eyes = (mood, dy = 0) => `<g transform="translate(0 ${dy})">${EYES[mood] || EYES.wide}</g>`;
const smile = (y = 45) => `<path d="M28 ${y} q4 4 8 0" stroke="#2a1530" stroke-width="2" fill="none" stroke-linecap="round"/>`;
const frown = (y = 47) => `<path d="M28 ${y} q4 -3.5 8 0" stroke="#2a1530" stroke-width="2" fill="none" stroke-linecap="round"/>`;
const blush = (y = 43) => `<ellipse cx="15" cy="${y}" rx="4.4" ry="2.6" fill="#ff7fa8" opacity=".6"/><ellipse cx="49" cy="${y}" rx="4.4" ry="2.6" fill="#ff7fa8" opacity=".6"/>`;

/* ======================================================================= */
/* Cats                                                                     */
/* ======================================================================= */
const CAT_HEAD = 'M9 27 Q8 12 12 5 Q20 8 26 15 Q32 13.5 38 15 Q44 8 52 5 Q56 12 55 27 Q59 34 57 42 Q53 57 32 57 Q11 57 7 42 Q5 34 9 27Z';
const cats = {
  id: 'cats', name: 'Cats', blurb: 'Purrs and meows', meta: '#ffb5ca',
  mascotColor: '#ff8a3d', tile: { bg: '#ffb5ca', ink: '#3a1f3d' },
  avatar: (c, mood = 'wide') => svg(`<path d="${CAT_HEAD}" fill="${c}"/>
    <path d="M13.5 10 Q16 17 15 22 L22 16.5Z M50.5 10 Q48 17 49 22 L42 16.5Z" fill="#ffd0dc" opacity=".8"/>
    <ellipse cx="32" cy="47" rx="11" ry="7.5" fill="#fff" opacity=".35"/>${eyes(mood)}
    <path d="M29.6 42.6 q2.4 -1.6 4.8 0 l-2.4 2.6z" fill="#ff6f9a"/>
    ${mood === 'sad' ? frown(48) : '<path d="M32 45 q-1.6 3.4 -5 2.2 M32 45 q1.6 3.4 5 2.2" stroke="#2a1530" stroke-width="1.7" fill="none" stroke-linecap="round"/>'}${blush()}`),
  mascot() {
    return this.avatar(this.mascotColor, 'wide') + svg('<ellipse cx="30" cy="14" rx="15" ry="11" fill="#ff8a3d"/><ellipse cx="74" cy="14" rx="15" ry="11" fill="#ff8a3d"/><path d="M23 14v6M30 14v6M37 14v6M67 14v6M74 14v6M81 14v6" stroke="#c4531f" stroke-width="2" stroke-linecap="round"/>', 'paws', '0 0 104 30');
  },
  finish: (done) => svg(`<path d="${STAR}" fill="${done ? '#ffc93c' : '#fff3c4'}" stroke="#3a1f3d" stroke-width="1.2" stroke-linejoin="round"/>`, 'finish', '0 0 24 24'),
  trophy: svg('<path d="M4 34 L8 8 L20 22 L30 4 L40 22 L52 8 L56 34Z" fill="#ffc93c" stroke="#3a1f3d" stroke-width="2.5" stroke-linejoin="round"/><circle cx="30" cy="27" r="3.5" fill="#ff5d8f"/>', 'trophy', '0 0 60 40'),
  pattern: () => url(`<g fill="#fff" opacity=".3"><path transform="translate(18 24) rotate(-12 32 32)" d="${CAT_HEAD}"/><path transform="translate(150 140) rotate(10 32 32) scale(.85)" d="${CAT_HEAD}"/></g><g fill="#ffe27a" opacity=".75"><path transform="translate(170 30) scale(.9)" d="${STAR}"/><path transform="translate(40 170) scale(.6)" d="${STAR}"/><path transform="translate(225 225) scale(.45)" d="${STAR}"/><path transform="translate(110 95) scale(.4)" d="${STAR}"/></g><g fill="#fff" opacity=".5"><circle cx="130" cy="40" r="2"/><circle cx="235" cy="110" r="2.5"/><circle cx="95" cy="230" r="2"/><circle cx="20" cy="120" r="1.8"/></g>`),
  decor: () => {
    const bow = (cls) => svg(['#ff5a5a', '#ff9f3d', '#ffd84d', '#4fd17a', '#4da6ff', '#9b6cf0'].map((c, i) => `<path d="M${8 + i * 9} 100 A${92 - i * 9} ${92 - i * 9} 0 0 1 ${192 - i * 9} 100" stroke="${c}" stroke-width="9.5" fill="none"/>`).join('')
      + '<g fill="#fff"><circle cx="16" cy="98" r="10"/><circle cx="30" cy="100" r="9"/><circle cx="184" cy="98" r="10"/><circle cx="170" cy="100" r="9"/></g>', `deco ${cls}`, '0 0 200 104');
    return bow('big') + bow('small');
  },
  flyer() { return { svg: this.avatar(pick(['#ff8a3d', '#4d8cf5', '#9b6cf0', '#ef4a8a', '#e8a400', '#20b487']), pick(['happy', 'wide'])), glide: false }; },
  particles: { palette: ['#ffc93c', '#ff5d8f', '#ff7a3d', '#4da6ff', '#9b6cf0', '#4fd17a'], shapes: ['heart', 'star', 'rect'] },
  words: { leader: 'Top cat', kicker: 'The top cat is', steady: 'Steady paws', ready: 'Ready to flip', more: 'More meows!', deal: 'Deal me in', again: 'Fresh game, same crew' },
  sfx: {
    tap: () => tone(620, 980, 0.07, 'sine', 0.12),
    untap: () => tone(700, 420, 0.07, 'sine', 0.08),
    chime: () => arp([523, 659, 784, 1047], { step: 0.08, dur: 0.35 }),
    bust: () => { tone(400, 140, 0.5, 'triangle', 0.18); meow(0.15, 420, true); },
    flip7: () => { arp([784, 988, 1175, 1568], { step: 0.07, vol: 0.15 }); meow(0.35, 820); },
    win: () => { arp([523, 659, 784, 1047, 1319], { step: 0.1, dur: 0.5, vol: 0.16 }); for (let i = 0; i < 16; i++) meow(0.3 + i * 0.22 + Math.random() * 0.15, 500 + Math.random() * 600); },
    hello: () => meow(0, 760),
  },
};

/* ======================================================================= */
/* Space                                                                    */
/* ======================================================================= */
const space = {
  id: 'space', name: 'Space', blurb: 'Aliens and rockets', meta: '#17153b',
  mascotColor: '#4fd17a', tile: { bg: '#17153b', ink: '#f3f0ff' },
  avatar: (c, mood = 'wide') => svg(`<path d="M22 18 L15 5 M42 18 L49 5" stroke="${c}" stroke-width="3" stroke-linecap="round"/>
    <circle cx="15" cy="5" r="4" fill="#ffd84d"/><circle cx="49" cy="5" r="4" fill="#ffd84d"/>
    <ellipse cx="32" cy="36" rx="25" ry="22" fill="${c}"/>
    <ellipse cx="25" cy="22" rx="8" ry="4" fill="#fff" opacity=".3" transform="rotate(-20 25 22)"/>
    <circle cx="47" cy="47" r="2.2" fill="#fff" opacity=".25"/><circle cx="15" cy="30" r="1.6" fill="#fff" opacity=".25"/>
    ${eyes(mood, -1)}${mood === 'sad' ? frown(48) : smile(45)}${blush(42)}`),
  mascot() { return this.avatar(this.mascotColor, 'wide') + svg('<ellipse cx="30" cy="14" rx="13" ry="10" fill="#4fd17a"/><ellipse cx="74" cy="14" rx="13" ry="10" fill="#4fd17a"/><circle cx="24" cy="9" r="3" fill="#3aa65e"/><circle cx="36" cy="9" r="3" fill="#3aa65e"/><circle cx="68" cy="9" r="3" fill="#3aa65e"/><circle cx="80" cy="9" r="3" fill="#3aa65e"/>', 'paws', '0 0 104 30'); },
  finish: (done) => svg(`<circle cx="12" cy="12" r="7" fill="${done ? '#ffb347' : '#8a84d6'}"/><ellipse cx="12" cy="12" rx="11.5" ry="3.6" fill="none" stroke="${done ? '#ffd84d' : '#c9c4ff'}" stroke-width="1.8" transform="rotate(-20 12 12)"/>`, 'finish', '0 0 24 24'),
  trophy: svg(`<path d="M18 2 h24 l-6 14 h-12z" fill="#ff6fae"/><circle cx="30" cy="26" r="13" fill="#ffd84d" stroke="#1b1440" stroke-width="2.5"/><path transform="translate(22 18) scale(.68)" d="${STAR}" fill="#ff8c42"/>`, 'trophy', '0 0 60 40'),
  pattern: () => url(`<g fill="#fff"><circle cx="20" cy="30" r="1.4" opacity=".8"/><circle cx="90" cy="14" r="1" opacity=".6"/><circle cx="140" cy="60" r="1.6" opacity=".9"/><circle cx="230" cy="30" r="1.1" opacity=".7"/><circle cx="60" cy="120" r="1" opacity=".6"/><circle cx="200" cy="150" r="1.4" opacity=".8"/><circle cx="30" cy="220" r="1.2" opacity=".7"/><circle cx="120" cy="200" r="1" opacity=".5"/><circle cx="250" cy="240" r="1.3" opacity=".7"/></g><g fill="#ffd84d" opacity=".8"><path d="M180 92 l2 6 6 2 -6 2 -2 6 -2 -6 -6 -2 6 -2z"/><path d="M70 170 l1.4 4 4 1.4 -4 1.4 -1.4 4 -1.4 -4 -4 -1.4 4 -1.4z"/></g><g opacity=".35"><circle cx="210" cy="210" r="16" fill="#ff6fae"/><ellipse cx="210" cy="210" rx="27" ry="7" fill="none" stroke="#ffd84d" stroke-width="2.5" transform="rotate(-18 210 210)"/><circle cx="50" cy="60" r="9" fill="#8a84d6"/><circle cx="47" cy="57" r="2" fill="#6b64c8"/></g><path d="M110 120 l40 -16" stroke="#fff" stroke-width="1.4" opacity=".35" stroke-linecap="round"/>`),
  decor: () => svg('<defs><radialGradient id="pl" cx="40%" cy="35%"><stop offset="0" stop-color="#ffb08a"/><stop offset="1" stop-color="#e0507a"/></radialGradient></defs><circle cx="100" cy="100" r="70" fill="url(#pl)"/><path d="M48 70 q52 -16 104 6" stroke="#fff" stroke-width="5" opacity=".25" fill="none"/><path d="M40 112 q60 -14 120 4" stroke="#7a2050" stroke-width="7" opacity=".25" fill="none"/><ellipse cx="100" cy="100" rx="100" ry="22" fill="none" stroke="#ffd84d" stroke-width="7" transform="rotate(-12 100 100)"/>', 'deco big', '-10 0 220 200')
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
};

/* ======================================================================= */
/* Castles                                                                  */
/* ======================================================================= */
const castles = {
  id: 'castles', name: 'Castles', blurb: 'Knights and fanfare', meta: '#e9d9b4',
  mascotColor: '#4d6fd8', tile: { bg: '#e9d9b4', ink: '#3b1f14' },
  avatar: (c, mood = 'wide') => svg(`<path d="M34 8 q14 -6 20 4 q-10 -2 -18 4z" fill="#d9363e"/>
    <path d="M9 42 Q9 12 32 10 Q55 12 55 42 L55 54 Q32 62 9 54Z" fill="${c}"/>
    <path d="M32 10 V24" stroke="#fff" stroke-width="3" opacity=".35"/>
    <rect x="15" y="24" width="34" height="27" rx="11" fill="#ffe3c4"/>
    <path d="M15 31 h34" stroke="${c}" stroke-width="4"/>
    <circle cx="12" cy="46" r="2" fill="#fff" opacity=".5"/><circle cx="52" cy="46" r="2" fill="#fff" opacity=".5"/>
    ${eyes(mood, 4)}${mood === 'sad' ? frown(50) : smile(47)}${blush(46)}`),
  mascot() { return this.avatar(this.mascotColor, 'wide') + svg('<rect x="16" y="4" width="28" height="20" rx="8" fill="#b9c2d0"/><rect x="60" y="4" width="28" height="20" rx="8" fill="#b9c2d0"/><path d="M22 8v12M30 8v12M38 8v12M66 8v12M74 8v12M82 8v12" stroke="#8a93a3" stroke-width="2"/>', 'paws', '0 0 104 30'); },
  finish: (done) => svg(`<path d="M5 2 v21" stroke="#5b3a29" stroke-width="2.2" stroke-linecap="round"/><path d="M6 3 h14 l-4 4.5 4 4.5 h-14z" fill="${done ? '#d4a017' : '#c94a4a'}"/>`, 'finish', '0 0 24 24'),
  trophy: svg('<path d="M4 34 L7 8 L18 20 L30 2 L42 20 L53 8 L56 34Z" fill="#e3b23c" stroke="#5a2a14" stroke-width="2.5" stroke-linejoin="round"/><circle cx="30" cy="26" r="4" fill="#c2263a"/><circle cx="15" cy="28" r="2.6" fill="#2f6fd6"/><circle cx="45" cy="28" r="2.6" fill="#2f6fd6"/><path d="M4 34 h52" stroke="#5a2a14" stroke-width="3"/>', 'trophy', '0 0 60 40'),
  pattern: () => url(`<g fill="#8b5a2b" opacity=".13"><path transform="translate(14 150)" d="M0 60 V20 h8 v-8 h6 v8 h8 v-8 h6 v8 h8 V60 h10 V0 h6 v8 h6 V0 h6 v8 h6 V0 h6 V60 h10 V20 h8 v-8 h6 v8 h8 v-8 h6 v8 h8 V60z"/></g><g opacity=".35"><path d="M190 30 v40" stroke="#8b5a2b" stroke-width="2"/><path d="M191 31 h24 l-6 7 6 7 h-24z" fill="#b3262e"/><path d="M60 30 v30" stroke="#8b5a2b" stroke-width="2"/><path d="M61 31 h18 l-5 5 5 5 h-18z" fill="#2f5fb8"/></g><g fill="#d4a017" opacity=".5"><path transform="translate(120 70) scale(.6)" d="${STAR}"/><path transform="translate(225 140) scale(.45)" d="${STAR}"/><path d="M160 230 l5 -8 5 8 -5 8z"/><path d="M30 100 l4 -6 4 6 -4 6z"/></g>`),
  decor: () => svg('<path d="M10 200 V110 h16 v-14 h12 v14 h16 v-14 h12 v14 h16 V200z M166 200 V110 h16 v-14 h12 v14 h16 v-14 h12 v14 h16 V200z" fill="#7a4a2a"/><path d="M70 200 V60 h14 v-14 h12 v14 h14 v-14 h12 v14 h14 V200z" fill="#8f5a33"/><path d="M112 200 v-40 a14 14 0 0 1 28 0 v40z" fill="#3b1f14"/><path d="M104 46 V8" stroke="#5a2a14" stroke-width="3"/><path d="M105 9 h34 l-9 10 9 10 h-34z" fill="#c2263a"/><path d="M40 96 V70" stroke="#5a2a14" stroke-width="2.5"/><path d="M41 71 h20 l-6 6 6 6 h-20z" fill="#2f6fd6"/><path d="M196 96 V70" stroke="#5a2a14" stroke-width="2.5"/><path d="M197 71 h20 l-6 6 6 6 h-20z" fill="#e3b23c"/>', 'deco big', '0 0 240 200'),
  flyer() {
    if (Math.random() < 0.5) return { glide: false, svg: svg('<path d="M6 46 L10 16 L22 30 L32 10 L42 30 L54 16 L58 46Z" fill="#e3b23c" stroke="#5a2a14" stroke-width="3" stroke-linejoin="round"/><circle cx="32" cy="38" r="4.5" fill="#c2263a"/><circle cx="18" cy="40" r="3" fill="#2f6fd6"/><circle cx="46" cy="40" r="3" fill="#2f6fd6"/>') };
    return { glide: false, svg: this.avatar(pick(['#4d6fd8', '#c2263a', '#2e8b57', '#7b4fc9', '#d48a1c']), pick(['happy', 'wide'])) };
  },
  particles: { palette: ['#e3b23c', '#c2263a', '#2f6fd6', '#fff6d8', '#2e8b57'], shapes: ['diamond', 'star', 'rect'] },
  words: { leader: 'Ruler of the realm', kicker: 'All hail', steady: 'Holding the keep', ready: 'Ready for battle', more: 'More fanfare!', deal: 'Begin the quest', again: 'A new quest begins' },
  sfx: {
    tap: () => tone(pick([392, 440, 523, 587, 659]), 300, 0.16, 'triangle', 0.15),
    untap: () => tone(330, 200, 0.14, 'triangle', 0.1),
    chime: () => { bell(784); bell(1047, 0.18); bell(1319, 0.36, 0.09); },
    bust: () => { brass(311, 0.35, 0, 0.16); brass(294, 0.35, 0.38, 0.16); brass(277, 0.35, 0.76, 0.16); brass(262, 0.9, 1.14, 0.16); },
    flip7: () => { brass(523, 0.12); brass(523, 0.12, 0.14); brass(523, 0.12, 0.28); brass(784, 0.6, 0.42); bell(1568, 0.5, 0.08); },
    win: () => {
      [[392, 0.16], [392, 0.16], [392, 0.16], [523, 0.5], [392, 0.2], [523, 0.2], [659, 0.9]]
        .reduce((t, [f, d]) => { brass(f, d, t, 0.2); brass(f / 2, d, t, 0.08); return t + d + 0.04; }, 0);
      for (let i = 0; i < 9; i++) bell(pick([784, 1047, 1175, 1319, 1568]), 1.8 + i * 0.32, 0.08);
      noise(3, 900, 1400, 0.09, 1.6, 0.6); // crowd cheer
    },
    hello: () => { brass(523, 0.14); brass(784, 0.4, 0.16); },
  },
};

/* ======================================================================= */
/* Future                                                                   */
/* ======================================================================= */
const robotEyes = {
  happy: '<path d="M19 35 q4 -5 8 0 M37 35 q4 -5 8 0" stroke="#6ff6ff" stroke-width="3" fill="none" stroke-linecap="round"/>',
  sad: '<path d="M19 37 h8 M37 37 h8" stroke="#ff5c7a" stroke-width="3" stroke-linecap="round"/><path d="M20 32 l6 2 M44 32 l-6 2" stroke="#ff5c7a" stroke-width="2" stroke-linecap="round"/>',
  wide: '<rect x="18" y="30" width="10" height="9" rx="3" fill="#6ff6ff"/><rect x="36" y="30" width="10" height="9" rx="3" fill="#6ff6ff"/><rect x="20" y="31.5" width="3" height="3" rx="1" fill="#fff"/><rect x="38" y="31.5" width="3" height="3" rx="1" fill="#fff"/>',
};
const future = {
  id: 'future', name: 'Future', blurb: 'Robots and synths', meta: '#0b0f17',
  mascotColor: '#19c3e6', tile: { bg: '#0b0f17', ink: '#e6faff' },
  avatar: (c, mood = 'wide') => svg(`<path d="M32 13 V5" stroke="${c}" stroke-width="3" stroke-linecap="round"/><circle cx="32" cy="5" r="3.6" fill="#ff3df2"/>
    <rect x="7" y="13" width="50" height="44" rx="14" fill="${c}"/>
    <rect x="3" y="28" width="5" height="14" rx="2.5" fill="${c}"/><rect x="56" y="28" width="5" height="14" rx="2.5" fill="${c}"/>
    <rect x="13" y="22" width="38" height="24" rx="9" fill="#0b1220"/>
    ${robotEyes[mood] || robotEyes.wide}
    <path d="${mood === 'sad' ? 'M27 43 q5 -3 10 0' : 'M27 41 q5 4 10 0'}" stroke="${mood === 'sad' ? '#ff5c7a' : '#6ff6ff'}" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M22 51 h20" stroke="#0b1220" stroke-width="2" opacity=".5" stroke-dasharray="3 2"/>
    <rect x="11" y="16" width="14" height="3" rx="1.5" fill="#fff" opacity=".3"/>`),
  mascot() { return this.avatar(this.mascotColor, 'wide') + svg('<rect x="18" y="4" width="24" height="18" rx="6" fill="#8a9bb0"/><rect x="62" y="4" width="24" height="18" rx="6" fill="#8a9bb0"/><circle cx="30" cy="13" r="3" fill="#ff3df2"/><circle cx="74" cy="13" r="3" fill="#ff3df2"/>', 'paws', '0 0 104 30'); },
  finish: (done) => svg(`<path d="M12 1 l9.5 5.5 v11 L12 23 2.5 17.5 v-11z" fill="${done ? '#ff3df2' : '#1f2b3d'}" stroke="#19e3ff" stroke-width="1.6"/><path d="M13 5 l-5 8 h4 l-1 6 5 -8 h-4z" fill="#b6ff3b"/>`, 'finish', '0 0 24 24'),
  trophy: svg('<path d="M30 2 l24 13 v14 L30 40 6 29 V15z" fill="#0b1220" stroke="#19e3ff" stroke-width="2.5"/><path d="M32 8 l-10 14 h8 l-2 12 10 -14 h-8z" fill="#b6ff3b"/>', 'trophy', '0 0 60 42'),
  pattern: () => url('<g fill="none" stroke="#19e3ff" stroke-width="1.3" opacity=".22"><path d="M10 40 h50 l20 20 h40"/><path d="M150 10 v40 l20 20 h70"/><path d="M30 250 v-60 l25 -25 h40"/><path d="M180 250 v-40 h50"/><path transform="translate(200 120)" d="M14 0 l12 7 v14 l-12 7 -12 -7 V7z"/><path transform="translate(70 100) scale(.7)" d="M14 0 l12 7 v14 l-12 7 -12 -7 V7z"/></g><g fill="#19e3ff" opacity=".4"><circle cx="120" cy="60" r="2.5"/><circle cx="240" cy="70" r="2.5"/><circle cx="95" cy="165" r="2.5"/><circle cx="230" cy="210" r="2.5"/></g><g fill="#ff3df2" opacity=".35"><circle cx="60" cy="40" r="2"/><circle cx="170" cy="70" r="2"/><circle cx="55" cy="165" r="2"/></g>'),
  decor: () => svg(`<defs><linearGradient id="sun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd84d"/><stop offset="1" stop-color="#ff3df2"/></linearGradient></defs><circle cx="120" cy="90" r="62" fill="url(#sun)"/>${[70, 86, 100, 112, 122, 130].map((y, i) => `<rect x="50" y="${y}" width="140" height="${2 + i}" fill="#0b0f17"/>`).join('')}<rect x="0" y="130" width="240" height="70" fill="#0b0f17"/>${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M0 ${132 + i * i * 2.4} H240" stroke="#19e3ff" stroke-width="1.4" opacity="${0.9 - i * 0.1}"/>`).join('')}${[-200, -120, -60, -20, 20, 60, 120, 200].map((x) => `<path d="M120 132 L${120 + x * 1.6} 200" stroke="#19e3ff" stroke-width="1.4" opacity=".8"/>`).join('')}`, 'deco big', '0 0 240 200'),
  flyer() {
    if (Math.random() < 0.5) return { glide: true, svg: svg('<ellipse cx="32" cy="36" rx="28" ry="9" fill="#1f2b3d" stroke="#19e3ff" stroke-width="2"/><path d="M18 34 q14 -22 28 0z" fill="#6ff6ff" opacity=".85"/><circle cx="16" cy="38" r="2.5" fill="#ff3df2"/><circle cx="32" cy="40" r="2.5" fill="#b6ff3b"/><circle cx="48" cy="38" r="2.5" fill="#ff3df2"/><path d="M14 46 l-6 12 M50 46 l6 12" stroke="#6ff6ff" stroke-width="2" opacity=".5"/>') };
    return { glide: false, svg: this.avatar(pick(['#19c3e6', '#ff3df2', '#b6ff3b', '#8a7bff', '#ff9b3d']), pick(['happy', 'wide'])) };
  },
  particles: { palette: ['#19e3ff', '#ff3df2', '#b6ff3b', '#fff', '#8a7bff'], shapes: ['hex', 'rect', 'ring'] },
  words: { leader: 'Top unit', kicker: 'Champion online', steady: 'Systems nominal', ready: 'Booting up', more: 'Replay sequence', deal: 'Initialise game', again: 'System reset complete' },
  sfx: {
    tap: () => tone(1320, 1320, 0.04, 'square', 0.06),
    untap: () => tone(700, 700, 0.04, 'square', 0.05),
    chime: () => arp([523, 784, 1047, 1568, 2093], { type: 'square', step: 0.045, dur: 0.12, vol: 0.06 }),
    bust: () => { for (let i = 0; i < 6; i++) tone(200 + Math.random() * 800, 60, 0.06, 'square', 0.07, i * 0.05); noise(0.35, 3000, 300, 0.1, 0.3, 3); tone(400, 40, 0.5, 'sawtooth', 0.08, 0.35); },
    flip7: () => { tone(200, 2400, 0.45, 'sawtooth', 0.08); arp([1047, 1568, 2093], { type: 'square', step: 0.06, at: 0.45, dur: 0.15, vol: 0.06 }); },
    win: () => {
      const seq = [440, 523, 659, 880, 659, 523, 587, 698, 880, 1175, 880, 698, 659, 784, 1047, 1319];
      seq.forEach((f, i) => { tone(f, f, 0.16, 'sawtooth', 0.06, i * 0.12); tone(f / 2, f / 2, 0.16, 'square', 0.04, i * 0.12); });
      chirp(2.1, 5); chirp(2.8, 4);
      for (let i = 0; i < 6; i++) laser(2.2 + i * 0.25, 2600, 400, 0.05);
      arp([1047, 1319, 1568, 2093], { type: 'square', step: 0.07, at: 3.6, dur: 0.5, vol: 0.06 });
    },
    hello: () => chirp(0, 4),
  },
};

/** Theme ids in picker order. */
export const THEMES = { cats, space, castles, future };
export const THEME_IDS = Object.keys(THEMES);
/** Look up a theme, falling back to cats. */
export const themeOf = (id) => THEMES[id] || cats;

/**
 * app.js - UI controller for the Flip 7 scorekeeper.
 *
 * Index
 *   1. State and persistence      G (the game), local (this phone's settings)
 *   2. Themes                     apply a theme; the theme picker (preview, groups, hear it)
 *   3. Moves                      dispatch(): every change goes through rules.applyOp
 *   4. Setup screen               players and target
 *   5. Board and history          leaderboard, progress tracks, round table
 *   6. Round sheet                score one round, player by player, then review
 *   7. Winner                     celebration overlay
 *   8. Menu, confirm, toast       small shared UI pieces
 *   9. Start-up
 *
 * Security: player names are the only free text. They are cleaned by
 * rules.cleanName and always HTML-escaped (esc) before rendering. Colours
 * come only from rules.COLORS.
 */
import * as R from './rules.js';
import { ICONS } from './art.js';
import { THEMES, THEME_IDS, GROUPS, themeOf, tokenStyle } from './themes/index.js';
import { setMuted, buzz, unlockAudio } from './sound.js';
import { initFx, burst, rain, flyers } from './fx.js';

const $ = (id) => document.getElementById(id);
const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
/** Escape text for safe use inside HTML. */
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ESC[c]);
const NUM_HUE = ['#8c7d8a', '#e0503a', '#c4561a', '#9a7000', '#4e9a33', '#13997a', '#1a88b0', '#3a6fd6', '#6a56d6', '#a04ec4', '#d03f8a', '#e0364d', '#4a3a8c'];

/** Dark or light text for a player colour, whichever reads better (WCAG relative luminance). */
function inkOn(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.3 ? '#1d1022' : '#fff';
}

/* ======================================================================== */
/* 1. State and persistence                                                  */
/* ======================================================================== */

const STORE_KEY = 'flip7.v4';
/** The game. */
let G = R.newGame();
/**
 * This phone's settings:
 *   mute   sound off
 *   skin   theme id (themes.js)
 *   draft  the round being scored: { e: Entry[], cur: index|'rev', edit: roundIndex|null, at: roundCount }
 */
let local = { mute: false, skin: 'cats', draft: null };
let T = THEMES.cats;        // current theme
let justAdded = -1;         // index of the player just added (for the pop animation)

function save() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify({ G, local })); } catch { /* private mode or full */ }
}

/** Load saved state, migrating earlier versions. Everything is sanitised. */
function load() {
  let raw = null;
  for (const key of [STORE_KEY, 'flip7.v3']) {
    try { raw = JSON.parse(localStorage.getItem(key)); } catch { raw = null; }
    if (raw && raw.G) break;
  }
  if (raw && raw.G) {
    G = R.sanitizeGame(raw.G);
    local.mute = raw.local?.mute === true;
    local.skin = THEMES[raw.local?.skin] ? raw.local.skin : 'cats';
    const d = raw.local?.draft;
    if (d && Array.isArray(d.e) && d.e.length === G.players.length && G.started) {
      local.draft = {
        e: d.e.map(R.sanitizeEntry),
        cur: d.cur === 'rev' ? 'rev' : Math.max(0, Math.min(G.players.length - 1, d.cur | 0)),
        edit: Number.isInteger(d.edit) && d.edit < G.rounds.length ? d.edit : null,
        at: G.rounds.length,
      };
    }
    return;
  }
  try { // v2: the single-file app
    const v2 = JSON.parse(localStorage.getItem('flip7v2'));
    if (v2 && v2.players) { G = R.sanitizeGame(v2); local.mute = v2.mute === true; }
  } catch { /* ignore */ }
}

/* ======================================================================== */
/* 2. Themes                                                                 */
/* ======================================================================== */

const darkQuery = matchMedia('(prefers-color-scheme: dark)');

/** Switch the whole app to a theme: colours, fonts, background, art and sounds. */
function applyTheme(id) {
  T = themeOf(id);
  local.skin = T.id;
  const root = document.documentElement;
  root.setAttribute('style', `${tokenStyle(T, darkQuery.matches)};--pat:${T.pattern()}`);
  root.dataset.skin = T.id;
  root.toggleAttribute('data-wide', !!T.font.wide);
  root.toggleAttribute('data-glow', !!T.font.glow);
  document.querySelector('meta[name="theme-color"]').content = getComputedStyle(root).getPropertyValue('--bg').trim();
  $('logo').innerHTML = T.avatar(T.mascotColor, 'happy');
}
// Follow the phone's light/dark setting live (themes with both palettes).
darkQuery.addEventListener('change', () => { applyTheme(T.id); render(); });

/** The theme card on the setup screen. */
function renderThemeCard() {
  const p = (T.palette[darkQuery.matches ? 'dark' : 'light'] || T.palette.dark || T.palette.light);
  $('themeOpen').innerHTML = `${T.avatar(T.mascotColor, 'happy')}<span><b>${T.name}</b><small>${T.blurb}</small>
    <span class="swatch" aria-hidden="true">${[p.bg, p.btn, p.sun, p.accent].map((c) => `<i style="background:${c}"></i>`).join('')}</span></span><span class="chg">Change</span>`;
  $('themeOpen').setAttribute('aria-label', `Theme: ${T.name}. Change theme`);
}

/* ---- Theme picker --------------------------------------------------------
 * Opens on the current theme. Tapping a card previews it (and plays its
 * hello sound) without changing the app; "Hear it" plays a sample; "Use"
 * applies it. Closing with × keeps the old theme.
 */
const picker = { id: 'cats', group: 'All' };
const PLAY = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l12.5-7.5z"/></svg>';

function openPicker() {
  picker.id = T.id;
  picker.group = 'All';
  renderPicker(true);
  show('themes');
}

function renderPicker(scroll = false) {
  const c = THEMES[picker.id];
  const dark = darkQuery.matches;
  // Preview, painted in the candidate theme's own colours.
  const pv = $('pv');
  pv.setAttribute('style', `${tokenStyle(c, dark)};--pvpat:${c.pattern()}`);
  pv.innerHTML = `<div><div class="hero">${c.avatar(c.mascotColor, 'happy')}</div>
      <div class="moods">${['wide', 'sad'].map((m) => c.avatar(c.mascotColor, m)).join('')}</div></div>
    <div><h3>${c.name}</h3><span class="grp">${c.group}</span><p>${c.blurb}</p><p class="hearL">♪ ${c.hear}</p></div>
    <div class="sample">${c.avatar('#4d8cf5', 'wide')}<em><b>${c.words.leader}</b></em><span class="fake" aria-hidden="true">${c.words.deal}</span></div>`;
  // Group chips.
  $('tchips').innerHTML = ['All', ...GROUPS].map((g) => `<button role="tab" aria-selected="${g === picker.group}" data-g="${g}">${g}</button>`).join('')
    + '<button data-g="random" aria-label="Surprise me: pick a random theme">Surprise me</button>';
  // Theme cards, each painted in its own theme.
  const groups = picker.group === 'All' ? GROUPS : [picker.group];
  $('tlist').innerHTML = groups.map((g) => {
    const ids = THEME_IDS.filter((id) => THEMES[id].group === g);
    return `${picker.group === 'All' ? `<h4>${g}</h4>` : ''}<div class="tgrid">${ids.map((id) => {
      const t = THEMES[id];
      return `<button class="tcard" role="option" data-id="${id}" aria-selected="${id === picker.id}" style="${tokenStyle(t, dark)}">${t.avatar(t.mascotColor, 'happy')}<span><b>${t.name}</b><small>${t.blurb}</small></span>${id === T.id ? '<span class="now">In use</span>' : ''}</button>`;
    }).join('')}</div>`;
  }).join('');
  $('tlist').querySelectorAll('.tcard').forEach((b) => b.style.setProperty('--tpat', THEMES[b.dataset.id].pattern()));
  $('hearBtn').innerHTML = `${PLAY} Hear it`;
  $('useBtn').textContent = picker.id === T.id ? `Keep ${c.name}` : `Use ${c.name}`;
  if (scroll) $('tlist').querySelector('[aria-selected=true]')?.scrollIntoView({ block: 'center' });
}

function previewTheme(id) {
  if (!THEMES[id]) return;
  picker.id = id;
  renderPicker();
  THEMES[id].sfx.hello();
}

$('tlist').addEventListener('click', (e) => { const b = e.target.closest('.tcard'); if (b) previewTheme(b.dataset.id); });
$('tchips').addEventListener('click', (e) => {
  const b = e.target.closest('[data-g]');
  if (!b) return;
  if (b.dataset.g === 'random') {
    const others = THEME_IDS.filter((id) => id !== picker.id);
    picker.group = 'All';
    previewTheme(others[Math.floor(Math.random() * others.length)]);
    $('tlist').querySelector('[aria-selected=true]')?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    return;
  }
  picker.group = b.dataset.g;
  renderPicker();
  $('tlist').scrollTop = 0;
});
$('hearBtn').addEventListener('click', () => {
  const s = THEMES[picker.id].sfx;
  s.chime();
  setTimeout(() => s.flip7(), 700);
});
$('useBtn').addEventListener('click', () => {
  const changed = picker.id !== T.id;
  hide('themes');
  if (!changed) return;
  applyTheme(picker.id);
  save();
  render();
  T.sfx.hello();
  toast(`${T.name} theme on`);
});
$('themeOpen').addEventListener('click', openPicker);

/* ======================================================================== */
/* 3. Moves                                                                  */
/* ======================================================================== */

/**
 * Apply a move with the shared rules and react to what changed.
 * @returns {boolean} true if the move was accepted
 */
function dispatch(op) {
  const r = R.applyOp(G, op);
  if (!r.ok) { toast(r.message); return false; }
  const prev = G;
  G = r.game;
  save();
  render();
  if (!prev.done && G.done) celebrate(true);
  else if (prev.done && !G.done) closeWin();
  else if (G.rounds.length > prev.rounds.length) {
    T.sfx.chime();
    if (G.rounds.at(-1).some(R.isFlip7)) burst(120, T);
    if (R.winnerIndex(G) === -2) toast('Tied at the top. Play another round!');
  }
  return true;
}

/* ======================================================================== */
/* 4. Setup screen                                                           */
/* ======================================================================== */

function renderSetup() {
  $('peek').innerHTML = T.mascot();
  $('plist').innerHTML = G.players.length
    ? G.players.map((p, i) => `<div class="prow0 ${i === justAdded ? 'new' : ''}">${T.avatar(p.c, 'wide')}<span>${esc(p.n)}</span><button data-rm="${i}" aria-label="Remove ${esc(p.n)}">×</button></div>`).join('')
    : '<div class="empty">No players yet. You need at least 2.</div>';
  justAdded = -1;
  $('targetRow').innerHTML = R.TARGETS.map((t) => `<button data-t="${t}" class="${t === G.target ? 'on' : ''}" role="radio" aria-checked="${t === G.target}">${t}</button>`).join('');
  const n = G.players.length;
  $('startBtn').disabled = n < 2;
  $('startBtn').textContent = n < 2 ? `Add ${2 - n} more player${n === 1 ? '' : 's'}` : `${T.words.deal} · ${n} players`;
  renderThemeCard();
}

$('addForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const n = R.cleanName($('nameIn').value);
  if (!n) return $('nameIn').focus();
  if (G.players.length >= R.LIMITS.players) return toast(`${R.LIMITS.players} players max`);
  if (G.players.some((p) => p.n.toLowerCase() === n.toLowerCase())) return toast(`${n} is already playing`);
  const used = G.players.map((p) => p.c);
  G.players.push({ n, c: R.COLORS.find((x) => !used.includes(x)) });
  justAdded = G.players.length - 1;
  $('nameIn').value = '';
  $('nameIn').focus();
  T.sfx.tap();
  save();
  renderSetup();
});
$('plist').addEventListener('click', (e) => {
  const b = e.target.closest('[data-rm]');
  if (!b) return;
  G.players.splice(+b.dataset.rm, 1);
  T.sfx.untap();
  save();
  renderSetup();
});
$('targetRow').addEventListener('click', (e) => {
  const b = e.target.closest('[data-t]');
  if (!b) return;
  G.target = +b.dataset.t;
  T.sfx.tap();
  save();
  renderSetup();
});
$('startBtn').addEventListener('click', () => {
  if (G.players.length < 2) return;
  if (dispatch({ t: 'setup', players: G.players, target: G.target })) T.sfx.hello();
});

/* ======================================================================== */
/* 5. Board and history                                                      */
/* ======================================================================== */

function renderBoard() {
  const t = R.totals(G);
  const n = G.rounds.length;
  const last = G.rounds[n - 1];
  const order = G.players.map((_, i) => i).sort((a, b) => t[b] - t[a] || a - b);
  const top = t[order[0]];
  $('sub').textContent = `Scorekeeper · first to ${G.target}`;
  $('roundTitle').textContent = G.done ? 'Game over!' : `Round ${n + 1}`;
  $('toWin').textContent = G.done ? 'Tap Rematch to go again'
    : `${R.dealerOf(G, n)?.n ?? ''} deals${top > 0 ? ` · leader needs ${Math.max(0, G.target - top)}` : ''}`;
  $('scoreBtn').textContent = G.done ? 'Rematch' : local.draft && local.draft.edit == null ? `Carry on scoring round ${n + 1}` : `Score round ${n + 1}`;

  $('board').innerHTML = order.map((i, rank) => {
    const p = G.players[i];
    const pct = Math.min(100, (t[i] / G.target) * 100);
    const l = last && last[i];
    const busts = G.rounds.filter((r) => R.isBust(r[i])).length;
    const f7s = G.rounds.filter((r) => R.isFlip7(r[i])).length;
    const lead = rank === 0 && top > 0;
    const badge = l && (R.scoreEntry(l) > 0 || R.isBust(l)) ? `<span class="badge ${R.isBust(l) ? 'bust' : R.isFlip7(l) ? 'f7' : ''}">${R.isBust(l) ? 'Bust' : '+' + R.scoreEntry(l)}${R.isFlip7(l) ? ' · Flip 7!' : ''}</span>` : '';
    const stats = [busts && `${busts} bust${busts > 1 ? 's' : ''}`, f7s && `${f7s} Flip 7${f7s > 1 ? 's' : ''}`].filter(Boolean).join(' · ') || (n ? T.words.steady : T.words.ready);
    return `<div class="pcard ${lead ? 'lead' : ''}">${badge}
      <div class="ptop">${T.avatar(p.c, l && R.isBust(l) ? 'sad' : lead ? 'happy' : 'wide')}
        <div class="pname">${esc(p.n)}${lead ? `<span class="crown">${T.words.leader}</span>` : ''}<em>${stats}</em></div>
        <div class="ptotal">${t[i]}<small>of ${G.target}</small></div></div>
      <div class="track" role="img" aria-label="${esc(p.n)}: ${t[i]} of ${G.target}"><div class="rail"><i style="left:25%"></i><i style="left:50%"></i><i style="left:75%"></i><div class="fill" data-w="${pct}" style="background:${p.c}"></div></div>
        ${T.finish(pct >= 100)}<div class="runner" data-w="${pct}">${T.avatar(p.c, 'happy')}</div></div>
      <div class="tl"><span>0</span><span>${G.target / 2}</span><span>${G.target}</span></div></div>`;
  }).join('');
  // Animate the bars on the next frame so the width transition runs.
  requestAnimationFrame(() => requestAnimationFrame(() => {
    document.querySelectorAll('.fill').forEach((f) => { f.style.width = f.dataset.w + '%'; });
    document.querySelectorAll('.runner').forEach((f) => { f.style.left = `max(17px, ${f.dataset.w}%)`; });
  }));

  if (!n) { $('hist').innerHTML = '<tbody><tr><td class="note">Scores land here after round 1.</td></tr></tbody>'; return; }
  const head = `<thead><tr><th>Round</th>${G.players.map((p) => `<th style="--c:${p.c}">${esc(p.n)}</th>`).join('')}</tr></thead>`;
  const rows = G.rounds.map((r, k) => `<tr data-edit="${k}" tabindex="0" aria-label="Round ${k + 1}, tap to edit"><td>${k + 1} ✎</td>${
    r.map((x) => `<td class="${R.isBust(x) ? 'b' : R.isFlip7(x) ? 'f' : ''}">${R.isBust(x) ? 'Bust' : R.scoreEntry(x)}${R.isFlip7(x) ? ' ★' : ''}</td>`).join('')}</tr>`).reverse().join('');
  $('hist').innerHTML = `${head}<tbody>${rows}</tbody><tfoot><tr><td>Total</td>${t.map((v) => `<td>${v}</td>`).join('')}</tr></tfoot>`;
}
$('hist').addEventListener('click', (e) => { const r = e.target.closest('[data-edit]'); if (r) openSheet(+r.dataset.edit); });
$('hist').addEventListener('keydown', (e) => {
  const r = e.target.closest('[data-edit]');
  if (r && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openSheet(+r.dataset.edit); }
});

/* ======================================================================== */
/* 6. Round sheet                                                            */
/* ======================================================================== */

/** Open the sheet for the next round, or to fix round `edit`. */
function openSheet(edit = null) {
  if (edit != null) {
    local.draft = { e: G.rounds[edit].map((x) => R.sanitizeEntry(x)), cur: 'rev', edit, at: G.rounds.length };
  } else if (!local.draft || local.draft.edit != null || local.draft.at !== G.rounds.length) {
    local.draft = { e: G.players.map(R.blankEntry), cur: 0, edit: null, at: G.rounds.length };
  }
  $('sheet').classList.remove('hide');
  save();
  renderSheet();
}

function closeSheet() {
  $('sheet').classList.add('hide');
  if (local.draft?.edit != null) local.draft = null; // unsaved edits are dropped; a new round is kept
  save();
  renderBoard();
}

/** Move to player index `to`, or 'rev' for the review pane. */
function go(to) {
  const d = local.draft;
  d.cur = to === 'rev' || to >= G.players.length ? 'rev' : Math.max(0, to);
  save();
  renderSheet(true);
  $('pane').scrollTop = 0;
}

function detail(e) {
  if (R.isTyped(e)) return 'Typed in';
  if (e.bust) return 'Bust';
  if (!e.nums.length && !e.mods.length) return 'No cards';
  return [[...e.nums].sort((a, b) => a - b).join(', '), e.x2 && '×2', e.mods.map((m) => '+' + m).join(' '), e.nums.length === 7 && 'Flip 7 +15']
    .filter(Boolean).join(' · ');
}

function renderSheet(moved = false) {
  const d = local.draft;
  const roundNo = d.edit ?? G.rounds.length;
  $('sheetTitle').innerHTML = `${d.edit != null ? 'Fixing round' : 'Round'} ${roundNo + 1}<small>${esc(R.dealerOf(G, roundNo)?.n ?? '')} deals</small>`;
  $('strip').innerHTML = G.players.map((p, i) => {
    const e = d.e[i];
    const touched = R.isTyped(e) || e.bust || e.nums.length || e.mods.length;
    return `<button class="st ${d.cur === i ? 'on' : ''} ${touched ? 'done' : ''}" data-p="${i}" style="--c:${p.c}">${T.avatar(p.c, R.isBust(e) ? 'sad' : 'wide')}${esc(p.n)} <b>${R.isBust(e) ? '✕' : R.scoreEntry(e)}</b></button>`;
  }).join('') + `<button class="st rev ${d.cur === 'rev' ? 'on' : ''}" data-p="rev">Review ✓</button>`;
  $('strip').querySelector('.on')?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: moved ? 'smooth' : 'auto' });
  if (d.cur === 'rev') return renderReview();

  const i = d.cur;
  const e = d.e[i];
  const p = G.players[i];
  const score = R.scoreEntry(e);
  const before = R.totals(G, roundNo)[i];
  const typed = R.isTyped(e);
  const bg = R.isBust(e) ? 'var(--bustBg)' : p.c;
  $('pane').innerHTML = `
    <div class="who" style="background:${bg};--whoInk:${R.isBust(e) ? '#fff' : inkOn(p.c)}">
      <button class="arr" data-go="${i - 1}" ${i === 0 ? 'disabled' : ''} aria-label="Previous player">${ICONS.left}</button>
      <div class="mid">${T.avatar('#ffffff', R.isBust(e) ? 'sad' : R.isFlip7(e) ? 'happy' : 'wide')}<div class="nm">${esc(p.n)}<small id="whoSub">${R.isBust(e) ? 'Bust! Scores 0' : `${before} → ${before + score}`}</small></div><div class="num" id="liveNum" aria-live="polite">${score}</div></div>
      <button class="arr" data-go="${i + 1}" aria-label="Next player">${ICONS.right}</button>
    </div>
    <div id="cardArea" class="${typed ? 'dim' : ''}">
      <div class="lbl2"><span>Number cards kept (${e.nums.length}/7)</span>${e.nums.length || e.mods.length || e.x2 || e.bust ? '<button id="clr">Clear</button>' : ''}</div>
      <div class="cards ${e.bust ? 'dim' : ''}">${Array.from({ length: R.MAX_CARD + 1 }, (_, k) => `<button class="c ${e.nums.includes(k) ? 'on' : ''}" data-n="${k}" style="--hue:${NUM_HUE[k]}" aria-pressed="${e.nums.includes(k)}">${k}</button>`).join('')}</div>
      ${R.isFlip7(e) ? '<div class="f7msg">Flip 7! +15 bonus</div>' : ''}
      <div class="lbl2"><span>Modifiers</span></div>
      <div class="mods ${e.bust ? 'dim' : ''}">${R.MODIFIERS.map((m) => `<button class="m ${e.mods.includes(m) ? 'on' : ''}" data-m="${m}" aria-pressed="${e.mods.includes(m)}">+${m}</button>`).join('')}<button class="m x2 ${e.x2 ? 'on' : ''}" data-x2="1" aria-pressed="${e.x2}">×2</button></div>
      <button class="bustB ${e.bust ? 'on' : ''}" data-bust="1" aria-pressed="${e.bust}">${e.bust ? 'Busted, tap to undo' : 'Bust'}</button>
    </div>
    <div class="typed"><label for="manualIn">Rather type the score?</label><input id="manualIn" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="3" autocomplete="off" placeholder="–" value="${typed ? esc(e.manual) : ''}"><button id="untype" class="${typed ? '' : 'hide'}">Use cards</button></div>`;
  $('prevP').disabled = i === 0;
  const nx = G.players[i + 1];
  $('nextP').textContent = nx ? `Next: ${nx.n} ›` : 'Review round ›';
}

function renderReview() {
  const d = local.draft;
  const before = R.totals(G, d.edit ?? G.rounds.length);
  const empty = d.e.filter((e) => !R.isTyped(e) && !e.bust && !e.nums.length && !e.mods.length).length;
  $('pane').innerHTML = `<div class="rvhead">Looks right?</div><p class="rvsub">${empty ? `${empty} player${empty > 1 ? 's have' : ' has'} no cards yet. ` : ''}Tap anyone to change their score.</p><div class="rv">${
    G.players.map((p, i) => {
      const e = d.e[i];
      const s = R.scoreEntry(e);
      return `<button class="rvr ${R.isBust(e) ? 'b' : ''}" data-go="${i}">${T.avatar(p.c, R.isBust(e) ? 'sad' : R.isFlip7(e) ? 'happy' : 'wide')}<span class="n">${esc(p.n)}<small>${esc(detail(e))}</small></span><span class="s">${R.isBust(e) ? '0' : '+' + s}<small>→ ${before[i] + s}</small></span></button>`;
    }).join('')}</div>`;
  $('prevP').disabled = false;
  $('nextP').textContent = d.edit != null ? 'Save changes' : 'Bank the round';
}

const curEntry = () => local.draft.e[local.draft.cur];

$('strip').addEventListener('click', (ev) => {
  const b = ev.target.closest('[data-p]');
  if (b) go(b.dataset.p === 'rev' ? 'rev' : +b.dataset.p);
});
$('pane').addEventListener('click', (ev) => {
  const g = ev.target.closest('[data-go]');
  if (g) { if (!g.disabled) go(+g.dataset.go); return; }
  const b = ev.target.closest('button');
  if (!b) return;
  const e = curEntry();
  if (b.id === 'clr') { Object.assign(e, R.blankEntry()); T.sfx.untap(); }
  else if (b.id === 'untype') { e.manual = ''; }
  else if (b.dataset.n != null) {
    const k = +b.dataset.n;
    if (e.nums.includes(k)) { e.nums = e.nums.filter((x) => x !== k); T.sfx.untap(); }
    else {
      if (e.nums.length >= R.FLIP7_CARDS) return toast("7 cards is the max, that's a Flip 7!");
      e.nums.push(k);
      buzz(8);
      if (e.nums.length === R.FLIP7_CARDS) { T.sfx.flip7(); burst(90, T); } else T.sfx.tap();
    }
  } else if (b.dataset.m) {
    const m = +b.dataset.m;
    e.mods = e.mods.includes(m) ? e.mods.filter((x) => x !== m) : [...e.mods, m];
    T.sfx.tap();
  } else if (b.dataset.x2) { e.x2 = !e.x2; T.sfx.tap(); }
  else if (b.dataset.bust) { e.bust = !e.bust; if (e.bust) { T.sfx.bust(); buzz(60); } else T.sfx.untap(); }
  else return;
  save();
  renderSheet();
});
/*
 * Typing a score updates the sheet in place. It must NOT redraw the sheet:
 * a redraw when the box loses focus would swallow the tap that caused it
 * (e.g. tapping the next player's chip straight after typing).
 */
$('pane').addEventListener('input', (ev) => {
  if (ev.target.id !== 'manualIn') return;
  const d = local.draft;
  const e = curEntry();
  ev.target.value = ev.target.value.replace(/\D/g, '').slice(0, 3);
  e.manual = ev.target.value;
  const score = R.scoreEntry(e);
  const before = R.totals(G, d.edit ?? G.rounds.length)[d.cur];
  const typed = R.isTyped(e);
  const p = G.players[d.cur];
  const who = document.querySelector('#pane .who');
  who.style.background = R.isBust(e) ? 'var(--bustBg)' : p.c;
  who.style.setProperty('--whoInk', R.isBust(e) ? '#fff' : inkOn(p.c));
  $('liveNum').textContent = score;
  $('whoSub').textContent = R.isBust(e) ? 'Bust! Scores 0' : `${before} → ${before + score}`;
  $('cardArea').classList.toggle('dim', typed);
  $('untype').classList.toggle('hide', !typed);
  const chip = $('strip').querySelector(`[data-p="${d.cur}"]`);
  chip.querySelector('b').textContent = R.isBust(e) ? '✕' : score;
  chip.classList.add('done');
  save();
});
$('pane').addEventListener('keydown', (ev) => {
  if (ev.target.id === 'manualIn' && ev.key === 'Enter') { ev.preventDefault(); ev.target.blur(); go(local.draft.cur + 1); }
});
$('prevP').addEventListener('click', () => { const d = local.draft; go(d.cur === 'rev' ? G.players.length - 1 : d.cur - 1); });
$('nextP').addEventListener('click', () => { const d = local.draft; if (d.cur === 'rev') bank(); else go(d.cur + 1); });
$('closeSheet').addEventListener('click', closeSheet);

// Swipe left/right between players.
let touchX = 0, touchY = 0;
$('pane').addEventListener('touchstart', (e) => { touchX = e.touches[0].clientX; touchY = e.touches[0].clientY; }, { passive: true });
$('pane').addEventListener('touchend', (e) => {
  const dx = e.changedTouches[0].clientX - touchX, dy = e.changedTouches[0].clientY - touchY;
  if (Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 1.5 || e.target.tagName === 'INPUT') return;
  const d = local.draft, c = d.cur === 'rev' ? G.players.length : d.cur;
  go(dx < 0 ? c + 1 : c - 1);
}, { passive: true });
// Keyboard: arrows move between players; Escape closes the top-most overlay.
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    for (const id of ['confirm', 'themes', 'menu']) if (!$(id).classList.contains('hide')) return hide(id);
    if (!$('win').classList.contains('hide')) return closeWin();
    if (!$('sheet').classList.contains('hide')) return closeSheet();
    return;
  }
  if ($('sheet').classList.contains('hide') || e.target.tagName === 'INPUT') return;
  const d = local.draft, c = d.cur === 'rev' ? G.players.length : d.cur;
  if (e.key === 'ArrowRight') go(c + 1);
  else if (e.key === 'ArrowLeft') go(c - 1);
});

/** Save the round (new) or the fix (edit). */
function bank() {
  const d = local.draft;
  const op = d.edit != null ? { t: 'edit', i: d.edit, entries: d.e } : { t: 'bank', at: d.at, entries: d.e };
  local.draft = null;
  $('sheet').classList.add('hide');
  if (!dispatch(op)) { local.draft = d; $('sheet').classList.remove('hide'); renderSheet(); return; }
  scrollTo({ top: 0, behavior: 'smooth' });
  if (op.t === 'edit' && !G.done) toast('Round updated');
}

/* ======================================================================== */
/* 7. Winner                                                                 */
/* ======================================================================== */

let waveTimer = 0;

/** Show the winner card. `loud` = play the full party (sound, flyers, particles). */
function celebrate(loud) {
  const t = R.totals(G);
  const order = G.players.map((_, i) => i).sort((a, b) => t[b] - t[a]);
  const w = order[0];
  const p = G.players[w];
  $('win').innerHTML = `${T.decor()}<div class="wcard">
    <div class="wav">${T.avatar(p.c, 'happy')}${T.trophy}</div>
    <div class="kicker">${T.words.kicker}</div><div class="big" id="wName" style="color:${p.c}">${esc(p.n)}</div>
    <p>${t[w]} points in ${G.rounds.length} round${G.rounds.length > 1 ? 's' : ''}</p>
    <div class="podium">${order.map((i, r) => `<div>${T.avatar(G.players[i].c, r === 0 ? 'happy' : 'wide')}<span>${r + 1}. ${esc(G.players[i].n)}</span>${t[i]}</div>`).join('')}</div>
    <button class="btn" id="wRematch">Rematch</button><button class="soft" id="wMore">${T.words.more}</button><button class="soft" id="wClose">Back to the board</button></div>`;
  $('win').classList.remove('hide');
  $('wRematch').onclick = rematch;
  $('wClose').onclick = closeWin;
  $('wMore').onclick = () => party(true);
  $('wRematch').focus({ preventScroll: true });
  if (loud) party(true);
}

function party(withSound) {
  if (withSound) T.sfx.win();
  let waves = 0;
  clearInterval(waveTimer);
  const wave = () => { flyers($('win'), 7, T); burst(70, T); if (++waves >= 4) clearInterval(waveTimer); };
  wave();
  waveTimer = setInterval(wave, 1600);
  rain(160, T);
}

function closeWin() {
  clearInterval(waveTimer);
  $('win').classList.add('hide');
}

function rematch() {
  if (dispatch({ t: 'rematch' })) { closeWin(); T.sfx.hello(); toast(T.words.again); }
}

/* ======================================================================== */
/* 8. Menu, confirm, toast                                                   */
/* ======================================================================== */

const hide = (...ids) => ids.forEach((i) => $(i).classList.add('hide'));
const show = (id) => $(id).classList.remove('hide');

$('menuBtn').innerHTML = ICONS.menu;
$('menuBtn').addEventListener('click', () => {
  $('undoBtn').disabled = !G.started || !G.rounds.length;
  $('rematchBtn').disabled = !G.started;
  $('playersBtn').disabled = !G.started;
  show('menu');
});
document.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => hide(b.dataset.close)));
$('themeBtn').addEventListener('click', () => { hide('menu'); openPicker(); });
$('undoBtn').addEventListener('click', () => {
  hide('menu');
  confirmBox(`Undo round ${G.rounds.length}?`, 'Its scores will be removed.', 'Undo it',
    () => dispatch({ t: 'undo', at: G.rounds.length }) && toast('Last round removed'));
});
$('rematchBtn').addEventListener('click', () => {
  hide('menu');
  if (G.rounds.length && !G.done) confirmBox('Start a rematch?', 'This clears all the scores so far.', 'Rematch', rematch); else rematch();
});
$('playersBtn').addEventListener('click', () => {
  hide('menu');
  const toSetup = () => { local.draft = null; dispatch({ t: 'lobby' }); };
  if (G.rounds.length) confirmBox('Change players?', 'This ends the current game and goes back to setup.', 'Change players', toSetup); else toSetup();
});
$('newBtn').addEventListener('click', () => {
  hide('menu');
  confirmBox('Start a brand new game?', 'This clears all players and scores.', 'Start fresh', () => {
    local.draft = null;
    G = R.newGame();
    closeWin();
    save();
    render();
  });
});
$('scoreBtn').addEventListener('click', () => (G.done ? rematch() : openSheet()));
// Tap outside a sheet to close it.
for (const id of ['sheet', 'menu', 'themes', 'confirm']) {
  $(id).addEventListener('click', (e) => { if (e.target.id === id) id === 'sheet' ? closeSheet() : hide(id); });
}

/** In-page yes/no box. */
function confirmBox(title, text, yes, onYes) {
  $('confirmTitle').textContent = title;
  $('confirmText').textContent = text;
  $('confirmYes').textContent = yes;
  $('confirmYes').onclick = () => { hide('confirm'); onYes(); };
  $('confirmNo').onclick = () => hide('confirm');
  show('confirm');
  $('confirmYes').focus({ preventScroll: true });
}

let toastTimer = 0;
function toast(msg) {
  document.querySelector('.toast')?.remove();
  const el = document.createElement('div');
  el.className = 'toast';
  el.setAttribute('role', 'status');
  el.textContent = msg;
  document.body.append(el);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.remove(), 2600);
}

function renderMute() {
  setMuted(local.mute);
  $('muteBtn').innerHTML = local.mute ? ICONS.soundOff : ICONS.soundOn;
  $('muteBtn').setAttribute('aria-label', local.mute ? 'Sound off, tap to turn on' : 'Sound on, tap to mute');
}
$('muteBtn').addEventListener('click', () => {
  local.mute = !local.mute;
  save();
  renderMute();
  if (!local.mute) T.sfx.hello(); else toast('Sound off');
});

/* ======================================================================== */
/* 9. Start-up                                                               */
/* ======================================================================== */

/** Draw whichever screen the game is on. */
function render() {
  const playing = G.started;
  $('setup').classList.toggle('hide', playing);
  $('game').classList.toggle('hide', !playing);
  if (playing) renderBoard(); else renderSetup();
  if (local.draft && !$('sheet').classList.contains('hide')) renderSheet();
}

function start() {
  // The first touch anywhere unlocks audio on phones (see sound.js).
  addEventListener('pointerdown', unlockAudio, { once: true, capture: true });
  addEventListener('keydown', unlockAudio, { once: true, capture: true });
  initFx($('fx'));
  load();
  applyTheme(local.skin);
  renderMute();
  render();
  if (G.done) celebrate(false);
}
start();

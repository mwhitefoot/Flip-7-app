/**
 * app.js - UI controller for the Flip 7 scorekeeper.
 *
 * Index
 *   1. State and persistence      G (the game), local (this phone only)
 *   2. Moves                      dispatch(): apply locally, or send to the room
 *   3. Rooms                      create / join / leave / share a live game
 *   4. Setup screen               players and target
 *   5. Board and history          leaderboard, progress tracks, round table
 *   6. Round sheet                score one round, player by player, then review
 *   7. Winner                     celebration overlay
 *   8. Menu, confirm, toast       small shared UI pieces
 *   9. Start-up
 *
 * Data flow: every change to the game is an "op" (see rules.applyOp).
 * dispatch(op) applies it locally, or in a room sends it to the server, which
 * applies the same rules and broadcasts the result to every phone. setGame()
 * is the one place a new game state enters the UI.
 *
 * Security: player names are the only free text. They are cleaned by
 * rules.cleanName and always HTML-escaped (esc) before rendering. Colours
 * come only from rules.COLORS.
 */
import * as R from './rules.js';
import { cat, paws, finishStar, crown, rainbow, ICONS, backgroundPattern } from './art.js';
import { sfx, meow, setMuted, buzz } from './sound.js';
import { initFx, burst, rain, flyCats } from './fx.js';
import { createRoom, fetchRoom, RoomLink, CODE_RE, normaliseCode } from './sync.js';

const $ = (id) => document.getElementById(id);
const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
/** Escape text for safe use inside HTML. */
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ESC[c]);
const NUM_HUE = ['#8c7d8a', '#e0503a', '#ef7a22', '#d9a000', '#5ba33b', '#16a37e', '#1a90b8', '#3a6fd6', '#6a56d6', '#a04ec4', '#d03f8a', '#e0364d', '#4a3a8c'];

/* ======================================================================== */
/* 1. State and persistence                                                  */
/* ======================================================================== */

const STORE_KEY = 'flip7.v3';
/** The game. Shared with other phones when in a room. */
let G = R.newGame();
/**
 * This phone only:
 *   mute   sound off
 *   draft  the round being scored: { e: Entry[], cur: index|'rev', edit: roundIndex|null, at: roundCount }
 *   room   code of the room this phone is in, or null
 */
let local = { mute: false, draft: null, room: null };
let link = null;            // RoomLink while in a room
let roomStatus = 'live';    // 'live' | 'reconnecting'
let viewers = 0;            // phones connected to the room
let justAdded = -1;         // index of the player just added (for the pop animation)
let busy = false;           // a move is being sent

function save() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify({ G, local })); } catch { /* private mode or full */ }
}

/** Load saved state, migrating the single-file versions of the app. Everything is sanitised. */
function load() {
  let raw = null;
  try { raw = JSON.parse(localStorage.getItem(STORE_KEY)); } catch { /* corrupt */ }
  if (raw && raw.G) {
    G = R.sanitizeGame(raw.G);
    local.mute = raw.local?.mute === true;
    local.room = CODE_RE.test(raw.local?.room) ? raw.local.room : null;
    const d = raw.local?.draft;
    if (d && Array.isArray(d.e) && d.e.length === G.players.length) {
      local.draft = { e: d.e.map(R.sanitizeEntry), cur: d.cur === 'rev' ? 'rev' : Math.max(0, Math.min(G.players.length - 1, d.cur | 0)),
        edit: Number.isInteger(d.edit) && d.edit < G.rounds.length ? d.edit : null, at: d.at | 0 };
    }
    return;
  }
  try { // v2 (single-file app): rounds were already entry objects
    const v2 = JSON.parse(localStorage.getItem('flip7v2'));
    if (v2 && v2.players) { G = R.sanitizeGame(v2); local.mute = v2.mute === true; }
  } catch { /* ignore */ }
}

/* ======================================================================== */
/* 2. Moves                                                                  */
/* ======================================================================== */

/**
 * Apply a move. In a room the server is the referee; otherwise apply locally.
 * @returns {Promise<boolean>} true if the move was accepted
 */
async function dispatch(op) {
  if (link) {
    setBusy(true);
    const r = await link.send(op);
    setBusy(false);
    if (!r.ok) {
      if (r.game) setGame(r.game);
      toast(r.message);
      return false;
    }
    setGame(r.game, true);
    return true;
  }
  const r = R.applyOp(G, op);
  if (!r.ok) { toast(r.message); return false; }
  setGame(r.game, true);
  return true;
}

function setBusy(b) {
  busy = b;
  $('nextP').disabled = b;
  if (b) $('nextP').textContent = 'Saving…';
}

/**
 * The single entry point for a new game state (from this phone or the room).
 * Works out what changed and reacts: closes stale drafts, plays sounds,
 * celebrates a win.
 * @param {object} next  sanitised game
 * @param {boolean} mine true if this phone made the change
 */
function setGame(next, mine = false) {
  const prev = G;
  G = next;
  const d = local.draft;
  if (d) {
    const gone = d.e.length !== G.players.length || !G.started
      || (d.edit == null ? d.at !== G.rounds.length : d.edit >= G.rounds.length);
    if (gone) {
      if (!mine && !$('sheet').classList.contains('hide')) toast('Scores changed on another phone, so this round was closed');
      local.draft = null;
      $('sheet').classList.add('hide');
    }
  }
  save();
  render();
  if (!prev.done && G.done) { celebrate(true); return; }
  if (prev.done && !G.done) closeWin();
  if (G.rounds.length > prev.rounds.length && G.started) {
    sfx.chime();
    if (G.rounds.at(-1).some(R.isFlip7)) burst(120);
    if (!mine) toast(`Round ${G.rounds.length} scored on another phone`);
    const w = R.winnerIndex(G);
    if (w === -2) toast('Tied at the top. Play another round!');
  }
}

/* ======================================================================== */
/* 3. Rooms                                                                  */
/* ======================================================================== */

/** Connect this phone to a room, optionally starting from a known game. */
function enterRoom(code, game) {
  link?.close();
  local.room = code;
  roomStatus = 'reconnecting';
  link = new RoomLink(code, {
    onGame: (g) => { if (JSON.stringify(g) !== JSON.stringify(G)) setGame(g); },
    onStatus: (s) => { roomStatus = s; renderRoomPill(); },
    onViewers: (n) => { viewers = n; renderRoomPill(); if (!$('share').classList.contains('hide')) renderShare(); },
    getBackup: () => G,
  });
  if (game) setGame(game);
  else save();
  link.connect();
  render();
}

function leaveRoom() {
  link?.close();
  link = null;
  local.room = null;
  save();
  render();
  toast('Left the shared game. Scores stay on this phone.');
}

/** Join by code, checking first if that would replace a game in progress. */
async function joinRoom(raw) {
  const code = normaliseCode(raw);
  if (!CODE_RE.test(code)) return toast('Game codes are 5 letters and numbers');
  if (code === local.room) { toast('You are already in that game'); return; }
  let room;
  try { room = await fetchRoom(code); } catch (e) { return toast(e.message); }
  if (!room) return toast(`No game found with code ${code}`);
  const go = () => { enterRoom(code, room.game); meow(0, 760); toast(`Joined game ${code}`); };
  if (G.rounds.length && !local.room) {
    confirmBox('Join this game?', 'The game on this phone will be replaced by the shared one.', 'Join', go);
  } else go();
}

async function startSharing() {
  if (!G.started) return toast('Deal a game first, then share it');
  $('shareBody').innerHTML = '<p class="lead">Creating a game code…</p>';
  try {
    const { code, game } = await createRoom(G);
    enterRoom(code, game);
    meow(0, 800);
    renderShare();
  } catch (e) {
    renderShare();
    toast(e.message);
  }
}

const roomUrl = (code) => `${location.origin}/?room=${code}`;

function renderShare() {
  const b = $('shareBody');
  if (!local.room) {
    b.innerHTML = `<p class="lead">Get a code so everyone can follow the scores and take turns scoring on their own phone. Every phone sees changes instantly.</p>
      <button class="btn" id="mkRoom">Get a game code</button>
      <p class="shareNote">Separate tables can each run their own game at the same time.</p>`;
    $('mkRoom').onclick = startSharing;
    return;
  }
  const code = local.room;
  b.innerHTML = `<p class="lead">Other phones open this app, tap <b>Join</b> and enter:</p>
    <div class="code" aria-label="Game code ${code.split('').join(' ')}">${code}</div>
    <p class="link">${esc(roomUrl(code))}</p>
    <p class="shareNote">${viewers > 1 ? `${viewers} phones connected` : 'Only this phone so far'}</p>
    <button class="btn sun" id="shareLink">Send the link</button>
    <button class="soft" id="copyCode">Copy the code</button>
    <button class="soft" id="leave">Leave the shared game</button>`;
  $('shareLink').onclick = async () => {
    const url = roomUrl(code);
    try {
      if (navigator.share) await navigator.share({ title: 'Flip 7 game', text: `Join our Flip 7 game, code ${code}`, url });
      else { await navigator.clipboard.writeText(url); toast('Link copied'); }
    } catch { /* user cancelled */ }
  };
  $('copyCode').onclick = async () => {
    try { await navigator.clipboard.writeText(code); toast('Code copied'); } catch { toast(`The code is ${code}`); }
  };
  $('leave').onclick = () => { $('share').classList.add('hide'); leaveRoom(); };
}

function renderRoomPill() {
  const p = $('roomPill');
  p.classList.toggle('hide', !local.room || !G.started);
  if (!local.room) return;
  p.classList.toggle('off', roomStatus !== 'live');
  p.innerHTML = `<i></i>${roomStatus === 'live' ? 'Shared game' : 'Reconnecting'} · <b>${local.room}</b>${viewers > 1 ? ` · ${viewers} phones` : ''}`;
}

/* ======================================================================== */
/* 4. Setup screen                                                           */
/* ======================================================================== */

function renderSetup() {
  $('peek').innerHTML = cat('#ff7a3d', 'wide') + paws('#ff7a3d');
  $('plist').innerHTML = G.players.length
    ? G.players.map((p, i) => `<div class="prow0 ${i === justAdded ? 'new' : ''}">${cat(p.c)}<span>${esc(p.n)}</span><button data-rm="${i}" aria-label="Remove ${esc(p.n)}">×</button></div>`).join('')
    : '<div class="empty">No players yet. You need at least 2.</div>';
  justAdded = -1;
  $('targetRow').innerHTML = R.TARGETS.map((t) => `<button data-t="${t}" class="${t === G.target ? 'on' : ''}" aria-pressed="${t === G.target}">${t}</button>`).join('');
  const n = G.players.length;
  $('startBtn').disabled = n < 2;
  $('startBtn').textContent = n < 2 ? `Add ${2 - n} more player${n === 1 ? '' : 's'}` : `Deal me in · ${n} players`;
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
  sfx.tap();
  save();
  renderSetup();
});
$('plist').addEventListener('click', (e) => {
  const b = e.target.closest('[data-rm]');
  if (!b) return;
  G.players.splice(+b.dataset.rm, 1);
  sfx.untap();
  save();
  renderSetup();
});
$('targetRow').addEventListener('click', (e) => {
  const b = e.target.closest('[data-t]');
  if (!b) return;
  G.target = +b.dataset.t;
  sfx.tap();
  save();
  renderSetup();
});
$('startBtn').addEventListener('click', async () => {
  if (G.players.length < 2) return;
  if (await dispatch({ t: 'setup', players: G.players, target: G.target })) meow(0, 700);
});
$('joinForm').addEventListener('submit', (e) => { e.preventDefault(); joinRoom($('codeIn').value); });
$('codeIn').addEventListener('input', (e) => { e.target.value = normaliseCode(e.target.value); });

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
    const badge = l ? `<span class="badge ${R.isBust(l) ? 'bust' : R.isFlip7(l) ? 'f7' : ''}">${R.isBust(l) ? 'Bust' : '+' + R.scoreEntry(l)}${R.isFlip7(l) ? ' · Flip 7!' : ''}</span>` : '';
    const stats = [busts && `${busts} bust${busts > 1 ? 's' : ''}`, f7s && `${f7s} Flip 7${f7s > 1 ? 's' : ''}`].filter(Boolean).join(' · ') || (n ? 'Steady paws' : 'Ready to flip');
    return `<div class="pcard ${lead ? 'lead' : ''}">${badge}
      <div class="ptop">${cat(p.c, l && R.isBust(l) ? 'sad' : lead ? 'happy' : 'wide')}
        <div class="pname">${esc(p.n)}${lead ? '<span class="crown">Top cat</span>' : ''}<em>${stats}</em></div>
        <div class="ptotal">${t[i]}<small>of ${G.target}</small></div></div>
      <div class="track"><div class="rail"><i style="left:25%"></i><i style="left:50%"></i><i style="left:75%"></i><div class="fill" data-w="${pct}" style="background:${p.c}"></div></div>
        ${finishStar(pct >= 100 ? '#ffc93c' : '#fff3c4')}<div class="runner" data-w="${pct}">${cat(p.c, 'happy')}</div></div>
      <div class="tl"><span>0</span><span>${G.target / 2}</span><span>${G.target}</span></div></div>`;
  }).join('');
  // Animate the bars on the next frame so the width transition runs.
  requestAnimationFrame(() => requestAnimationFrame(() => {
    document.querySelectorAll('.fill').forEach((f) => { f.style.width = f.dataset.w + '%'; });
    document.querySelectorAll('.runner').forEach((f) => { f.style.left = `max(17px, ${f.dataset.w}%)`; });
  }));

  if (!n) { $('hist').innerHTML = '<tbody><tr><td class="note">Scores land here after round 1.</td></tr></tbody>'; return; }
  const head = `<thead><tr><th>Round</th>${G.players.map((p) => `<th style="color:${p.c}">${esc(p.n)}</th>`).join('')}</tr></thead>`;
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
}

function detail(e) {
  if (R.isTyped(e)) return 'Typed in';
  if (e.bust) return 'Bust';
  if (!e.nums.length && !e.mods.length) return 'No cards yet';
  return [[...e.nums].sort((a, b) => a - b).join(', '), e.x2 && '×2', e.mods.map((m) => '+' + m).join(' '), e.nums.length === 7 && 'Flip 7 +15']
    .filter(Boolean).join(' · ');
}

function renderSheet(moved = false) {
  const d = local.draft;
  const roundNo = (d.edit ?? G.rounds.length);
  $('sheetTitle').innerHTML = `${d.edit != null ? 'Fixing round' : 'Round'} ${roundNo + 1}<small>${esc(R.dealerOf(G, roundNo)?.n ?? '')} deals</small>`;
  $('strip').innerHTML = G.players.map((p, i) => {
    const e = d.e[i];
    const touched = R.isTyped(e) || e.bust || e.nums.length || e.mods.length;
    return `<button class="st ${d.cur === i ? 'on' : ''} ${touched ? 'done' : ''}" data-p="${i}" style="--c:${p.c}">${cat(p.c, R.isBust(e) ? 'sad' : 'wide')}${esc(p.n)} <b>${R.isBust(e) ? '✕' : R.scoreEntry(e)}</b></button>`;
  }).join('') + `<button class="st rev ${d.cur === 'rev' ? 'on' : ''}" data-p="rev">Review ✓</button>`;
  $('strip').querySelector('.on')?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: moved ? 'smooth' : 'auto' });
  if (d.cur === 'rev') return renderReview();

  const i = d.cur;
  const e = d.e[i];
  const p = G.players[i];
  const score = R.scoreEntry(e);
  const before = R.totals(G, roundNo)[i];
  const typed = R.isTyped(e);
  $('pane').innerHTML = `
    <div class="who" style="background:${R.isBust(e) ? 'var(--red)' : p.c}">
      <button class="arr" data-go="${i - 1}" ${i === 0 ? 'disabled' : ''} aria-label="Previous player">${ICONS.left}</button>
      <div class="mid">${cat('#fff', R.isBust(e) ? 'sad' : R.isFlip7(e) ? 'happy' : 'wide')}<div class="nm">${esc(p.n)}<small id="whoSub">${R.isBust(e) ? 'Bust! Scores 0' : `${before} → ${before + score}`}</small></div><div class="num" id="liveNum">${score}</div></div>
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
    <div class="typed"><label for="manualIn">Rather type the score?</label><input id="manualIn" type="number" inputmode="numeric" min="0" max="${R.LIMITS.manual}" placeholder="–" value="${typed ? esc(e.manual) : ''}"><button id="untype" class="${typed ? '' : 'hide'}">Use cards</button></div>`;
  $('prevP').disabled = i === 0;
  const nx = G.players[i + 1];
  if (!busy) $('nextP').textContent = nx ? `Next: ${nx.n} ›` : 'Review round ›';
}

function renderReview() {
  const d = local.draft;
  const before = R.totals(G, d.edit ?? G.rounds.length);
  $('pane').innerHTML = `<div class="rvhead">Looks right?</div><p class="rvsub">Tap anyone to change their score.</p><div class="rv">${
    G.players.map((p, i) => {
      const e = d.e[i];
      const s = R.scoreEntry(e);
      return `<button class="rvr ${R.isBust(e) ? 'b' : ''}" data-go="${i}">${cat(p.c, R.isBust(e) ? 'sad' : R.isFlip7(e) ? 'happy' : 'wide')}<span class="n">${esc(p.n)}<small>${esc(detail(e))}</small></span><span class="s">${R.isBust(e) ? '0' : '+' + s}<small>→ ${before[i] + s}</small></span></button>`;
    }).join('')}</div>`;
  $('prevP').disabled = false;
  if (!busy) $('nextP').textContent = d.edit != null ? 'Save changes' : 'Bank the round';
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
  if (b.id === 'clr') { Object.assign(e, R.blankEntry()); sfx.untap(); }
  else if (b.id === 'untype') { e.manual = ''; }
  else if (b.dataset.n != null) {
    const k = +b.dataset.n;
    if (e.nums.includes(k)) { e.nums = e.nums.filter((x) => x !== k); sfx.untap(); }
    else {
      if (e.nums.length >= R.FLIP7_CARDS) return toast("7 cards is the max, that's a Flip 7!");
      e.nums.push(k);
      buzz(8);
      if (e.nums.length === R.FLIP7_CARDS) { sfx.flip7(); burst(90); } else sfx.tap();
    }
  } else if (b.dataset.m) {
    const m = +b.dataset.m;
    e.mods = e.mods.includes(m) ? e.mods.filter((x) => x !== m) : [...e.mods, m];
    sfx.tap();
  } else if (b.dataset.x2) { e.x2 = !e.x2; sfx.tap(); }
  else if (b.dataset.bust) { e.bust = !e.bust; if (e.bust) { sfx.bust(); buzz(60); } else sfx.untap(); }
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
  e.manual = ev.target.value.replace(/\D/g, '').slice(0, 3);
  const score = R.scoreEntry(e);
  const before = R.totals(G, d.edit ?? G.rounds.length)[d.cur];
  const typed = R.isTyped(e);
  $('liveNum').textContent = score;
  document.querySelector('#pane .who').style.background = R.isBust(e) ? 'var(--red)' : G.players[d.cur].c;
  $('whoSub').textContent = R.isBust(e) ? 'Bust! Scores 0' : `${before} → ${before + score}`;
  $('cardArea').classList.toggle('dim', typed);
  $('untype').classList.toggle('hide', !typed);
  const chip = $('strip').querySelector(`[data-p="${d.cur}"]`);
  chip.querySelector('b').textContent = R.isBust(e) ? '✕' : score;
  chip.classList.add('done');
  save();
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
// Arrow keys and Escape on a keyboard.
addEventListener('keydown', (e) => {
  if ($('sheet').classList.contains('hide') || e.target.tagName === 'INPUT') return;
  const d = local.draft, c = d.cur === 'rev' ? G.players.length : d.cur;
  if (e.key === 'ArrowRight') go(c + 1);
  else if (e.key === 'ArrowLeft') go(c - 1);
  else if (e.key === 'Escape') closeSheet();
});

/** Save the round (new) or the fix (edit). */
async function bank() {
  if (busy) return;
  const d = local.draft;
  const op = d.edit != null ? { t: 'edit', i: d.edit, entries: d.e } : { t: 'bank', at: d.at, entries: d.e };
  const ok = await dispatch(op);
  if (!ok) { if (local.draft) renderSheet(); return; }
  local.draft = null;
  $('sheet').classList.add('hide');
  save();
  renderBoard();
  scrollTo({ top: 0, behavior: 'smooth' });
  if (op.t === 'edit' && !G.done) toast('Round updated');
}

/* ======================================================================== */
/* 7. Winner                                                                 */
/* ======================================================================== */

let waveTimer = 0;

/** Show the winner card. `loud` = play the full party (sound, cats, confetti). */
function celebrate(loud) {
  const t = R.totals(G);
  const order = G.players.map((_, i) => i).sort((a, b) => t[b] - t[a]);
  const w = order[0];
  const p = G.players[w];
  $('win').innerHTML = `${rainbow('')}${rainbow('two')}<div class="wcard">
    <div class="wav">${cat(p.c, 'happy')}${crown}</div>
    <div class="kicker">The top cat is</div><div class="big" id="wName" style="color:${p.c}">${esc(p.n)}</div>
    <p>${t[w]} points in ${G.rounds.length} round${G.rounds.length > 1 ? 's' : ''}</p>
    <div class="podium">${order.map((i, r) => `<div>${cat(G.players[i].c, r === 0 ? 'happy' : 'wide')}<span>${r + 1}. ${esc(G.players[i].n)}</span>${t[i]}</div>`).join('')}</div>
    <button class="btn" id="wRematch">Rematch</button><button class="soft" id="wMeow">More meows!</button><button class="soft" id="wClose">Back to the board</button></div>`;
  $('win').classList.remove('hide');
  $('wRematch').onclick = () => dispatch({ t: 'rematch' }).then((ok) => ok && (closeWin(), meow(0, 760), toast('Fresh game, same crew')));
  $('wClose').onclick = closeWin;
  $('wMeow').onclick = () => party(true);
  if (loud) party(true);
}

function party(withSound) {
  if (withSound) sfx.win();
  let waves = 0;
  clearInterval(waveTimer);
  const wave = () => { flyCats($('win'), 7); burst(70); if (++waves >= 4) clearInterval(waveTimer); };
  wave();
  waveTimer = setInterval(wave, 1600);
  rain(160);
}

function closeWin() {
  clearInterval(waveTimer);
  $('win').classList.add('hide');
}

/* ======================================================================== */
/* 8. Menu, confirm, toast                                                   */
/* ======================================================================== */

const hide = (...ids) => ids.forEach((i) => $(i).classList.add('hide'));

$('menuBtn').addEventListener('click', () => {
  $('undoBtn').disabled = !G.started || !G.rounds.length;
  $('rematchBtn').disabled = !G.started;
  $('playersBtn').disabled = !G.started;
  $('shareBtn').textContent = local.room ? `Shared game · ${local.room}` : 'Play on more phones';
  $('menu').classList.remove('hide');
});
document.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => hide(b.dataset.close)));
$('shareBtn').addEventListener('click', () => { hide('menu'); renderShare(); $('share').classList.remove('hide'); });
$('roomPill').addEventListener('click', () => { renderShare(); $('share').classList.remove('hide'); });
$('undoBtn').addEventListener('click', () => {
  hide('menu');
  confirmBox(`Undo round ${G.rounds.length}?`, 'Its scores will be removed for everyone.', 'Undo it',
    () => dispatch({ t: 'undo', at: G.rounds.length }).then((ok) => ok && toast('Last round removed')));
});
$('rematchBtn').addEventListener('click', () => {
  hide('menu');
  const go = () => dispatch({ t: 'rematch' }).then((ok) => ok && (closeWin(), meow(0, 760), toast('Fresh game, same crew')));
  if (G.rounds.length && !G.done) confirmBox('Start a rematch?', 'This clears all the scores so far.', 'Rematch', go); else go();
});
$('playersBtn').addEventListener('click', () => {
  hide('menu');
  confirmBox('Change players?', 'This ends the current game and goes back to setup.', 'Change players', () => dispatch({ t: 'lobby' }));
});
$('newBtn').addEventListener('click', () => {
  hide('menu');
  confirmBox('Start a brand new game?', local.room ? 'This phone leaves the shared game and clears its players and scores.' : 'This clears all players and scores.', 'Start fresh', () => {
    if (link) { link.close(); link = null; local.room = null; }
    local.draft = null;
    G = R.newGame();
    closeWin();
    save();
    render();
  });
});
$('scoreBtn').addEventListener('click', () => {
  if (G.done) dispatch({ t: 'rematch' }).then((ok) => ok && (meow(0, 760), toast('Fresh game, same crew')));
  else openSheet();
});
// Tap outside a sheet to close it.
for (const id of ['sheet', 'menu', 'share', 'confirm']) {
  $(id).addEventListener('click', (e) => { if (e.target.id === id) id === 'sheet' ? closeSheet() : hide(id); });
}

/** In-page yes/no box. */
function confirmBox(title, text, yes, onYes) {
  $('confirmTitle').textContent = title;
  $('confirmText').textContent = text;
  $('confirmYes').textContent = yes;
  $('confirmYes').onclick = () => { hide('confirm'); onYes(); };
  $('confirmNo').onclick = () => hide('confirm');
  $('confirm').classList.remove('hide');
  $('confirmYes').focus();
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
  if (!local.mute) meow(0, 750); else toast('Sound off');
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
  renderRoomPill();
  if (local.draft && !$('sheet').classList.contains('hide')) renderSheet();
}

function start() {
  document.documentElement.style.setProperty('--pat', backgroundPattern());
  initFx($('fx'));
  load();
  renderMute();
  render();
  if (local.room) enterRoom(local.room);
  if (G.done) celebrate(false);
  // A shared link: /?room=CODE
  const code = new URLSearchParams(location.search).get('room');
  if (code) {
    history.replaceState(null, '', location.pathname);
    joinRoom(code);
  }
}
start();

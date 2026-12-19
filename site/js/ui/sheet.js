/**
 * ui/sheet.js - Scoring a round: one pane per player (number cards,
 * modifiers, bust, or type a score), then a review pane, then "Bank".
 * With the odds helper on, each player's pane also shows the chance the
 * next card busts them and how many of each card are left (odds.js), and
 * asks for the cards that leave the deck without scoring: the card that
 * bust them, action cards, and duplicates thrown away with a Second Chance.
 */
import * as R from '../rules.js';
import { countSeen, deckLeft, handOdds, handsOut, keepFlipping, pct, riskLevel } from '../odds.js';
import { S, dispatch, setDraft, save } from '../store.js';
import { ICONS } from '../art.js';
import { buzz } from '../sound.js';
import { burst } from '../fx.js';
import { $, esc, show, hide, isOpen, toast, inkOn, infoBox } from './dom.js';
import { T } from './theme.js';

/** Colour for each number card (darker hues so the digits pass contrast on white). */
const NUM_HUE = ['#8c7d8a', '#e0503a', '#c4561a', '#9a7000', '#4e9a33', '#13997a', '#1a88b0', '#3a6fd6', '#6a56d6', '#a04ec4', '#d03f8a', '#e0364d', '#4a3a8c'];

/** Open the sheet for the next round, or to fix round `edit`. */
export function openSheet(edit = null) {
  const G = S.game;
  if (edit != null) setDraft({ e: G.rounds[edit].map((x) => R.sanitizeEntry(x)), cur: 'rev', edit, at: G.rounds.length });
  else if (!S.draft || S.draft.edit != null || S.draft.at !== G.rounds.length) setDraft({ e: G.players.map(R.blankEntry), cur: 0, edit: null, at: G.rounds.length });
  show('sheet', '#nextP');
  renderSheet();
}

export function closeSheet() {
  hide('sheet');
  if (S.draft?.edit != null) setDraft(null); // unsaved fixes are dropped; a new round in progress is kept
}

/** Close the sheet if the game moved on under it (e.g. undo, rematch). */
export function checkDraft() {
  const d = S.draft;
  if (!d) return;
  const G = S.game;
  const gone = d.e.length !== G.players.length || !G.started || (d.edit == null ? d.at !== G.rounds.length : d.edit >= G.rounds.length);
  if (gone) { setDraft(null); hide('sheet'); }
}

/** Move to player index `to`, or 'rev' for the review pane. */
function go(to) {
  const d = S.draft;
  d.cur = to === 'rev' || to >= S.game.players.length ? 'rev' : Math.max(0, to);
  save();
  renderSheet(true);
  $('pane').scrollTop = 0;
}

function detail(e) {
  if (R.isTyped(e)) return 'Typed in';
  if (e.bust) return e.bustOn != null ? `Bust on a ${e.bustOn}` : 'Bust';
  if (!e.nums.length && !e.mods.length) return 'No cards';
  return [[...e.nums].sort((a, b) => a - b).join(', '), e.x2 && '×2', e.mods.map((m) => '+' + m).join(' '), e.nums.length === 7 && 'Flip 7 +15']
    .filter(Boolean).join(' · ');
}

/** The deck as far as we know it for the round being scored (null when the odds helper is off). */
function currentDeck() {
  const d = S.draft;
  if (!S.prefs.odds || d.edit != null) return null;
  return deckLeft(countSeen(handsOut(S.game, d.e, S.prefs.track, d.at)));
}

/** How the risk builds up if they keep flipping: 1, 2, 3 more cards, and before a Flip 7. */
function stepsRow(e, deck) {
  const k = keepFlipping(e, deck);
  const cell = (p, label) => `<span class="risk-${riskLevel(p)}"><b>${pct(p)}</b>${label}</span>`;
  return `<div class="oSteps" role="group" aria-label="Chance of busting if they keep flipping">
    <p>If they keep flipping, chance of busting within:</p>
    <div>${k.within.map((p, i) => cell(p, i === 0 ? '1 card' : `${i + 1} cards`)).join('')}${cell(k.beforeFlip7, 'before a Flip 7')}</div>
  </div>`;
}

/** The odds panel for one player. */
function oddsPanel(e, name, deck) {
  if (!deck || R.isTyped(e) || e.bust) return '';
  const G = S.game;
  const o = handOdds(e, deck);
  const level = e.nums.length ? riskLevel(o.bust) : 'none';
  const from = G.deckFrom || 0;
  const scope = !S.prefs.track ? 'this round only' : from >= S.draft.at ? 'since the last shuffle' : `since round ${from + 1}`;
  const label = !e.nums.length ? 'chance of busting: no cards yet, so any card is safe'
    : o.saved ? `chance the next card busts ${esc(name)}: their Second Chance covers a duplicate`
    : `chance the next card busts ${esc(name)}`;
  return `<section class="odds risk-${level}" aria-label="Odds for ${esc(name)}'s next card">
    <div class="oTop"><div class="oBig">${pct(o.bust)}</div><div class="oLbl">${label}</div>
      <button class="oInfo" id="oddsInfo" aria-label="How the odds work">?</button></div>
    <div class="meter" aria-hidden="true"><i style="width:${Math.max(2, o.bust * 100)}%"></i></div>
    ${e.nums.length ? stepsRow(e, deck) : ''}
    ${o.saved && e.nums.length ? `<p class="oF7">${pct(o.dupe)} chance the next card uses up their Second Chance</p>` : ''}
    ${o.flip7 != null ? `<p class="oF7">★ ${pct(o.flip7)} chance the next card makes a Flip 7</p>` : ''}
    ${deck.over.length ? `<p class="oWarn">More ${deck.over.join(', ')} entered than the deck holds, so it must have been reshuffled. <button id="reshuffle">Start counting again</button></p>`
      : `<p class="oDeck">${deck.total} cards left · counted ${scope} · <button id="reshuffle">Deck reshuffled?</button></p>`}
  </section>`;
}

/** A row of the player's held numbers, to say which one a card duplicated. */
function heldPicker(e, attr, isOn, label) {
  const held = [...e.nums].sort((a, b) => a - b);
  return `<div class="pick" role="group" aria-label="${label}">${held.map((n) => `<button class="c sm ${isOn(n) ? 'on' : ''}" ${attr}="${n}" style="--hue:${NUM_HUE[n]}" aria-pressed="${isOn(n)}">${n}</button>`).join('')}</div>`;
}

/**
 * Cards that leave the deck without scoring, asked only when the odds helper
 * is on. None of these change the score.
 */
function extraCards(e) {
  let out = '';
  if (e.bust) {
    out += `<div class="lbl2"><span>Which card bust them?</span></div>`;
    out += e.nums.length ? heldPicker(e, 'data-bo', (n) => e.bustOn === n, 'The duplicate that bust them')
      : '<p class="hint">Tap the number cards they had first, then the one they drew twice.</p>';
  }
  out += `<div class="lbl2"><span>Action cards<i class="legend">for the odds only, tap again to add more</i></span></div>
    <div class="acts">${Object.entries(R.ACTIONS).map(([k, name]) => {
      const n = e.acts[k];
      return `<button class="act ${n ? 'on' : ''}" data-act="${k}" aria-label="${name} cards: ${n}. Tap to change">${name}${n ? `<b>${n > 1 ? '×' + n : '✓'}</b>` : ''}</button>`;
    }).join('')}</div>`;
  if (e.acts.second && e.nums.length) {
    out += `<div class="lbl2"><span>Used their Second Chance on a…</span></div>`
      + heldPicker(e, 'data-dup', (n) => e.dupes.includes(n), 'Duplicates thrown away with a Second Chance')
      + `<p class="hint">${e.dupes.length >= e.acts.second ? 'Second Chance used.' : 'Not used yet, so a duplicate won\'t bust them.'}</p>`;
  }
  return out;
}

export function renderSheet(moved = false) {
  const d = S.draft;
  const G = S.game;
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
  const deck = currentDeck();
  $('pane').innerHTML = `
    <div class="who" style="background:${R.isBust(e) ? 'var(--bustBg)' : p.c};--whoInk:${R.isBust(e) ? '#fff' : inkOn(p.c)}">
      <button class="arr" data-go="${i - 1}" ${i === 0 ? 'disabled' : ''} aria-label="Previous player">${ICONS.left}</button>
      <div class="mid">${T.avatar('#ffffff', R.isBust(e) ? 'sad' : R.isFlip7(e) ? 'happy' : 'wide')}<div class="nm">${esc(p.n)}<small id="whoSub">${R.isBust(e) ? 'Bust! Scores 0' : `${before} → ${before + score}`}</small></div><div class="num" id="liveNum" aria-live="polite">${score}</div></div>
      <button class="arr" data-go="${i + 1}" aria-label="Next player">${ICONS.right}</button>
    </div>
    ${oddsPanel(e, p.n, deck)}
    <div id="cardArea" class="${typed ? 'dim' : ''}">
      <div class="lbl2"><span>${e.bust && S.prefs.odds ? 'Number cards they had' : `Number cards kept (${e.nums.length}/7)`}${deck ? '<i class="legend">small number = left in deck</i>' : ''}</span>${e.nums.length || e.mods.length || e.x2 || e.bust ? '<button id="clr">Clear</button>' : ''}</div>
      <div class="cards ${e.bust && !S.prefs.odds ? 'dim' : ''} ${deck ? 'withOdds' : ''}">${Array.from({ length: R.MAX_CARD + 1 }, (_, k) => {
        const held = e.nums.includes(k);
        const left = deck ? deck.nums[k] : null;
        const aria = deck ? `${k}, ${left} left in the deck, ${pct(left / deck.total)} chance next${held ? ', would bust' : ''}` : `${k}`;
        return `<button class="c ${held ? 'on' : ''}" data-n="${k}" style="--hue:${NUM_HUE[k]}" aria-pressed="${held}" aria-label="${aria}">${k}${deck ? `<small class="left ${held && left ? 'risk' : ''}">${left}</small>` : ''}</button>`;
      }).join('')}</div>
      ${R.isFlip7(e) ? '<div class="f7msg">Flip 7! +15 bonus</div>' : ''}
      <div class="lbl2"><span>Modifiers</span></div>
      <div class="mods ${e.bust ? 'dim' : ''}">${R.MODIFIERS.map((m) => `<button class="m ${e.mods.includes(m) ? 'on' : ''}" data-m="${m}" aria-pressed="${e.mods.includes(m)}">+${m}</button>`).join('')}<button class="m x2 ${e.x2 ? 'on' : ''}" data-x2="1" aria-pressed="${e.x2}">×2</button></div>
      <button class="bustB ${e.bust ? 'on' : ''}" data-bust="1" aria-pressed="${e.bust}">${e.bust ? 'Busted, tap to undo' : 'Bust'}</button>
      ${S.prefs.odds ? extraCards(e) : ''}
    </div>
    <div class="typed"><label for="manualIn">Rather type the score?</label><input id="manualIn" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="3" autocomplete="off" placeholder="–" value="${typed ? esc(e.manual) : ''}"><button id="untype" class="${typed ? '' : 'hide'}">Use cards</button></div>`;
  $('prevP').disabled = i === 0;
  const nx = G.players[i + 1];
  $('nextP').textContent = nx ? `Next: ${nx.n} ›` : 'Review round ›';
}

function renderReview() {
  const d = S.draft;
  const G = S.game;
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

const curEntry = () => S.draft.e[S.draft.cur];

/** What the odds helper's "?" explains. */
export const ODDS_HELP = `<p>The Flip 7 deck has 94 cards: 79 number cards (one 0, one 1, two 2s, three 3s and so on up to twelve 12s), 6 modifiers (+2, +4, +6, +8, +10 and ×2) and 9 action cards (three each of Freeze, Flip Three and Second Chance).</p>
  <p>Every card that has left the deck is taken out: the cards each player kept, the card that bust someone, duplicates thrown away with a Second Chance, and action cards. The bust chance is the number of cards left that match one the player holds, divided by all the cards left. For example, if one 12 is out, 11 of the twelve 12s are left, so a player holding that 12 has an 11 in 93 chance of drawing another.</p>
  <p>The big number is for the next card only. The risk builds up quickly if they keep flipping, because each safe card they draw adds another number they could duplicate. The row underneath shows the chance of busting within 1, 2 or 3 more cards (a Flip Three forces 3), and before reaching a Flip 7. For example, holding 12, 11 and 10 at the start of a game: 33% on the next card, 58% within two, 76% within three. In those, modifiers and action cards drawn count as safe flips.</p>
  <p>A player holding an unused Second Chance can't bust on their next card, so their bust chance shows 0%, with the chance they'll use it up.</p>
  <p>The real deck is only reshuffled when it runs out, so by default the count includes earlier rounds. Tap <b>Deck reshuffled?</b> when the dealer reshuffles, to start counting again. You can switch this off in Settings to count this round only.</p>
  <p>It's only as good as what's entered: a card nobody enters is counted as still in the deck. Enter the bust card and action cards for the best figures.</p>`;

$('strip').addEventListener('click', (ev) => {
  const b = ev.target.closest('[data-p]');
  if (b) go(b.dataset.p === 'rev' ? 'rev' : +b.dataset.p);
});
$('pane').addEventListener('click', (ev) => {
  const g = ev.target.closest('[data-go]');
  if (g) { if (!g.disabled) go(+g.dataset.go); return; }
  const b = ev.target.closest('button');
  if (!b) return;
  if (b.id === 'oddsInfo') return infoBox('How the odds work', ODDS_HELP);
  if (b.id === 'reshuffle') { dispatch({ t: 'shuffle' }); toast('Counting from a fresh deck'); T.sfx.chime(); renderSheet(); return; }
  const e = curEntry();
  if (b.id === 'clr') { Object.assign(e, R.blankEntry()); T.sfx.untap(); }
  else if (b.id === 'untype') { e.manual = ''; }
  else if (b.dataset.n != null) {
    const k = +b.dataset.n;
    if (e.nums.includes(k)) {
      e.nums = e.nums.filter((x) => x !== k);
      if (e.bustOn === k) e.bustOn = null;
      e.dupes = e.dupes.filter((x) => x !== k);
      T.sfx.untap();
    }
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
  else if (b.dataset.bust) { e.bust = !e.bust; if (e.bust) { T.sfx.bust(); buzz(60); } else { e.bustOn = null; T.sfx.untap(); } }
  else if (b.dataset.bo != null) { const k = +b.dataset.bo; e.bustOn = e.bustOn === k ? null : k; T.sfx.tap(); }
  else if (b.dataset.act) {
    const k = b.dataset.act;
    e.acts[k] = (e.acts[k] + 1) % (R.ACTION_COPIES + 1);
    if (k === 'second') e.dupes = e.dupes.slice(0, e.acts.second);
    if (e.acts[k]) T.sfx.tap(); else T.sfx.untap();
  } else if (b.dataset.dup != null) {
    const k = +b.dataset.dup;
    if (e.dupes.includes(k)) e.dupes = e.dupes.filter((x) => x !== k);
    else if (e.dupes.length < e.acts.second) e.dupes.push(k);
    else e.dupes = [...e.dupes.slice(1), k];
    T.sfx.tap();
  }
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
  const d = S.draft;
  const e = curEntry();
  ev.target.value = ev.target.value.replace(/\D/g, '').slice(0, 3);
  e.manual = ev.target.value;
  const score = R.scoreEntry(e);
  const before = R.totals(S.game, d.edit ?? S.game.rounds.length)[d.cur];
  const typed = R.isTyped(e);
  const p = S.game.players[d.cur];
  const who = document.querySelector('#pane .who');
  who.style.background = R.isBust(e) ? 'var(--bustBg)' : p.c;
  who.style.setProperty('--whoInk', R.isBust(e) ? '#fff' : inkOn(p.c));
  $('liveNum').textContent = score;
  $('whoSub').textContent = R.isBust(e) ? 'Bust! Scores 0' : `${before} → ${before + score}`;
  $('cardArea').classList.toggle('dim', typed);
  $('untype').classList.toggle('hide', !typed);
  document.querySelector('#pane .odds')?.classList.toggle('hide', typed);
  const chip = $('strip').querySelector(`[data-p="${d.cur}"]`);
  chip.querySelector('b').textContent = R.isBust(e) ? '✕' : score;
  chip.classList.add('done');
  save();
});
$('pane').addEventListener('keydown', (ev) => {
  if (ev.target.id === 'manualIn' && ev.key === 'Enter') { ev.preventDefault(); ev.target.blur(); go(S.draft.cur + 1); }
});
$('prevP').addEventListener('click', () => { const d = S.draft; go(d.cur === 'rev' ? S.game.players.length - 1 : d.cur - 1); });
$('nextP').addEventListener('click', () => { const d = S.draft; if (d.cur === 'rev') bank(); else go(d.cur + 1); });
$('closeSheet').addEventListener('click', closeSheet);

// Swipe left/right between players.
let touchX = 0, touchY = 0;
$('pane').addEventListener('touchstart', (e) => { touchX = e.touches[0].clientX; touchY = e.touches[0].clientY; }, { passive: true });
$('pane').addEventListener('touchend', (e) => {
  const dx = e.changedTouches[0].clientX - touchX, dy = e.changedTouches[0].clientY - touchY;
  if (Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 1.5 || e.target.tagName === 'INPUT') return;
  const d = S.draft, c = d.cur === 'rev' ? S.game.players.length : d.cur;
  go(dx < 0 ? c + 1 : c - 1);
}, { passive: true });
// Arrow keys move between players while the sheet is open.
addEventListener('keydown', (e) => {
  if (!isOpen('sheet') || e.target.tagName === 'INPUT' || !S.draft) return;
  const d = S.draft, c = d.cur === 'rev' ? S.game.players.length : d.cur;
  if (e.key === 'ArrowRight') go(c + 1);
  else if (e.key === 'ArrowLeft') go(c - 1);
});

/** Save the round (new) or the fix (edit). */
function bank() {
  const d = S.draft;
  const op = d.edit != null ? { t: 'edit', i: d.edit, entries: d.e } : { t: 'bank', at: d.at, entries: d.e };
  setDraft(null);
  hide('sheet');
  const r = dispatch(op);
  if (!r.ok) { setDraft(d); show('sheet'); renderSheet(); toast(r.message); return; }
  scrollTo({ top: 0, behavior: 'smooth' });
  if (op.t === 'edit' && !S.game.done) toast('Round updated');
}

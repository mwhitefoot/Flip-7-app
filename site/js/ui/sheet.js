/**
 * ui/sheet.js - Scoring a round: one pane per player (number cards,
 * modifiers, bust, or type a score), then a review pane, then "Bank".
 * With the odds helper on, each player's pane also shows the chance the
 * next card busts them and how many of each card are left (odds.js), and
 * lets the scorer mark a Second Chance and the card that bust a player.
 */
import * as R from '../rules.js';
import { deckNow, handOdds, keepFlipping, pct, riskLevel } from '../odds.js';
import { S, dispatch, setDraft, save } from '../store.js';
import { ICONS } from '../art.js';
import { buzz } from '../sound.js';
import { burst } from '../fx.js';
import { $, esc, show, hide, isOpen, toast, inkOn, infoBox } from './dom.js';
import { T } from './theme.js';
import { ch, play, charOf } from './anim.js';

/** What the current player's hand looked like at the last draw, to pick a reaction. */
let seen = null;

/** Colour for each number card (darker hues so the digits pass contrast on white). */
const NUM_HUE = ['#8c7d8a', '#e0503a', '#c4561a', '#9a7000', '#4e9a33', '#13997a', '#1a88b0', '#3a6fd6', '#6a56d6', '#a04ec4', '#d03f8a', '#e0364d', '#4a3a8c'];

/** Open the sheet for the next round, or to fix round `edit`. */
export function openSheet(edit = null) {
  const G = S.game;
  if (edit != null) setDraft({ e: G.rounds[edit].map((x) => R.sanitizeEntry(x)), cur: 'rev', edit, at: G.rounds.length });
  else if (!S.draft || S.draft.edit != null || S.draft.at !== G.rounds.length) setDraft({ e: G.players.map(R.blankEntry), cur: 0, edit: null, at: G.rounds.length });
  seen = null;
  show('sheet', '#nextP');
  renderSheet();
}

export function closeSheet() {
  hide('sheet');
  seen = null;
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
  return deckNow(S.game, d.e, { carry: S.prefs.track, upto: d.at });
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

/** One line on what the count is based on, so a wrong assumption is easy to spot. */
function deckLine(deck) {
  const left = `About ${Math.round(deck.total)} cards left`;
  const round = `round ${deck.since + 1}`;
  const scope = !S.prefs.track ? 'counting this round only'
    : deck.early ? `cards came round again in ${round}, so the deck was shuffled`
    : deck.auto ? `the deck ran out in ${round} and was reshuffled`
    : deck.since > 0 ? `shuffled in ${round}`
    : 'counted from round 1';
  return `<p class="oDeck">${left} · ${scope}${deck.rough ? ' · rougher, as some hands had no cards entered' : ''}
    ${S.prefs.track ? '· <button id="reshuffle">Just shuffled?</button>' : ''}</p>
    ${S.prefs.track && deck.early ? '<p class="oDeck">Shuffling every round? Switch off “Deck carries over between rounds” in Settings.</p>' : ''}`;
}

/** The odds panel for one player. */
function oddsPanel(e, name, deck) {
  if (!deck || R.isTyped(e) || e.bust) return '';
  const o = handOdds(e, deck);
  const level = e.nums.length ? riskLevel(o.bust) : 'none';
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
    ${deckLine(deck)}
  </section>`;
}

/** A row of the player's held numbers, to say which one a card duplicated. */
function heldPicker(e, attr, isOn, label) {
  const held = [...e.nums].sort((a, b) => a - b);
  return `<div class="pick" role="group" aria-label="${label}">${held.map((n) => `<button class="c sm ${isOn(n) ? 'on' : ''}" ${attr}="${n}" style="--hue:${NUM_HUE[n]}" aria-pressed="${isOn(n)}">${n}</button>`).join('')}</div>`;
}

/**
 * Extras for the odds helper, shown only when it is on. Neither changes the
 * score. Action cards other than Second Chance are never asked for: the
 * engine allows for them itself.
 */
function extraCards(e) {
  let out = '';
  if (e.bust) {
    out += `<div class="lbl2"><span>Which card bust them?<i class="legend">optional, sharpens the odds</i></span></div>`;
    out += e.nums.length ? heldPicker(e, 'data-bo', (n) => e.bustOn === n, 'The duplicate that bust them')
      : '<p class="hint">Tap the number cards they had, then the one they drew twice.</p>';
  }
  const used = e.dupes.length >= e.second;
  out += `<div class="lbl2"><span>Second Chance</span></div>
    <div class="acts">
      <button class="act ${e.second ? 'on' : ''}" data-sc="toggle" aria-pressed="${e.second > 0}">${e.second ? `Has a Second Chance ✓${e.second > 1 ? ` ×${e.second}` : ''}` : 'Got a Second Chance'}</button>
      ${e.second && used && e.second < R.SECOND_CHANCES ? '<button class="act" data-sc="more">Got another one</button>' : ''}
    </div>`;
  if (e.second && e.nums.length) {
    out += `<div class="lbl2"><span>Used it on a…</span></div>`
      + heldPicker(e, 'data-dup', (n) => e.dupes.includes(n), 'The duplicate they threw away with the Second Chance')
      + `<p class="hint">${used ? 'Second Chance used.' : 'Not used yet, so a duplicate won\'t bust them.'}</p>`;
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
    return `<button class="st ${d.cur === i ? 'on' : ''} ${touched ? 'done' : ''}" data-p="${i}" style="--c:${p.c}">${ch(T, p.c, R.isBust(e) ? 'sad' : 'wide', 's' + i)}${esc(p.n)} <b>${R.isBust(e) ? '✕' : R.scoreEntry(e)}</b></button>`;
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
      <div class="mid">${ch(T, '#ffffff', R.isBust(e) ? 'sad' : R.isFlip7(e) ? 'happy' : 'wide', 'hero')}<div class="nm">${esc(p.n)}<small id="whoSub">${R.isBust(e) ? 'Bust! Scores 0' : `${before} → ${before + score}`}</small></div><div class="num" id="liveNum" aria-live="polite">${score}</div></div>
      <button class="arr" data-go="${i + 1}" aria-label="Next player">${ICONS.right}</button>
    </div>
    ${oddsPanel(e, p.n, deck)}
    <div id="cardArea" class="${typed ? 'dim' : ''}">
      <div class="lbl2"><span>${e.bust && S.prefs.odds ? 'Number cards they had' : `Number cards kept (${e.nums.length}/7)`}${deck ? '<i class="legend">small number = left in deck</i>' : ''}</span>${e.nums.length || e.mods.length || e.x2 || e.bust ? '<button id="clr">Clear</button>' : ''}</div>
      <div class="cards ${e.bust && !S.prefs.odds ? 'dim' : ''} ${deck ? 'withOdds' : ''}">${Array.from({ length: R.MAX_CARD + 1 }, (_, k) => {
        const held = e.nums.includes(k);
        const left = deck ? Math.round(deck.nums[k]) : null;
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
  react(i, e);
  $('prevP').disabled = i === 0;
  const nx = G.players[i + 1];
  $('nextP').textContent = nx ? `Next: ${nx.n} ›` : 'Review round ›';
}

/**
 * The current player's character reacts to what just changed: picked (hop),
 * a card added (nod), bust (cross, then sulks), Flip 7 (a flip), a Second
 * Chance (a laugh of relief).
 */
function react(i, e) {
  const now = { cur: i, n: e.nums.length, bust: R.isBust(e), f7: R.isFlip7(e), sc: e.second || 0 };
  const hero = charOf($('pane'), 'hero');
  const was = seen;
  seen = now;
  if (!was || was.cur !== i) { play(hero, 'hop'); play(charOf($('strip'), 's' + i), 'hop', { delay: 60 }); return; }
  if (now.bust && !was.bust) { play(hero, 'angry'); play(charOf($('strip'), 's' + i), 'angry'); }
  else if (now.f7 && !was.f7) play(hero, 'flip');
  else if (now.sc > was.sc) play(hero, 'laugh');
  else if (now.n > was.n || (!now.bust && was.bust)) play(hero, 'nod');
}

/** Forget the last hand when the sheet closes, so reopening counts as picking someone. */
export const forgetSeen = () => { seen = null; };

function renderReview() {
  const d = S.draft;
  const G = S.game;
  const before = R.totals(G, d.edit ?? G.rounds.length);
  const empty = d.e.filter((e) => !R.isTyped(e) && !e.bust && !e.nums.length && !e.mods.length).length;
  $('pane').innerHTML = `<div class="rvhead">Looks right?</div><p class="rvsub">${empty ? `${empty} player${empty > 1 ? 's have' : ' has'} no cards yet. ` : ''}Tap anyone to change their score.</p><div class="rv">${
    G.players.map((p, i) => {
      const e = d.e[i];
      const s = R.scoreEntry(e);
      return `<button class="rvr ${R.isBust(e) ? 'b' : ''}" data-go="${i}">${ch(T, p.c, R.isBust(e) ? 'sad' : R.isFlip7(e) ? 'happy' : 'wide', 'v' + i)}<span class="n">${esc(p.n)}<small>${esc(detail(e))}</small></span><span class="s">${R.isBust(e) ? '0' : '+' + s}<small>→ ${before[i] + s}</small></span></button>`;
    }).join('')}</div>`;
  $('prevP').disabled = false;
  $('nextP').textContent = d.edit != null ? 'Save changes' : 'Bank the round';
  // Arriving at the review: everyone glances up in turn; busts sulk.
  if (seen?.cur !== 'rev') d.e.forEach((e, i) => play(charOf($('pane'), 'v' + i), R.isBust(e) ? 'sulk' : R.isFlip7(e) ? 'laugh' : 'nod', { delay: 120 + i * 90 }));
  seen = { cur: 'rev' };
}

const curEntry = () => S.draft.e[S.draft.cur];

/** What the odds helper's "?" explains. */
export const ODDS_HELP = `<p>The Flip 7 deck has 94 cards: 79 number cards (one 0, one 1, two 2s, three 3s and so on up to twelve 12s), 6 modifiers (+2, +4, +6, +8, +10 and ×2) and 9 action cards (three each of Freeze, Flip Three and Second Chance).</p>
  <p><b>The big number</b> is the chance the next card busts this player: the cards left that match one they hold, out of all the cards left. If one 12 is out, 11 of the twelve 12s are left, so a player holding it has about an 11 in 93 chance of drawing another.</p>
  <p><b>If they keep flipping.</b> The risk builds up fast, because every safe card adds another number they could match. The row underneath shows the chance of busting within 1, 2 or 3 more cards (a Flip Three forces 3), and before reaching a Flip 7. Holding 12, 11 and 10 at the start of a game: 33% on the next card, 58% within two, 76% within three.</p>
  <p><b>What's left in the deck.</b> Every number and modifier entered is taken out, in this round and earlier ones, because the real deck is only reshuffled when it runs out. The app works out for itself when the deck has run out and starts again from a full deck, less the cards on the table. If you shuffle early, tap <b>Just shuffled?</b>. If you shuffle every round, switch off <b>Deck carries over between rounds</b> in Settings.</p>
  <p><b>Action cards</b> aren't entered. About one card in ten is one, and the app allows for that.</p>
  <p><b>Second Chance.</b> Mark it when a player gets one: they can't bust on their next card, so it shows 0% with the chance they'll use it up.</p>
  <p><b>Busts.</b> Leave the busted player's cards in and, if you like, tap the one that bust them. If you don't, the app shares the missing card between the numbers they held.</p>
  <p>It was checked against thousands of simulated games played to the official rules. With every card entered, players bust as often as the app says: when it shows 34%, it happens 34% of the time.</p>`;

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
  if (b.id === 'reshuffle') { dispatch({ t: 'shuffle' }); toast('Counting from a freshly shuffled deck'); T.sfx.chime(); renderSheet(); return; }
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
  else if (b.dataset.sc === 'toggle') {
    if (e.second) { e.second = 0; e.dupes = []; T.sfx.untap(); } else { e.second = 1; T.sfx.tap(); }
  } else if (b.dataset.sc === 'more') { e.second = Math.min(R.SECOND_CHANCES, e.second + 1); T.sfx.tap(); }
  else if (b.dataset.dup != null) {
    const k = +b.dataset.dup;
    if (e.dupes.includes(k)) e.dupes = e.dupes.filter((x) => x !== k);
    else if (e.dupes.length < e.second) e.dupes.push(k);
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

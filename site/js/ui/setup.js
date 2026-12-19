/**
 * ui/setup.js - The setup screen: theme card, players and target.
 * Players are edited locally (store.editSetup) until "Deal" sends the
 * 'setup' move.
 */
import * as R from '../rules.js';
import { S, dispatch, editSetup } from '../store.js';
import { $, esc, toast } from './dom.js';
import { T, themeCardHTML, openPicker } from './theme.js';

let justAdded = -1; // index of the player just added (pop animation)

export function renderSetup() {
  const G = S.game;
  $('peek').innerHTML = T.mascot();
  $('themeOpen').innerHTML = themeCardHTML();
  $('themeOpen').setAttribute('aria-label', `Theme: ${T.name}. Change theme`);
  $('plist').innerHTML = G.players.length
    ? G.players.map((p, i) => `<div class="prow0 ${i === justAdded ? 'new' : ''}">${T.avatar(p.c, 'wide')}<span>${esc(p.n)}${i === 0 ? '<small>deals first</small>' : ''}</span>
        <button class="mv" data-up="${i}" ${i === 0 ? 'disabled' : ''} aria-label="Move ${esc(p.n)} up">↑</button><button data-rm="${i}" aria-label="Remove ${esc(p.n)}">×</button></div>`).join('')
    : '<div class="empty">No players yet. Add them in the order you sit, so the deal goes round the table.</div>';
  justAdded = -1;
  $('targetRow').innerHTML = R.TARGETS.map((t) => `<button data-t="${t}" class="${t === G.target ? 'on' : ''}" role="radio" aria-checked="${t === G.target}">${t}</button>`).join('');
  const n = G.players.length;
  $('startBtn').disabled = n < 2;
  $('startBtn').textContent = n < 2 ? `Add ${2 - n} more player${n === 1 ? '' : 's'}` : `${T.words.deal} · ${n} players`;
}

$('themeOpen').addEventListener('click', openPicker);
$('addForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const n = R.cleanName($('nameIn').value);
  if (!n) return $('nameIn').focus();
  const G = S.game;
  if (G.players.length >= R.LIMITS.players) return toast(`${R.LIMITS.players} players max`);
  if (G.players.some((p) => p.n.toLowerCase() === n.toLowerCase())) return toast(`${n} is already playing`);
  editSetup((g) => { const used = g.players.map((p) => p.c); g.players.push({ n, c: R.COLORS.find((x) => !used.includes(x)) }); });
  justAdded = S.game.players.length - 1;
  $('nameIn').value = '';
  $('nameIn').focus();
  T.sfx.tap();
  renderSetup();
});
$('plist').addEventListener('click', (e) => {
  const rm = e.target.closest('[data-rm]');
  const up = e.target.closest('[data-up]');
  if (rm) { editSetup((g) => g.players.splice(+rm.dataset.rm, 1)); T.sfx.untap(); }
  else if (up && !up.disabled) { const i = +up.dataset.up; editSetup((g) => g.players.splice(i - 1, 0, g.players.splice(i, 1)[0])); T.sfx.tap(); }
  else return;
  renderSetup();
});
$('targetRow').addEventListener('click', (e) => {
  const b = e.target.closest('[data-t]');
  if (!b) return;
  editSetup((g) => { g.target = +b.dataset.t; });
  T.sfx.tap();
  renderSetup();
});
$('startBtn').addEventListener('click', () => {
  const G = S.game;
  if (G.players.length < 2) return;
  const r = dispatch({ t: 'setup', players: G.players, target: G.target });
  if (r.ok) T.sfx.hello(); else toast(r.message);
});

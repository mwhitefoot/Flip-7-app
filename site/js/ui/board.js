/**
 * ui/board.js - The game screen: leaderboard with progress tracks, and the
 * round-by-round table (tap a round to fix it).
 */
import * as R from '../rules.js';
import { S } from '../store.js';
import { $, esc } from './dom.js';
import { T } from './theme.js';
import { openSheet } from './sheet.js';

export function renderBoard() {
  const G = S.game;
  const t = R.totals(G);
  const n = G.rounds.length;
  const last = G.rounds[n - 1];
  const order = G.players.map((_, i) => i).sort((a, b) => t[b] - t[a] || a - b);
  const top = t[order[0]];
  $('sub').textContent = `Scorekeeper · first to ${G.target}`;
  $('roundTitle').textContent = G.done ? 'Game over!' : `Round ${n + 1}`;
  $('toWin').textContent = G.done ? 'Tap Rematch to go again'
    : `${R.dealerOf(G, n)?.n ?? ''} deals${top > 0 ? ` · leader needs ${Math.max(0, G.target - top)}` : ''}`;
  $('scoreBtn').textContent = G.done ? 'Rematch' : S.draft && S.draft.edit == null ? `Carry on scoring round ${n + 1}` : `Score round ${n + 1}`;
  $('board').classList.toggle('compact', G.players.length > 6);

  $('board').innerHTML = order.map((i, rank) => {
    const p = G.players[i];
    const pct = Math.min(100, (t[i] / G.target) * 100);
    const l = last && last[i];
    const busts = G.rounds.filter((r) => R.isBust(r[i])).length;
    const f7s = G.rounds.filter((r) => R.isFlip7(r[i])).length;
    const lead = rank === 0 && top > 0;
    const badge = l && (R.scoreEntry(l) > 0 || R.isBust(l))
      ? `<span class="badge ${R.isBust(l) ? 'bust' : R.isFlip7(l) ? 'f7' : ''}">${R.isBust(l) ? 'Bust' : '+' + R.scoreEntry(l)}${R.isFlip7(l) ? ' · Flip 7!' : ''}</span>` : '';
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

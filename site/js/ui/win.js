/**
 * ui/win.js - The winner overlay and its party (theme sound, flyers, particles).
 */
import * as R from '../rules.js';
import { S, dispatch } from '../store.js';
import { burst, rain, flyers } from '../fx.js';
import { $, esc, show, hide, toast } from './dom.js';
import { T } from './theme.js';

let waveTimer = 0;

/** Show the winner card. `loud` = the full party (sound, flyers, particles). */
export function celebrate(loud) {
  const G = S.game;
  const t = R.totals(G);
  const order = G.players.map((_, i) => i).sort((a, b) => t[b] - t[a]);
  const p = G.players[order[0]];
  $('win').innerHTML = `${T.decor()}<div class="wcard">
    <div class="wav">${T.avatar(p.c, 'happy')}${T.trophy}</div>
    <div class="kicker">${T.words.kicker}</div><div class="big" id="wName" style="color:${p.c}">${esc(p.n)}</div>
    <p>${t[order[0]]} points in ${G.rounds.length} round${G.rounds.length > 1 ? 's' : ''}</p>
    <div class="podium">${order.map((i, r) => `<div>${T.avatar(G.players[i].c, r === 0 ? 'happy' : 'wide')}<span>${r + 1}. ${esc(G.players[i].n)}</span>${t[i]}</div>`).join('')}</div>
    <button class="btn" id="wRematch">Rematch</button><button class="soft" id="wMore">${T.words.more}</button><button class="soft" id="wClose">Back to the board</button></div>`;
  show('win', '#wRematch');
  $('wRematch').onclick = rematch;
  $('wClose').onclick = closeWin;
  $('wMore').onclick = () => party(true);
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

export function closeWin() {
  clearInterval(waveTimer);
  hide('win');
}

export function rematch() {
  if (dispatch({ t: 'rematch' }).ok) { closeWin(); T.sfx.hello(); toast(T.words.again); }
}

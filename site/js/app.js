/**
 * app.js - Starts the app and wires the pieces together.
 *
 * Architecture (see README.md > Architecture):
 *   rules.js        game rules and the reducer (pure)
 *   odds.js         deck model and probabilities (pure)
 *   store.js        state, saving on this phone, dispatch(op) + subscribe()
 *   themes/         the 45 themes (art, colours, wording, sounds)
 *   sound.js, fx.js synthesised sound; confetti and flyers
 *   ui/*.js         one module per screen: setup, board, sheet, theme, settings, win
 *   app.js          this file: render(), effects after each move, menu, header, start-up
 */
import * as R from './rules.js';
import { S, load, subscribe } from './store.js';
import { THEMES } from './themes/index.js';
import { ICONS } from './art.js';
import { setMuted, unlockAudio } from './sound.js';
import { initFx, burst } from './fx.js';
import { $, show, hide, isOpen, OVERLAYS, toast, confirmBox } from './ui/dom.js';
import { T, applyTheme, onThemeChange, openPicker } from './ui/theme.js';
import { renderSetup } from './ui/setup.js';
import { renderBoard, reactToRound } from './ui/board.js';
import { syncAnimPref } from './ui/anim.js';
import { openSheet, closeSheet, renderSheet, checkDraft } from './ui/sheet.js';
import { celebrate, closeWin, rematch } from './ui/win.js';
import { openSettings, renderSettings, onSettingsChange, setSound } from './ui/settings.js';
import { dispatch, resetGame } from './store.js';

/** Draw whichever screen the game is on (plus an open round sheet). */
function render() {
  const playing = S.game.started;
  $('setup').classList.toggle('hide', !!playing);
  $('game').classList.toggle('hide', !playing);
  if (playing) renderBoard(); else renderSetup();
  if (S.draft && isOpen('sheet')) renderSheet();
  renderHeader();
}

function renderHeader() {
  $('muteBtn').innerHTML = S.prefs.mute ? ICONS.soundOff : ICONS.soundOn;
  $('muteBtn').setAttribute('aria-label', S.prefs.mute ? 'Sound off, tap to turn on' : 'Sound on, tap to mute');
  $('menuBtn').innerHTML = ICONS.menu;
}

/** After every accepted move: redraw, then sounds and celebrations. */
subscribe(({ prev, game }) => {
  checkDraft();
  render();
  if (!prev.done && game.done) return celebrate(true);
  if (prev.done && !game.done) closeWin();
  if (game.rounds.length > prev.rounds.length) {
    T.sfx.chime();
    reactToRound(game);
    if (game.rounds.at(-1).some(R.isFlip7)) burst(120, T);
    if (R.winnerIndex(game) === -2) toast('Tied at the top. Play another round!');
  }
});
onThemeChange(render);
onSettingsChange((wiped) => {
  if (wiped) { applyTheme(S.prefs.skin); setMuted(S.prefs.mute); syncAnimPref(); closeWin(); }
  render();
});

/* ---- Header and menu ---------------------------------------------------- */

$('muteBtn').addEventListener('click', () => setSound(S.prefs.mute));
$('menuBtn').addEventListener('click', () => {
  const G = S.game;
  $('undoBtn').disabled = !G.started || !G.rounds.length;
  $('rematchBtn').disabled = !G.started;
  $('playersBtn').disabled = !G.started;
  show('menu');
});
document.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => hide(b.dataset.close)));
$('settingsBtn').addEventListener('click', () => { hide('menu'); openSettings(); });
$('themeBtn').addEventListener('click', () => { hide('menu'); openPicker(); });
$('undoBtn').addEventListener('click', () => {
  hide('menu');
  confirmBox(`Undo round ${S.game.rounds.length}?`, 'Its scores will be removed.', 'Undo it',
    () => dispatch({ t: 'undo', at: S.game.rounds.length }).ok && toast('Last round removed'));
});
$('rematchBtn').addEventListener('click', () => {
  hide('menu');
  if (S.game.rounds.length && !S.game.done) confirmBox('Start a rematch?', 'This clears all the scores so far.', 'Rematch', rematch); else rematch();
});
$('playersBtn').addEventListener('click', () => {
  hide('menu');
  const toSetup = () => dispatch({ t: 'lobby' });
  if (S.game.rounds.length) confirmBox('Change players?', 'This ends the current game and goes back to setup.', 'Change players', toSetup); else toSetup();
});
$('newBtn').addEventListener('click', () => {
  hide('menu');
  confirmBox('Start a brand new game?', 'This clears all players and scores.', 'Start fresh', () => { resetGame(); closeWin(); render(); });
});
$('scoreBtn').addEventListener('click', () => (S.game.done ? rematch() : openSheet()));

// Tap the dimmed background to close a sheet; Escape closes the top-most overlay.
for (const id of ['sheet', 'menu', 'themes', 'confirm', 'settings', 'info']) {
  $(id).addEventListener('click', (e) => { if (e.target.id === id) (id === 'sheet' ? closeSheet() : hide(id)); });
}
addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  const top = OVERLAYS.find(isOpen);
  if (top === 'sheet') closeSheet(); else if (top === 'win') closeWin(); else if (top) hide(top);
});

/* ---- Start-up ----------------------------------------------------------- */

function start() {
  // Real taps unlock audio on phones (iPhone ignores touchstart/pointerdown for this; see sound.js).
  for (const ev of ['touchend', 'click', 'keydown']) addEventListener(ev, unlockAudio, { capture: true, passive: true });
  initFx($('fx'));
  load((id) => !!THEMES[id]);
  applyTheme(S.prefs.skin);
  syncAnimPref();
  setMuted(S.prefs.mute);
  render();
  renderSettings();
  if (S.game.done) celebrate(false);
}
start();

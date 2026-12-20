/**
 * ui/settings.js - Settings: sound (with a test and a status line), the odds
 * helper, theme, privacy (clear everything) and about.
 */
import { S, setPref, wipe } from '../store.js';
import { setMuted, audioStatus, unlockAudio } from '../sound.js';
import { $, show, hide, confirmBox, toast, infoBox } from './dom.js';
import { T, themeCardHTML, openPicker } from './theme.js';
import { syncAnimPref } from './anim.js';
import { ODDS_HELP } from './sheet.js';

let afterChange = () => {};
/** Register what to redraw when a setting changes. */
export const onSettingsChange = (fn) => { afterChange = fn; };

const STATUS = {
  muted: 'Sound effects are off.',
  unsupported: "This browser can't play the app's sounds.",
  ready: 'Sound is working. If you still hear nothing, check the volume and Bluetooth.',
  waiting: 'Tap “Test sound” to start the sound.',
};

const sw = (id, on) => { const b = $(id); b.setAttribute('aria-checked', String(on)); };

export function renderSettings() {
  sw('sSound', !S.prefs.mute);
  sw('sOdds', S.prefs.odds);
  sw('sTrack', S.prefs.track);
  sw('sAnim', S.prefs.anim);
  $('animNote').textContent = matchMedia('(prefers-reduced-motion: reduce)').matches
    ? "Your phone's reduce-motion setting is on, so characters keep still. Their faces still change."
    : 'Characters hop, laugh, sulk and dance as the game goes. Their faces still change when this is off.';
  $('trackRow').classList.toggle('dim', !S.prefs.odds);
  $('sTrack').disabled = !S.prefs.odds;
  $('sThemeBtn').innerHTML = themeCardHTML();
  $('sStatus').textContent = STATUS[audioStatus()];
}

export function openSettings() { renderSettings(); show('settings'); }

/** Sound on/off (also used by the speaker button in the header). */
export function setSound(on) {
  setPref('mute', !on);
  setMuted(!on);
  afterChange();
  if (on) { unlockAudio(); T.sfx.hello(); } else toast('Sound off');
}

$('sSound').addEventListener('click', () => { setSound(S.prefs.mute); renderSettings(); });
$('sTest').addEventListener('click', () => {
  if (S.prefs.mute) setSound(true);
  unlockAudio();
  T.sfx.chime();
  setTimeout(renderSettings, 400);
});
$('sOdds').addEventListener('click', () => {
  setPref('odds', !S.prefs.odds);
  renderSettings();
  afterChange();
  toast(S.prefs.odds ? 'Odds helper on' : 'Odds helper off');
});
$('sTrack').addEventListener('click', () => { setPref('track', !S.prefs.track); renderSettings(); afterChange(); });
$('sAnim').addEventListener('click', () => {
  setPref('anim', !S.prefs.anim);
  syncAnimPref();
  renderSettings();
  afterChange();
  toast(S.prefs.anim ? 'Characters will move' : 'Characters keep still');
});
$('sOddsHelp').addEventListener('click', () => infoBox('How the odds work', ODDS_HELP));
$('sThemeBtn').addEventListener('click', () => { hide('settings'); openPicker(); });
$('sWipe').addEventListener('click', () => confirmBox('Clear everything?', 'This removes all players, scores and settings saved by this app on this phone. It can’t be undone.', 'Clear everything', () => {
  wipe();
  hide('settings');
  afterChange(true);
  toast('Everything cleared from this phone');
}));

/**
 * ui/theme.js - The current theme, the theme card on the setup screen, and
 * the theme picker.
 *
 * Picker behaviour: it opens on the current theme. Tapping a card previews
 * it (in its own colours, with its hello sound) without changing the app.
 * "Hear it" plays a sample. "Use" applies it; × keeps the old theme.
 */
import { THEMES, THEME_IDS, GROUPS, themeOf, tokenStyle, paletteOf } from '../themes/index.js';
import { ICONS } from '../art.js';
import { setPref } from '../store.js';
import { $, show, hide, toast } from './dom.js';
import { ch, play } from './anim.js';

/** The current theme (a live binding: always read it as T). */
export let T = THEMES.cats;
const darkQuery = matchMedia('(prefers-color-scheme: dark)');
let onChange = () => {};
/** Register what to redraw when the theme or dark mode changes. */
export const onThemeChange = (fn) => { onChange = fn; };

/** Switch the whole app to a theme: colours, fonts, background, art and sounds. */
export function applyTheme(id) {
  T = themeOf(id);
  const root = document.documentElement;
  root.setAttribute('style', `${tokenStyle(T, darkQuery.matches)};--pat:${T.pattern()}`);
  root.dataset.skin = T.id;
  root.toggleAttribute('data-wide', !!T.font.wide);
  root.toggleAttribute('data-glow', !!T.font.glow);
  document.querySelector('meta[name="theme-color"]').content = paletteOf(T, darkQuery.matches).p.bg;
  $('logo').innerHTML = ch(T, T.mascotColor, 'happy', 'logo');
}
// Follow the phone's light/dark setting live.
darkQuery.addEventListener('change', () => { applyTheme(T.id); onChange(); });

/** The theme card on the setup screen (and the theme row in settings). */
export function themeCardHTML() {
  const { p } = paletteOf(T, darkQuery.matches);
  return `${T.avatar(T.mascotColor, 'happy')}<span><b>${T.name}</b><small>${T.blurb}</small>
    <span class="swatch" aria-hidden="true">${[p.bg, p.btn, p.sun, p.accent].map((c) => `<i style="background:${c}"></i>`).join('')}</span></span><span class="chg">Change</span>`;
}

/* ---- Picker ------------------------------------------------------------- */

const picker = { id: 'cats', group: 'All' };

export function openPicker() {
  picker.id = T.id;
  picker.group = 'All';
  renderPicker(true);
  show('themes', '.tcard[aria-selected=true]');
}

function renderPicker(scroll = false) {
  const c = THEMES[picker.id];
  const dark = darkQuery.matches;
  const pv = $('pv');
  pv.setAttribute('style', `${tokenStyle(c, dark)};--pvpat:${c.pattern()}`);
  pv.innerHTML = `<div><div class="hero">${ch(c, c.mascotColor, 'happy', 'pv')}</div>
      <div class="moods">${['laugh', 'wide', 'sad', 'angry'].map((m) => c.avatar(c.mascotColor, m)).join('')}</div></div>
    <div><h3>${c.name}</h3><span class="grp">${c.group}</span><p>${c.blurb}</p><p class="hearL">♪ ${c.hear}</p></div>
    <div class="sample">${c.avatar('#4d8cf5', 'wide')}<em><b>${c.words.leader}</b></em><span class="fake" aria-hidden="true">${c.words.deal}</span></div>`;
  $('tchips').innerHTML = ['All', ...GROUPS].map((g) => `<button role="tab" aria-selected="${g === picker.group}" data-g="${g}">${g}</button>`).join('')
    + '<button data-g="random" aria-label="Surprise me: preview a random theme">Surprise me</button>';
  if (!scroll) play(pv.querySelector('svg.ch'), 'laugh', { delay: 150 });
  const groups = picker.group === 'All' ? GROUPS : [picker.group];
  $('tlist').innerHTML = groups.map((g) => {
    const ids = THEME_IDS.filter((id) => THEMES[id].group === g);
    return `${picker.group === 'All' ? `<h4>${g}</h4>` : ''}<div class="tgrid">${ids.map((id) => {
      const t = THEMES[id];
      return `<button class="tcard" role="option" data-id="${id}" aria-selected="${id === picker.id}" style="${tokenStyle(t, dark)}">${t.avatar(t.mascotColor, 'happy')}<span><b>${t.name}</b><small>${t.blurb}</small></span>${id === T.id ? '<span class="now">In use</span>' : ''}</button>`;
    }).join('')}</div>`;
  }).join('');
  $('tlist').querySelectorAll('.tcard').forEach((b) => b.style.setProperty('--tpat', THEMES[b.dataset.id].pattern()));
  $('hearBtn').innerHTML = `${ICONS.play} Hear it`;
  $('useBtn').textContent = picker.id === T.id ? `Keep ${c.name}` : `Use ${c.name}`;
  if (scroll) $('tlist').querySelector('[aria-selected=true]')?.scrollIntoView({ block: 'center' });
}

function previewTheme(id) {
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
  hide('themes');
  if (picker.id === T.id) return;
  applyTheme(picker.id);
  setPref('skin', T.id);
  onChange();
  T.sfx.hello();
  toast(`${T.name} theme on`);
});

/**
 * ui/dom.js - Small DOM helpers shared by every view: element lookup, HTML
 * escaping, overlays (sheets), toasts, the yes/no box and text colour on a
 * player colour.
 *
 * Security: esc() must wrap every piece of user text (player names) that
 * goes into innerHTML. Colours are never user text (they come from rules.COLORS).
 */
export const $ = (id) => document.getElementById(id);

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
/** Escape text for safe use inside HTML. */
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ESC[c]);

/** Overlays, top-most first (used by Escape and by isOpen). */
export const OVERLAYS = ['confirm', 'info', 'settings', 'themes', 'menu', 'win', 'sheet'];
let lastFocus = null;
export const isOpen = (id) => !$(id).classList.contains('hide');
/** Show an overlay and move focus into it (remembering where focus was). */
export function show(id, focusSel) {
  lastFocus = document.activeElement;
  $(id).classList.remove('hide');
  ($(id).querySelector(focusSel || '.x, button') || $(id)).focus({ preventScroll: true });
}
/** Hide overlays and give focus back. */
export function hide(...ids) {
  ids.forEach((i) => $(i).classList.add('hide'));
  if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
}

let toastTimer = 0;
/** A short message at the top of the screen (announced to screen readers). */
export function toast(msg) {
  document.querySelector('.toast')?.remove();
  const el = document.createElement('div');
  el.className = 'toast';
  el.setAttribute('role', 'status');
  el.textContent = msg;
  document.body.append(el);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.remove(), 2600);
}

/** In-page yes/no box (the app avoids browser pop-ups). */
export function confirmBox(title, text, yes, onYes) {
  $('confirmTitle').textContent = title;
  $('confirmText').textContent = text;
  $('confirmYes').textContent = yes;
  $('confirmYes').onclick = () => { hide('confirm'); onYes(); };
  $('confirmNo').onclick = () => hide('confirm');
  show('confirm', '#confirmYes');
}

/** In-page information sheet. `html` must be trusted (built from app text only). */
export function infoBox(title, html) {
  $('infoTitle').textContent = title;
  $('infoBody').innerHTML = html;
  show('info');
}

/** Dark or light text for a player colour, whichever reads better (WCAG relative luminance). */
export function inkOn(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.3 ? '#1d1022' : '#fff';
}

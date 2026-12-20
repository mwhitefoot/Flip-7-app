/**
 * ui/anim.js - The character animator: makes the players' characters move
 * and change expression as the game happens.
 *
 * How it works
 *   - ch() draws a character as an animatable SVG: it remembers its theme,
 *     colour and resting mood, and gets a random offset so a row of
 *     characters never breathes or blinks in step.
 *   - play(el, kind) runs one reaction on it: a short Web Animations API
 *     movement (transform only, so nothing on the page reflows) plus a
 *     change of face for as long as the movement lasts, then the face goes
 *     back to its resting mood.
 *   - Idle life (breathing, blinking) is plain CSS (.idle, .bl in app.css).
 *
 * Animation principles used (see docs/REVIEW.md, version 6.1):
 *   anticipation  a squash down before every jump
 *   squash and stretch, kept small (about 10%) so characters stay on-model
 *   follow-through a landing squash and a small overshoot before settling
 *   slow in, slow out  eased keyframes, never linear
 *   staging       one reaction at a time per character; a crowd is staggered
 *   timing        reactions last 0.35 to 1.2 seconds, so they never slow play down
 *
 * Calm by design: nothing waits for an animation, taps are never blocked,
 * and with "Character animations" off in Settings, or the phone's
 * reduce-motion setting on, characters still change face but don't move.
 */
import { THEMES } from '../themes/index.js';
import { S } from '../store.js';

const reduceQ = matchMedia('(prefers-reduced-motion: reduce)');
/** True when characters may move (faces always change). */
export const moving = () => S.prefs.anim !== false && !reduceQ.matches;

/** Put the animation setting on <html> so the CSS idle loops follow it. */
export function syncAnimPref() {
  document.documentElement.dataset.anim = moving() ? 'on' : 'off';
}
reduceQ.addEventListener?.('change', syncAnimPref);

/**
 * A character as an animatable SVG.
 * @param {object} theme   the theme to draw with
 * @param {string} c       colour (#rrggbb)
 * @param {string} mood    resting mood: happy | laugh | wide | sad | angry
 * @param {string} [key]   something to find it by later (data-k), e.g. a player index
 */
export function ch(theme, c, mood, key = '') {
  const delay = (Math.random() * 6).toFixed(2);
  return theme.avatar(c, mood).replace('<svg class="av"',
    `<svg class="av ch" data-t="${theme.id}" data-c="${c}" data-m="${mood}" data-now="${mood}" data-k="${key}" style="--bd:-${delay}s"`);
}

/** Show a different face on a character, keeping the element (and any running movement). */
export function express(el, mood) {
  const t = THEMES[el.dataset.t];
  if (!t || el.dataset.now === mood) return;
  const html = t.avatar(el.dataset.c, mood);
  el.innerHTML = html.slice(html.indexOf('>') + 1, html.lastIndexOf('</svg>'));
  el.dataset.now = mood;
}

/** Change a character's resting mood (what it goes back to after a reaction). */
export function rest(el, mood) {
  if (!el) return;
  el.dataset.m = mood;
  if (!timers.has(el)) express(el, mood);
}

const timers = new WeakMap();
/** Ease every pose-to-pose step unless a keyframe says otherwise (jumps: ease-out going up, ease-in coming down). */
const POSE = 'ease-in-out';
const UP = 'cubic-bezier(.2,.7,.4,1)';
const DOWN = 'cubic-bezier(.6,0,.8,.4)';
const t = (s) => ({ transform: s });

/**
 * The reactions. Each has a face to pull, how long it lasts, and its
 * keyframes (percent offsets are explicit so the timing reads like an
 * animator's chart).
 */
const MOVES = {
  /** Picked: "me?" - a quick hop with anticipation and a landing squash. */
  hop: { mood: 'happy', ms: 560, frames: [t('none'), { ...t('scale(1.1,.88)'), offset: 0.16, easing: UP }, { ...t('translateY(-26%) scale(.94,1.08)'), offset: 0.44, easing: DOWN }, { ...t('scale(1.08,.92)'), offset: 0.72 }, { ...t('scale(.98,1.02)'), offset: 0.86 }, t('none')] },
  /** A card added: a small approving nod. */
  nod: { mood: 'happy', ms: 360, frames: [t('none'), { ...t('translateY(-7%) rotate(-4deg)'), offset: 0.4 }, { ...t('scale(1.04,.96)'), offset: 0.75 }, t('none')] },
  /** Big score or Flip 7 chance: giggling, bouncing on the spot with a wobble. */
  laugh: { mood: 'laugh', ms: 1150, frames: [t('none'), { ...t('translateY(-7%) rotate(-6deg)'), offset: 0.12 }, { ...t('translateY(0) rotate(4deg) scale(1.04,.96)'), offset: 0.26 }, { ...t('translateY(-7%) rotate(-5deg)'), offset: 0.4 }, { ...t('translateY(0) rotate(4deg) scale(1.04,.96)'), offset: 0.54 }, { ...t('translateY(-5%) rotate(-3deg)'), offset: 0.68 }, { ...t('translateY(0) rotate(2deg)'), offset: 0.82 }, t('none')] },
  /** Bust: puffs up, then a cross little shake. Settles into a sulk (its resting mood). */
  angry: { mood: 'angry', ms: 720, frames: [t('none'), { ...t('scale(1.1,.9)'), offset: 0.14 }, { ...t('translateX(-7%) rotate(-5deg) scale(1.06)'), offset: 0.28 }, { ...t('translateX(7%) rotate(5deg) scale(1.06)'), offset: 0.42 }, { ...t('translateX(-6%) rotate(-4deg) scale(1.04)'), offset: 0.56 }, { ...t('translateX(5%) rotate(3deg) scale(1.02)'), offset: 0.7 }, { ...t('translateX(-2%) rotate(-1deg)'), offset: 0.85 }, t('none')] },
  /** Disappointed: droops down and to one side, holds, then slowly picks itself up. */
  sulk: { mood: 'sad', ms: 1000, frames: [t('none'), { ...t('translateY(6%) rotate(-5deg) scale(1.05,.9)'), offset: 0.3, easing: 'ease-out' }, { ...t('translateY(6%) rotate(-5deg) scale(1.05,.9)'), offset: 0.7, easing: 'ease-in-out' }, t('none')] },
  /** Flip 7: a literal flip - crouch, leap, full turn, land. */
  flip: { mood: 'laugh', ms: 1000, frames: [t('none'), { ...t('scale(1.14,.84)'), offset: 0.15, easing: UP }, { ...t('translateY(-42%) rotate(180deg) scale(.94,1.06)'), offset: 0.5, easing: DOWN }, { ...t('translateY(0) rotate(360deg) scale(1.12,.88)'), offset: 0.8 }, { ...t('rotate(360deg) scale(.98,1.02)'), offset: 0.9 }, t('rotate(360deg)')] },
  /** Winner: a happy dance, side to side with a bounce on each beat. */
  dance: { mood: 'laugh', ms: 760, iterations: 4, frames: [{ ...t('none'), easing: UP }, { ...t('translateY(-10%) rotate(-9deg)'), offset: 0.25, easing: DOWN }, { ...t('scale(1.05,.95)'), offset: 0.5, easing: UP }, { ...t('translateY(-10%) rotate(9deg)'), offset: 0.75, easing: DOWN }, t('none')] },
  /** New player: pops in with a bit of a bounce. */
  popIn: { mood: 'happy', ms: 560, frames: [{ transform: 'scale(.2) rotate(-25deg)', opacity: 0 }, { transform: 'scale(1.16,.9) rotate(6deg)', opacity: 1, offset: 0.55 }, { ...t('scale(.95,1.05) rotate(-2deg)'), offset: 0.8 }, t('none')] },
  /** Player removed: a quick shrink away. */
  popOut: { mood: 'sad', ms: 200, fill: 'forwards', frames: [t('none'), { transform: 'scale(.2) rotate(20deg)', opacity: 0 }] },
  /** Running along the score track: little steps while it travels. */
  run: { mood: 'happy', ms: 300, iterations: 3, frames: [{ ...t('none'), easing: UP }, { ...t('translateY(-22%) rotate(-6deg)'), offset: 0.5, easing: DOWN }, t('none')] },
};

/**
 * Play a reaction on a character element.
 * @param {Element|null} el
 * @param {keyof MOVES} kind
 * @param {{delay?: number, mood?: string}} [opts]  delay in ms; mood overrides the face
 */
export function play(el, kind, { delay = 0, mood } = {}) {
  const m = MOVES[kind];
  if (!el || !m || !el.isConnected) return;
  const face = mood || m.mood;
  const total = m.ms * (m.iterations || 1);
  const start = () => {
    clearTimeout(timers.get(el));
    express(el, face);
    timers.set(el, setTimeout(() => { timers.delete(el); if (m.fill !== 'forwards') express(el, el.dataset.m); }, total));
  };
  if (!moving()) { setTimeout(start, delay); return; }
  el.getAnimations?.().forEach((a) => a.id === 'react' && a.cancel());
  const frames = m.frames.map((f) => ({ easing: POSE, ...f }));
  const a = el.animate(frames, { duration: m.ms, delay, iterations: m.iterations || 1, fill: m.fill || 'none' });
  a.id = 'react';
  setTimeout(start, delay);
}

/** Find the character marked with a key, inside a container. */
export const charOf = (root, key) => root?.querySelector(`svg.ch[data-k="${key}"]`);

/**
 * Smoothly move elements from where they were to where they are now
 * (the FLIP technique), for lists that are redrawn, like the leaderboard.
 * Call snap() before redrawing and glide() after.
 */
export function snap(els) {
  const at = new Map();
  for (const el of els) at.set(el.dataset.k, el.getBoundingClientRect().top);
  return at;
}
export function glide(at, els) {
  if (!moving() || !at.size) return;
  for (const el of els) {
    const before = at.get(el.dataset.k);
    if (before == null) continue;
    const dy = before - el.getBoundingClientRect().top;
    if (Math.abs(dy) > 2) el.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.2,.8,.2,1)' });
  }
}

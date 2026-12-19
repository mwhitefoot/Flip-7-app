/**
 * sound.js - All sound is synthesised with the Web Audio API (no audio files).
 *
 * Contents
 *   1. Engine        the shared AudioContext, phone unlock and recovery, status
 *   2. Primitives    tone, noise, brass, bell, laser, meow, warble, chirp,
 *                    woodblock, thump, bubble, jingle, engine, squeak, roar
 *   3. Instruments   arp, marimba, kalimba, flute, harp, horn, dingdong
 *   4. Testing       renderOffline() for tools/check_sounds.py
 *
 * Why sound can fail on phones, and what this file does about it
 *   - Browsers only start audio from a real tap. iPhone Safari counts touchend
 *     and click as taps but not touchstart or pointerdown, so unlockAudio() is
 *     wired to those events (see app.js) and plays one silent sample.
 *   - Phones suspend or "interrupt" audio after a call, a notification or
 *     switching apps. Every sound resumes the context first; on returning to
 *     the app we resume again; and a context that stays stuck for more than a
 *     second is thrown away and rebuilt on the next tap.
 *   - The iPhone ring/silent switch mutes web audio. On Safari 16.4+ we set
 *     navigator.audioSession to "playback", so sounds play anyway. On older
 *     iOS, a silent looping <audio> element started on the first tap does the
 *     same job. The app's own speaker button still mutes everything.
 */

/* ======================================================================= */
/* 1. Engine                                                                */
/* ======================================================================= */

let ctx = null;
let master = null;
let muted = false;
let noiseBuf = null;
let stuckSince = 0;      // when the context was first seen not running
let silentEl = null;     // the older-iOS silent-switch workaround

try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* not supported */ }

/** Master gain into a hard limiter: normal sounds pass untouched, only peaks are caught. */
function wire(c) {
  const m = c.createGain();
  m.gain.value = 1.4; // phone speakers are small: run hot and let the limiter catch peaks
  const limiter = c.createDynamicsCompressor();
  limiter.knee.value = 0;
  limiter.threshold.value = -3;
  limiter.ratio.value = 20;
  limiter.attack.value = 0.002;
  limiter.release.value = 0.15;
  m.connect(limiter).connect(c.destination);
  return m;
}

function create() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC({ latencyHint: 'interactive' });
  master = wire(ctx);
  noiseBuf = null;
  stuckSince = 0;
  return ctx;
}

/** A usable AudioContext, or null when muted or unsupported. Resumes or rebuilds as needed. */
function audio() {
  if (muted) return null;
  try {
    if (!ctx || ctx.state === 'closed') create();
    if (!ctx) return null;
    if (ctx.startRendering) return ctx; // offline test context
    if (ctx.state !== 'running') {
      const now = performance.now();
      if (!stuckSince) stuckSince = now;
      else if (now - stuckSince > 1000) { // stuck: rebuild (we're inside a tap, so the new one may start)
        ctx.close().catch(() => {});
        create();
      }
      ctx.resume().then(() => { stuckSince = 0; }).catch(() => {});
    } else stuckSince = 0;
    return ctx;
  } catch {
    return null;
  }
}

/** Turn every sound on or off. */
export function setMuted(m) { muted = !!m; }

/**
 * Call from real taps (touchend / click / keydown): starts the context,
 * plays one silent sample, and on older iPhones starts the silent <audio>
 * loop that lets sound through the silent switch.
 */
export function unlockAudio() {
  const a = audio();
  if (a && !a.startRendering) {
    const s = a.createBufferSource();
    s.buffer = a.createBuffer(1, 1, a.sampleRate);
    s.connect(a.destination);
    s.start(0);
  }
  if (!navigator.audioSession && /iP(hone|ad|od)/.test(navigator.userAgent) && !silentEl) {
    try {
      silentEl = document.createElement('audio');
      silentEl.setAttribute('x-webkit-airplay', 'deny');
      silentEl.loop = true;
      silentEl.src = URL.createObjectURL(silentWav());
      silentEl.play().catch(() => {});
    } catch { /* best effort */ }
  }
}

/** One second of silence as a WAV file (for the older-iOS workaround). */
function silentWav() {
  const rate = 8000, n = rate, b = new DataView(new ArrayBuffer(44 + n));
  const w = (o, s) => [...s].forEach((ch, i) => b.setUint8(o + i, ch.charCodeAt(0)));
  w(0, 'RIFF'); b.setUint32(4, 36 + n, true); w(8, 'WAVE'); w(12, 'fmt ');
  b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true);
  b.setUint32(24, rate, true); b.setUint32(28, rate, true); b.setUint16(32, 1, true); b.setUint16(34, 8, true);
  w(36, 'data'); b.setUint32(40, n, true);
  for (let i = 0; i < n; i++) b.setUint8(44 + i, 128);
  return new Blob([b], { type: 'audio/wav' });
}

// Coming back to the app: wake the audio up again.
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && ctx && ctx.state !== 'running' && !ctx.startRendering) ctx.resume().catch(() => {});
  });
}

/** For the settings screen: 'muted' | 'unsupported' | 'ready' | 'waiting' (needs a tap). */
export function audioStatus() {
  if (muted) return 'muted';
  if (!(window.AudioContext || window.webkitAudioContext)) return 'unsupported';
  return ctx && ctx.state === 'running' ? 'ready' : 'waiting';
}

/** Gain envelope: quick linear attack, hold for the first third, exponential fade. */
function env(a, t, peak, dur, attack = 0.008) {
  const g = a.createGain();
  const hold = Math.max(attack, dur * 0.35);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(peak, t + attack);
  g.gain.setValueAtTime(peak, t + hold);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  return g;
}

/* ======================================================================= */
/* 2. Primitives                                                            */
/* ======================================================================= */

/** A pitch-sliding note. */
export function tone(f1, f2, dur, type = 'sine', vol = 0.18, at = 0) {
  const a = audio();
  if (!a) return;
  const t = a.currentTime + at;
  const o = a.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(f1, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dur);
  o.connect(env(a, t, vol, dur)).connect(master);
  o.start(t);
  o.stop(t + dur + 0.02);
}

/** Filtered noise: whooshes, crackles, cheers. The filter sweeps f1 -> f2. */
export function noise(dur, f1 = 800, f2 = 800, vol = 0.15, at = 0, q = 1) {
  const a = audio();
  if (!a) return;
  if (!noiseBuf || noiseBuf.sampleRate !== a.sampleRate) {
    noiseBuf = a.createBuffer(1, a.sampleRate * 2, a.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const t = a.currentTime + at;
  const s = a.createBufferSource();
  const bp = a.createBiquadFilter();
  s.buffer = noiseBuf;
  s.loop = true;
  bp.type = 'bandpass';
  bp.Q.value = q;
  bp.frequency.setValueAtTime(f1, t);
  bp.frequency.exponentialRampToValueAtTime(f2, t + dur);
  s.connect(bp).connect(env(a, t, vol, dur, Math.min(0.2, dur / 3))).connect(master);
  s.start(t);
  s.stop(t + dur + 0.05);
}

/** Oscillator through a low-pass filter, with optional vibrato/growl and a detuned twin. */
function voice({ type = 'sawtooth', f, fTo = f, dur, at = 0, vol, lp = 2000, lpTo = lp, lfoRate = 0, lfoDepth = 0, attack = 0.01, twin = false }) {
  const a = audio();
  if (!a) return;
  const t = a.currentTime + at;
  const filt = a.createBiquadFilter();
  filt.type = 'lowpass';
  filt.frequency.setValueAtTime(lp, t);
  filt.frequency.exponentialRampToValueAtTime(lpTo, t + dur);
  filt.connect(env(a, t, vol, dur, attack)).connect(master);
  const oscs = (twin ? [1, 1.004] : [1]).map((m) => {
    const o = a.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(f * m, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, fTo * m), t + dur);
    o.connect(filt);
    return o;
  });
  if (lfoRate) {
    const lfo = a.createOscillator();
    const lg = a.createGain();
    lfo.frequency.value = lfoRate;
    lg.gain.value = f * lfoDepth;
    lfo.connect(lg);
    oscs.forEach((o) => lg.connect(o.frequency));
    lfo.start(t);
    lfo.stop(t + dur + 0.05);
  }
  oscs.forEach((o) => { o.start(t); o.stop(t + dur + 0.05); });
}

/** Trumpet-like note: two detuned saws through a filter that opens on the attack. */
export const brass = (f, dur = 0.3, at = 0, vol = 0.2) => voice({ f, dur, at, vol, lp: f * 6, lpTo: f * 3, attack: 0.03, twin: true });
/** Struck bell: inharmonic partials with a long decay. */
export function bell(f, at = 0, vol = 0.12, dur = 1.6) {
  [[1, 1], [2.76, 0.5], [5.4, 0.25], [8.93, 0.12]].forEach(([m, v]) => tone(f * m, f * m, dur / m ** 0.3, 'sine', vol * v, at));
}
/** Fast falling zap. */
export const laser = (at = 0, from = 1800, to = 180, vol = 0.1) => tone(from, to, 0.18, 'square', vol, at);
/** Wobbly sine (UFO, theremin, ghost). */
export const warble = (f, dur = 0.6, at = 0, vol = 0.12, rate = 7, depth = 0.08) => voice({ type: 'sine', f, dur, at, vol, lp: 18000, lfoRate: rate, lfoDepth: depth, attack: 0.04 });
/** Robot "speech": random square-wave steps. */
export function chirp(at = 0, n = 4, vol = 0.07) {
  for (let i = 0; i < n; i++) { const f = 300 + Math.random() * 900; tone(f, f * (0.8 + Math.random() * 0.5), 0.07, 'square', vol, at + i * 0.075); }
}
/** Short bright knock: woodblock, egg tap, bamboo, indicator click. */
export function woodblock(f = 900, at = 0, vol = 0.22) { tone(f, f * 0.8, 0.07, 'sine', vol, at); noise(0.025, 3000, 2500, vol * 0.4, at, 2); }
/** Low thump: a stomp or drum. */
export function thump(at = 0, f = 120, vol = 0.35) { tone(f, 38, 0.28, 'sine', vol, at); noise(0.08, 300, 120, vol * 0.3, at, 1); }
/** Rising bubble pop. */
export const bubble = (at = 0, f = 300 + Math.random() * 300, vol = 0.14) => tone(f, f * 3.2, 0.09, 'sine', vol, at);
/** Sleigh-bell jingle. */
export function jingle(at = 0, n = 4, vol = 0.12) {
  for (let i = 0; i < n; i++) { noise(0.05, 7000, 6500, vol, at + i * 0.06, 8); tone(2600 + Math.random() * 600, 2500, 0.06, 'triangle', vol * 0.3, at + i * 0.06); }
}
/** Engine rev. */
export const engine = (at = 0, from = 60, to = 180, dur = 0.9, vol = 0.14) => voice({ f: from, fTo: to, dur, at, vol, lp: 400, lpTo: 1600, attack: 0.05 });
/** Cute squeak. */
export function squeak(at = 0, f = 1400, vol = 0.1) { tone(f, f * 1.6, 0.06, 'sine', vol, at); tone(f * 1.6, f * 1.1, 0.08, 'sine', vol, at + 0.06); }
/** Roar: a growling low voice plus breath. */
export function roar(at = 0, f = 160, dur = 1, vol = 0.22) {
  voice({ f, fTo: f * 0.55, dur, at, vol, lp: 900, lpTo: 300, lfoRate: 28, lfoDepth: 0.15, attack: 0.08 });
  noise(dur * 0.8, 700, 250, vol * 0.5, at, 0.8);
}
/** Synthesised meow: a sawtooth voice through a sweeping "eee-ow" filter. */
export function meow(at = 0, pitch = 600 + Math.random() * 350, sad = false) {
  const a = audio();
  if (!a) return;
  const t = a.currentTime + at;
  const d = sad ? 0.9 : 0.42 + Math.random() * 0.3;
  const o = a.createOscillator();
  const vowel = a.createBiquadFilter();
  const soften = a.createBiquadFilter();
  const lfo = a.createOscillator();
  const lfoGain = a.createGain();
  o.type = 'sawtooth';
  vowel.type = 'bandpass';
  vowel.Q.value = 3.5;
  soften.type = 'lowpass';
  soften.frequency.value = 3200;
  o.frequency.setValueAtTime(pitch * 0.75, t);
  o.frequency.linearRampToValueAtTime(sad ? pitch * 0.9 : pitch * 1.3, t + d * 0.3);
  o.frequency.linearRampToValueAtTime(pitch * (sad ? 0.45 : 0.7), t + d);
  vowel.frequency.setValueAtTime(650, t);
  vowel.frequency.linearRampToValueAtTime(2300, t + d * 0.3);
  vowel.frequency.linearRampToValueAtTime(800, t + d);
  lfo.frequency.value = 6 + Math.random() * 3;
  lfoGain.gain.value = pitch * 0.03;
  lfo.connect(lfoGain).connect(o.frequency);
  o.connect(vowel).connect(soften).connect(env(a, t, 0.5, d, 0.05)).connect(master);
  o.start(t); lfo.start(t);
  o.stop(t + d + 0.05); lfo.stop(t + d + 0.05);
}

/* ======================================================================= */
/* 3. Instruments (shared by several themes)                                */
/* ======================================================================= */

/** A run of notes, `step` seconds apart. */
export function arp(notes, { type = 'triangle', step = 0.08, dur = 0.3, vol = 0.14, at = 0 } = {}) {
  notes.forEach((f, i) => tone(f, f, dur, type, vol, at + i * step));
}
/** Marimba: a triangle note with a little click. */
export function marimba(notes, at = 0, step = 0.14) {
  notes.forEach((f, i) => { tone(f, f, 0.22, 'triangle', 0.13, at + i * step); tone(f * 4, f * 4, 0.04, 'sine', 0.03, at + i * step); });
}
/** Kalimba: a softer, longer pluck with an octave shimmer. */
export function kalimba(notes, at = 0, step = 0.16) {
  notes.forEach((f, i) => { tone(f, f * 0.995, 0.5, 'triangle', 0.12, at + i * step); tone(f * 2, f * 2, 0.15, 'sine', 0.03, at + i * step); });
}
/** Flute: breathy vibrato notes. */
export const flute = (notes, at = 0, step = 0.16) => notes.forEach((f, i) => warble(f, step * 1.3, at + i * step, 0.1, 6, 0.012));
/** Harp glissando up (or down) a major scale; `high` starts an octave up. */
export function harp(at = 0, up = true, vol = 0.08, high = false) {
  const scale = high ? [1047, 1175, 1319, 1568, 1760, 2093, 2349, 2637] : [523, 587, 659, 784, 880, 1047, 1175, 1319];
  arp(up ? scale : [...scale].reverse(), { type: 'triangle', step: high ? 0.04 : 0.045, dur: 0.5, vol, at });
}
/** Two-note car horn. */
export function horn(at = 0, vol = 0.1) { tone(440, 440, 0.16, 'square', vol, at); tone(554, 554, 0.16, 'square', vol, at); }
/** Two-tone cabin chime. */
export function dingdong(at = 0, vol = 0.1) { tone(1047, 1047, 0.7, 'sine', vol, at); tone(784, 784, 0.9, 'sine', vol, at + 0.35); }

/** A short vibration on phones that support it (Android). */
export function buzz(ms) {
  try { navigator.vibrate?.(ms); } catch { /* not supported */ }
}

/* ======================================================================= */
/* 4. Testing                                                               */
/* ======================================================================= */

/**
 * Render fn() into an OfflineAudioContext and measure it.
 * @returns {Promise<{peak:number, rms:number, audibleMs:number}>}
 */
export async function renderOffline(fn, seconds = 6) {
  const saved = { ctx, master, muted, noiseBuf };
  const off = new OfflineAudioContext(1, Math.ceil(44100 * seconds), 44100);
  ctx = off; master = wire(off); muted = false; noiseBuf = null;
  try { fn(); } catch (e) { ({ ctx, master, muted, noiseBuf } = saved); throw e; }
  const buf = await off.startRendering();
  ({ ctx, master, muted, noiseBuf } = saved);
  const d = buf.getChannelData(0);
  let peak = 0, sum = 0, loud = 0;
  for (let i = 0; i < d.length; i++) { const v = Math.abs(d[i]); if (v > peak) peak = v; sum += v * v; if (v > 0.01) loud++; }
  return { peak, rms: Math.sqrt(sum / d.length), audibleMs: Math.round((loud / 44100) * 1000) };
}

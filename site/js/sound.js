/**
 * sound.js - Synthesised sound building blocks (Web Audio API, no audio files).
 *
 * Each theme (themes.js) builds its own effects from these primitives:
 *   tone   pitch-sliding note          meow   synthesised cat meow
 *   brass  trumpet-like note           bell   struck bell with overtones
 *   laser  fast falling zap            noise  filtered noise burst (whoosh, crackle, cheer)
 *   arp    a run of notes
 *
 * Browsers only allow audio after a tap, so the AudioContext is created on
 * the first sound, which always happens inside a tap handler. On iPhone the
 * ring/silent switch also mutes Web Audio.
 */

let ctx = null;
let master = null;
let muted = false;
let noiseBuf = null;

/** Turn every sound on or off. */
export function setMuted(m) { muted = !!m; }

/** A running AudioContext, or null if muted or unsupported. */
function audio() {
  if (muted) return null;
  try {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain();
      master.gain.value = 0.7;
      const limiter = ctx.createDynamicsCompressor(); // keeps big parties from clipping
      master.connect(limiter).connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

/** Gain envelope: fast attack, hold, exponential release. */
function env(a, t, peak, dur, attack = 0.01) {
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  return g;
}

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

/** A run of notes (Hz), `step` seconds apart. */
export function arp(notes, { type = 'triangle', step = 0.08, dur = 0.3, vol = 0.14, at = 0 } = {}) {
  notes.forEach((f, i) => tone(f, f, dur, type, vol, at + i * step));
}

/**
 * Trumpet-like note: sawtooth through a low-pass filter that opens on the attack.
 * @param {number} f   pitch in Hz
 * @param {number} dur seconds
 */
export function brass(f, dur = 0.3, at = 0, vol = 0.2) {
  const a = audio();
  if (!a) return;
  const t = a.currentTime + at;
  const o = a.createOscillator();
  const o2 = a.createOscillator();
  const lp = a.createBiquadFilter();
  o.type = o2.type = 'sawtooth';
  o.frequency.value = f;
  o2.frequency.value = f * 1.004; // slight detune for body
  lp.type = 'lowpass';
  lp.Q.value = 2;
  lp.frequency.setValueAtTime(f * 1.2, t);
  lp.frequency.exponentialRampToValueAtTime(f * 6, t + 0.06);
  lp.frequency.exponentialRampToValueAtTime(f * 3, t + dur);
  const g = env(a, t, vol, dur, 0.03);
  o.connect(lp);
  o2.connect(lp);
  lp.connect(g).connect(master);
  o.start(t); o2.start(t);
  o.stop(t + dur + 0.05); o2.stop(t + dur + 0.05);
}

/** Struck bell: inharmonic sine partials with long decay. */
export function bell(f, at = 0, vol = 0.12, dur = 1.6) {
  [[1, 1], [2.76, 0.5], [5.4, 0.25], [8.93, 0.12]].forEach(([m, v]) => tone(f * m, f * m, dur / m ** 0.3, 'sine', vol * v, at));
}

/** Fast falling zap. */
export function laser(at = 0, from = 1800, to = 180, vol = 0.1) {
  tone(from, to, 0.18, 'square', vol, at);
}

/** Filtered noise: whooshes, crackles, crowd cheers. Frequencies sweep f1 -> f2. */
export function noise(dur, f1 = 800, f2 = 800, vol = 0.15, at = 0, q = 1) {
  const a = audio();
  if (!a) return;
  if (!noiseBuf) {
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

/**
 * A synthesised meow: sawtooth voice through a sweeping band-pass filter
 * (the "eee-ow" vowel) with a little vibrato.
 * @param {number} at    seconds from now
 * @param {number} pitch base pitch in Hz
 * @param {boolean} sad  longer, falling meow
 */
export function meow(at = 0, pitch = 600 + Math.random() * 350, sad = false) {
  const a = audio();
  if (!a) return;
  const t = a.currentTime + at;
  const d = sad ? 0.9 : 0.42 + Math.random() * 0.3;
  const o = a.createOscillator();
  const vowel = a.createBiquadFilter();
  const soften = a.createBiquadFilter();
  const g = a.createGain();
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
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.5, t + 0.05);
  g.gain.setValueAtTime(0.42, t + d * 0.55);
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(vowel).connect(soften).connect(g).connect(master);
  o.start(t); lfo.start(t);
  o.stop(t + d + 0.05); lfo.stop(t + d + 0.05);
}

/** Wobbly sine (UFO / theremin). */
export function warble(f, dur = 0.6, at = 0, vol = 0.12, rate = 7, depth = 0.08) {
  const a = audio();
  if (!a) return;
  const t = a.currentTime + at;
  const o = a.createOscillator();
  const lfo = a.createOscillator();
  const lg = a.createGain();
  o.type = 'sine';
  o.frequency.value = f;
  lfo.frequency.value = rate;
  lg.gain.value = f * depth;
  lfo.connect(lg).connect(o.frequency);
  o.connect(env(a, t, vol, dur, 0.04)).connect(master);
  o.start(t); lfo.start(t);
  o.stop(t + dur + 0.05); lfo.stop(t + dur + 0.05);
}

/** Robot "speech": a few random square-wave steps. */
export function chirp(at = 0, n = 4, vol = 0.07) {
  for (let i = 0; i < n; i++) {
    const f = 300 + Math.random() * 900;
    tone(f, f * (0.8 + Math.random() * 0.5), 0.07, 'square', vol, at + i * 0.075);
  }
}

/** A short vibration on phones that support it (Android). */
export function buzz(ms) {
  try { navigator.vibrate?.(ms); } catch { /* not supported */ }
}

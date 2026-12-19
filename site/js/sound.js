/**
 * sound.js - All sound is synthesised with the Web Audio API (no audio files).
 *
 * Browsers only allow audio after a tap, so the AudioContext is created
 * lazily on the first sound, which always happens inside a tap handler.
 * On iPhone the ring/silent switch also mutes Web Audio.
 */

let ctx = null;
let master = null;
let muted = false;

/** Turn every sound on or off. */
export function setMuted(m) { muted = !!m; }

/** Returns a running AudioContext, or null if muted or unsupported. */
function audio() {
  if (muted) return null;
  try {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain();
      master.gain.value = 0.7;
      master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

/** A simple pitch-sliding tone. */
function tone(f1, f2, dur, type = 'sine', vol = 0.18, at = 0) {
  const a = audio();
  if (!a) return;
  const t = a.currentTime + at;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f1, t);
  o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + dur + 0.02);
}

/**
 * A synthesised meow: a sawtooth voice through a sweeping band-pass filter
 * (the "eee-ow" vowel shape) with a little vibrato.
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
  o.start(t);
  lfo.start(t);
  o.stop(t + d + 0.05);
  lfo.stop(t + d + 0.05);
}

/** Named sound effects used by the app. */
export const sfx = {
  tap: () => tone(620, 980, 0.07, 'sine', 0.12),
  untap: () => tone(700, 420, 0.07, 'sine', 0.08),
  chime: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, f, 0.35, 'triangle', 0.14, i * 0.08)),
  bust: () => { tone(400, 140, 0.5, 'triangle', 0.18); meow(0.15, 420, true); },
  flip7: () => { [784, 988, 1175, 1568].forEach((f, i) => tone(f, f, 0.3, 'triangle', 0.15, i * 0.07)); meow(0.35, 820); },
  /** Fanfare plus a chorus of 16 overlapping meows. */
  win: () => {
    [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, f, 0.5, 'triangle', 0.16, i * 0.1));
    for (let i = 0; i < 16; i++) meow(0.3 + i * 0.22 + Math.random() * 0.15, 500 + Math.random() * 600);
  },
};

/** A short vibration on phones that support it (Android). */
export function buzz(ms) {
  try { navigator.vibrate?.(ms); } catch { /* not supported */ }
}

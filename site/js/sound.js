/**
 * sound.js - Synthesised sound building blocks (Web Audio API, no audio files).
 *
 * Each theme (themes.js) builds its own effects from these primitives:
 *   tone   pitch-sliding note          meow   synthesised cat meow
 *   brass  trumpet-like note           bell   struck bell with overtones
 *   laser  fast falling zap            noise  filtered noise burst (whoosh, crackle, cheer)
 *   arp    a run of notes
 *
 *   woodblock, thump, bubble, jingle, engine, squeak, roar   (more character sounds)
 *
 * Making sound work on phones:
 *   - Browsers only allow audio after a tap. unlockAudio() is called on the
 *     first touch anywhere and plays a silent buffer, which unlocks iPhone audio.
 *   - The context is resumed before every sound, because phones suspend or
 *     "interrupt" it when the app goes to the background or a call comes in.
 *   - On iPhone (Safari 16.4+), the audio session is set to "playback" so the
 *     sounds play even with the ring/silent switch on. The app's own sound
 *     button still mutes everything.
 *
 * Testing: renderOffline(fn) plays a sound into an OfflineAudioContext and
 * returns its peak and loudness, so tests can prove each sound is audible
 * and doesn't clip.
 */

let ctx = null;
let master = null;
let muted = false;
let noiseBuf = null;

/** Turn every sound on or off. */
export function setMuted(m) { muted = !!m; }

/** Master gain and a limiter so big parties never clip. */
function wire(c) {
  const m = c.createGain();
  m.gain.value = 1.4; // phone speakers are small: run hot and let the limiter catch peaks
  // A hard limiter: leaves normal sounds alone, only catches peaks near full scale.
  const limiter = c.createDynamicsCompressor();
  limiter.knee.value = 0;
  limiter.threshold.value = -3;
  limiter.ratio.value = 20;
  limiter.attack.value = 0.002;
  limiter.release.value = 0.15;
  m.connect(limiter).connect(c.destination);
  return m;
}

/** A running AudioContext, or null if muted or unsupported. */
function audio() {
  if (muted) return null;
  try {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = wire(ctx);
    }
    if (ctx.state !== 'running' && !ctx.startRendering) ctx.resume().catch(() => {}); // 'suspended' or iOS 'interrupted' (never on an offline test context)
    return ctx;
  } catch {
    return null;
  }
}

/**
 * Call from the first tap: creates the context, plays one silent sample
 * (the iPhone unlock), and asks iOS to treat this as media playback.
 */
export function unlockAudio() {
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* not supported */ }
  const a = audio();
  if (!a) return;
  const b = a.createBuffer(1, 1, a.sampleRate);
  const s = a.createBufferSource();
  s.buffer = b;
  s.connect(a.destination);
  s.start(0);
}

/**
 * Test helper: render fn() into an OfflineAudioContext.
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

/**
 * Gain envelope: quick linear attack, hold at full level for the first third,
 * then an exponential fade. The hold matters: without it short blips (taps)
 * peak for an instant and are barely audible on a phone speaker.
 */
function env(a, t, peak, dur, attack = 0.008) {
  const g = a.createGain();
  const hold = Math.max(attack, dur * 0.35);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(peak, t + attack);
  g.gain.setValueAtTime(peak, t + hold);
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

/** Woodblock / egg tap / bamboo knock: a short, bright knock. */
export function woodblock(f = 900, at = 0, vol = 0.22) {
  tone(f, f * 0.8, 0.07, 'sine', vol, at);
  noise(0.025, 3000, 2500, vol * 0.4, at, 2);
}

/** Low thump: a stomp or drum. */
export function thump(at = 0, f = 120, vol = 0.35) {
  tone(f, 38, 0.28, 'sine', vol, at);
  noise(0.08, 300, 120, vol * 0.3, at, 1);
}

/** A rising bubble pop. */
export function bubble(at = 0, f = 300 + Math.random() * 300, vol = 0.14) {
  tone(f, f * 3.2, 0.09, 'sine', vol, at);
}

/** Sleigh-bell jingle: bursts of bright filtered noise plus a tiny bell. */
export function jingle(at = 0, n = 4, vol = 0.12) {
  for (let i = 0; i < n; i++) {
    noise(0.05, 7000, 6500, vol, at + i * 0.06, 8);
    tone(2600 + Math.random() * 600, 2500, 0.06, 'triangle', vol * 0.3, at + i * 0.06);
  }
}

/** Engine rev: buzzy sawtooth sliding through a low-pass filter. */
export function engine(at = 0, from = 60, to = 180, dur = 0.9, vol = 0.14) {
  const a = audio();
  if (!a) return;
  const t = a.currentTime + at;
  const o = a.createOscillator();
  const lp = a.createBiquadFilter();
  o.type = 'sawtooth';
  o.frequency.setValueAtTime(from, t);
  o.frequency.exponentialRampToValueAtTime(to, t + dur * 0.7);
  o.frequency.exponentialRampToValueAtTime(to * 0.8, t + dur);
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(400, t);
  lp.frequency.exponentialRampToValueAtTime(1600, t + dur * 0.7);
  o.connect(lp).connect(env(a, t, vol, dur, 0.05)).connect(master);
  o.start(t);
  o.stop(t + dur + 0.05);
}

/** Cute squeak: a quick up-down chirp. */
export function squeak(at = 0, f = 1400, vol = 0.1) {
  tone(f, f * 1.6, 0.06, 'sine', vol, at);
  tone(f * 1.6, f * 1.1, 0.08, 'sine', vol, at + 0.06);
}

/** Roar: growling sawtooth sliding down, through a low-pass, plus breath. */
export function roar(at = 0, f = 160, dur = 1, vol = 0.22) {
  const a = audio();
  if (!a) return;
  const t = a.currentTime + at;
  const o = a.createOscillator();
  const lp = a.createBiquadFilter();
  const lfo = a.createOscillator();
  const lg = a.createGain();
  o.type = 'sawtooth';
  o.frequency.setValueAtTime(f, t);
  o.frequency.exponentialRampToValueAtTime(f * 0.55, t + dur);
  lfo.frequency.value = 28; // growl
  lg.gain.value = f * 0.15;
  lfo.connect(lg).connect(o.frequency);
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(900, t);
  lp.frequency.exponentialRampToValueAtTime(300, t + dur);
  o.connect(lp).connect(env(a, t, vol, dur, 0.08)).connect(master);
  o.start(t); lfo.start(t);
  o.stop(t + dur + 0.05); lfo.stop(t + dur + 0.05);
  noise(dur * 0.8, 700, 250, vol * 0.5, at, 0.8);
}

/** A short vibration on phones that support it (Android). */
export function buzz(ms) {
  try { navigator.vibrate?.(ms); } catch { /* not supported */ }
}

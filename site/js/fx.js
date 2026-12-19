/**
 * fx.js - Celebration effects: a full-screen canvas of hearts, stars and
 * confetti, plus tumbling cats on the winner screen.
 *
 * All motion is skipped when the phone asks for reduced motion.
 */
import { cat } from './art.js';
import { COLORS } from './rules.js';

const PALETTE = ['#ffc93c', '#ff5d8f', '#ff7a3d', '#4da6ff', '#9b6cf0', '#4fd17a', '#fff'];
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

let canvas, g, bits = [], raf = 0;

/** Attach to the <canvas id="fx"> element. Call once at start-up. */
export function initFx(el) {
  canvas = el;
  g = canvas.getContext('2d');
}

function resize() {
  const r = devicePixelRatio || 1;
  canvas.width = innerWidth * r;
  canvas.height = innerHeight * r;
  g.setTransform(r, 0, 0, r, 0, 0);
}

function add(p) {
  bits.push({
    r: 0, vr: (Math.random() - 0.5) * 0.25, life: 220, s: 8 + Math.random() * 10,
    c: PALETTE[Math.floor(Math.random() * PALETTE.length)],
    k: ['heart', 'star', 'rect'][Math.floor(Math.random() * 3)], ...p,
  });
}

/** Burst of shapes from the middle of the screen. */
export function burst(n) {
  if (reduced() || !g) return;
  resize();
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, v = 4 + Math.random() * 9;
    add({ x: innerWidth / 2, y: innerHeight * 0.42, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 5 });
  }
  run();
}

/** Hearts and stars drifting down from the top. */
export function rain(n) {
  if (reduced() || !g) return;
  resize();
  for (let i = 0; i < n; i++) {
    add({ x: Math.random() * innerWidth, y: -20 - Math.random() * innerHeight * 1.2, vx: (Math.random() - 0.5) * 1.5,
      vy: 1 + Math.random() * 2, life: 600, k: Math.random() < 0.5 ? 'heart' : 'star', s: 12 + Math.random() * 14 });
  }
  run();
}

function heart(s) {
  g.beginPath();
  g.moveTo(0, s * 0.35);
  g.bezierCurveTo(-s * 1.1, -s * 0.35, -s * 0.45, -s * 1.05, 0, -s * 0.4);
  g.bezierCurveTo(s * 0.45, -s * 1.05, s * 1.1, -s * 0.35, 0, s * 0.35);
  g.fill();
}

function star(s) {
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? s * 0.42 : s, a = (i * Math.PI) / 5 - Math.PI / 2;
    g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  g.closePath();
  g.fill();
}

function run() { if (!raf) raf = requestAnimationFrame(tick); }

function tick() {
  g.clearRect(0, 0, innerWidth, innerHeight);
  bits = bits.filter((b) => b.life-- > 0 && b.y < innerHeight + 40);
  for (const b of bits) {
    b.vy += b.life > 500 ? 0.02 : 0.18;
    b.vx *= 0.99;
    b.vy = Math.min(b.vy, b.k === 'rect' ? 7 : 4);
    b.x += b.vx + Math.sin((b.life + b.s) * 0.05) * 0.6;
    b.y += b.vy;
    b.r += b.vr;
    g.save();
    g.translate(b.x, b.y);
    g.rotate(b.r);
    g.globalAlpha = Math.min(1, b.life / 40);
    g.fillStyle = b.c;
    if (b.k === 'heart') { if (b.c === '#fff' || b.c === '#4fd17a') g.fillStyle = '#ff5d8f'; heart(b.s); }
    else if (b.k === 'star') star(b.s * 0.8);
    else g.fillRect(-b.s / 2, -b.s / 4, b.s, b.s / 2);
    g.restore();
  }
  raf = bits.length ? requestAnimationFrame(tick) : 0;
}

/** Send n cats tumbling across `box` (they remove themselves). */
export function flyCats(box, n) {
  if (reduced()) return;
  for (let i = 0; i < n; i++) {
    const el = document.createElement('div');
    el.className = 'fly' + (Math.random() < 0.4 ? ' l' : '');
    el.style.cssText = `top:${5 + Math.random() * 80}%;--s:${46 + Math.random() * 50}px;--d:${2.6 + Math.random() * 1.8}s;--dl:${Math.random() * 1.2}s`;
    el.innerHTML = cat(COLORS[Math.floor(Math.random() * COLORS.length)], Math.random() < 0.5 ? 'happy' : 'wide');
    box.append(el);
    setTimeout(() => el.remove(), 6500);
  }
}

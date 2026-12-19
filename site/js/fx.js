/**
 * fx.js - Celebration effects, styled by the current theme:
 * a full-screen canvas of particles (hearts, stars, gems, hexagons...) and
 * characters or ships flying across the winner screen.
 *
 * Everything is skipped when the phone asks for reduced motion.
 */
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

function add(theme, p) {
  const { palette, shapes } = theme.particles;
  bits.push({
    r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.25, life: 220, s: 8 + Math.random() * 10,
    c: palette[Math.floor(Math.random() * palette.length)],
    k: shapes[Math.floor(Math.random() * shapes.length)], ...p,
  });
}

/** Burst of particles from the middle of the screen. */
export function burst(n, theme) {
  if (reduced() || !g) return;
  resize();
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, v = 4 + Math.random() * 9;
    add(theme, { x: innerWidth / 2, y: innerHeight * 0.42, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 5 });
  }
  run();
}

/** Particles drifting down from the top. */
export function rain(n, theme) {
  if (reduced() || !g) return;
  resize();
  for (let i = 0; i < n; i++) {
    add(theme, { x: Math.random() * innerWidth, y: -20 - Math.random() * innerHeight * 1.2, vx: (Math.random() - 0.5) * 1.5,
      vy: 1 + Math.random() * 2, life: 600, s: 12 + Math.random() * 12 });
  }
  run();
}

/* Particle shapes, drawn centred on (0,0) with size s. */
const SHAPES = {
  heart(s) { g.beginPath(); g.moveTo(0, s * 0.35); g.bezierCurveTo(-s * 1.1, -s * 0.35, -s * 0.45, -s * 1.05, 0, -s * 0.4); g.bezierCurveTo(s * 0.45, -s * 1.05, s * 1.1, -s * 0.35, 0, s * 0.35); g.fill(); },
  star(s) { s *= 0.8; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? s * 0.42 : s, a = (i * Math.PI) / 5 - Math.PI / 2; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); },
  spark(s) { s *= 0.8; g.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? s * 0.22 : s, a = (i * Math.PI) / 4; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); },
  circle(s) { g.beginPath(); g.arc(0, 0, s * 0.4, 0, Math.PI * 2); g.fill(); },
  ring(s) { g.lineWidth = 2.5; g.strokeStyle = g.fillStyle; g.beginPath(); g.arc(0, 0, s * 0.45, 0, Math.PI * 2); g.stroke(); },
  diamond(s) { g.beginPath(); g.moveTo(0, -s * 0.6); g.lineTo(s * 0.4, 0); g.lineTo(0, s * 0.6); g.lineTo(-s * 0.4, 0); g.closePath(); g.fill(); },
  hex(s) { g.beginPath(); for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; g.lineTo(Math.cos(a) * s * 0.5, Math.sin(a) * s * 0.5); } g.closePath(); g.fill(); },
  rect(s) { g.fillRect(-s / 2, -s / 4, s, s / 2); },
};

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
    (SHAPES[b.k] || SHAPES.rect)(b.s);
    g.restore();
  }
  raf = bits.length ? requestAnimationFrame(tick) : 0;
}

/** Send n of the theme's flyers across `box`. They remove themselves. */
export function flyers(box, n, theme) {
  if (reduced()) return;
  for (let i = 0; i < n; i++) {
    const { svg, glide } = theme.flyer();
    const el = document.createElement('div');
    const left = Math.random() < 0.4;
    el.className = `fly ${glide ? 'glide' : 'tumble'}${left ? ' l' : ''}`;
    el.style.cssText = `top:${5 + Math.random() * 80}%;--s:${46 + Math.random() * 50}px;--d:${2.6 + Math.random() * 1.8}s;--dl:${Math.random() * 1.2}s`;
    el.innerHTML = svg;
    box.append(el);
    setTimeout(() => el.remove(), 6500);
  }
}

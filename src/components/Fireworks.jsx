import React, { useEffect, useRef } from 'react';
import sound from '../audio/sound';

/** Imperative handles so scenes can trigger bursts from GSAP timelines. */
export const fireworks = {
  textBurst: null,
  burst: null,
  clear: null,
  setAmbient: null,
};

const PALETTES = [
  ['#FFE08A', '#FFB3CC', '#FFF5E9', '#D9C8FF'],
  ['#FFB3CC', '#F8DCE8', '#FFF5E9', '#FFD9A8'],
  ['#C9B6F5', '#E7DFFC', '#FFE08A', '#FFF5E9'],
  ['#FFD0B8', '#FFE08A', '#FF9FBE', '#FFF5E9'],
];

const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
const rand = (a, b) => a + Math.random() * (b - a);

export default function Fireworks({ active, reduced }) {
  const canvasRef = useRef(null);
  const engine = useRef({
    particles: [],
    W: 0,
    H: 0,
    dpr: 1,
    raf: 0,
    running: false,
    ambient: false,
    ambientTimer: null,
    last: 0,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    const E = engine.current;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      E.dpr = dpr;
      E.W = window.innerWidth;
      E.H = window.innerHeight;
      canvas.width = Math.floor(E.W * dpr);
      canvas.height = Math.floor(E.H * dpr);
      canvas.style.width = `${E.W}px`;
      canvas.style.height = `${E.H}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const spawnBurst = (cx, cy, opts = {}) => {
      const palette = opts.colors || PALETTES[Math.floor(Math.random() * PALETTES.length)];
      const count = opts.count || Math.round(rand(48, 74));
      const power = opts.power || rand(2.6, 4.4) * Math.min(1.15, Math.max(0.8, E.W / 400));
      for (let i = 0; i < count; i += 1) {
        const a = (Math.PI * 2 * i) / count + rand(-0.08, 0.08);
        const sp = power * rand(0.35, 1);
        E.particles.push({
          mode: 'free',
          x: cx,
          y: cy,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          life: 0,
          max: rand(0.9, 1.5),
          color: palette[i % palette.length],
          size: rand(1.4, 2.5),
        });
      }
      // a few trailing sparkles
      for (let i = 0; i < 12; i += 1) {
        const a = rand(0, Math.PI * 2);
        const sp = power * rand(0.6, 1.3);
        E.particles.push({
          mode: 'free',
          x: cx,
          y: cy,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          life: 0,
          max: rand(1.1, 1.8),
          color: '#FFF5E9',
          size: rand(1, 1.8),
        });
      }
    };

    const textBurst = (word, opts = {}) => {
      const cx = opts.x ?? E.W / 2;
      const cy = opts.y ?? E.H * 0.31;
      const targetW = Math.min(opts.width ?? E.W * 0.78, 470);
      const palette = opts.colors || ['#FFE08A', '#FFD0DE', '#FFF1C9', '#FFB3CC', '#FFE9A8'];

      const off = document.createElement('canvas');
      const octx = off.getContext('2d');
      const baseFont = 150;
      octx.font = `700 ${baseFont}px Fredoka, Quicksand, sans-serif`;
      const measured = octx.measureText(word).width || baseFont * word.length * 0.62;
      const fontPx = Math.max(24, (baseFont * targetW) / measured);
      off.width = Math.ceil(targetW + 8);
      off.height = Math.ceil(fontPx * 1.3);
      const o2 = off.getContext('2d');
      o2.font = `700 ${fontPx}px Fredoka, Quicksand, sans-serif`;
      o2.textAlign = 'center';
      o2.textBaseline = 'middle';
      o2.fillStyle = '#fff';
      o2.fillText(word, off.width / 2, off.height / 2 + fontPx * 0.04);
      const data = o2.getImageData(0, 0, off.width, off.height).data;
      const step = Math.max(3, Math.round(fontPx / 16));
      const pts = [];
      for (let y = 0; y < off.height; y += step) {
        for (let x = 0; x < off.width; x += step) {
          const idx = (y * off.width + x) * 4 + 3;
          if (data[idx] > 130) {
            pts.push([x - off.width / 2, y - off.height / 2]);
          }
        }
      }
      // shuffle a little so colors mix
      for (let i = 0; i < pts.length; i += 1) {
        const j = Math.floor(Math.random() * pts.length);
        [pts[i], pts[j]] = [pts[j], pts[i]];
      }
      const instant = !!opts.instant;
      const startX = cx;
      const startY = cy + (opts.rise ?? E.H * 0.12);
      const now = performance.now();
      pts.slice(0, 520).forEach(([px, py], i) => {
        const tx = cx + px;
        const ty = cy + py;
        E.particles.push({
          mode: 'text',
          sx: instant ? tx : startX + rand(-26, 26),
          sy: instant ? ty : startY + rand(-10, 10),
          tx,
          ty,
          x: tx,
          y: ty,
          born: now,
          delay: instant ? 0 : rand(0, 170),
          travel: 560,
          hold: opts.hold ?? 1050,
          life: 0,
          max: 1,
          seed: rand(0, 100),
          color: palette[Math.abs(Math.floor((px + off.width / 2) / (off.width / 5))) % palette.length],
          size: Math.max(1.1, Math.min(2.3, fontPx / 38)),
        });
        if (E.particles.length > 780) E.particles.shift();
      });
      startLoop();
    };

    const clear = () => {
      E.particles.length = 0;
      if (E.W && E.H) ctx.clearRect(0, 0, E.W, E.H);
    };

    const startLoop = () => {
      if (E.running) return;
      E.running = true;
      E.last = performance.now();
      const loop = (now) => {
        if (!E.running) return;
        const dt = Math.min(0.05, (now - E.last) / 1000);
        E.last = now;
        draw(ctx, E, now, dt);
        E.raf = requestAnimationFrame(loop);
      };
      E.raf = requestAnimationFrame(loop);
    };

    const stopLoop = () => {
      E.running = false;
      cancelAnimationFrame(E.raf);
    };

    const scheduleAmbient = () => {
      if (E.ambientTimer) window.clearTimeout(E.ambientTimer);
      if (!E.ambient) return;
      E.ambientTimer = window.setTimeout(() => {
        if (!E.ambient) return;
        if (!reduced) {
          const x = rand(E.W * 0.12, E.W * 0.88);
          const y = rand(E.H * 0.08, E.H * 0.36);
          spawnBurst(x, y, { count: Math.round(rand(38, 60)), power: rand(1.7, 3.1) });
          if (Math.random() < 0.4) sound.play('firework');
        }
        scheduleAmbient();
      }, rand(750, 1500));
    };

    fireworks.textBurst = textBurst;
    fireworks.burst = spawnBurst;
    fireworks.clear = clear;
    fireworks.setAmbient = (on) => {
      E.ambient = !!on;
      if (on) scheduleAmbient();
      else {
        if (E.ambientTimer) window.clearTimeout(E.ambientTimer);
        E.ambientTimer = null;
      }
    };

    startLoop();

    return () => {
      window.removeEventListener('resize', resize);
      E.ambient = false;
      if (E.ambientTimer) window.clearTimeout(E.ambientTimer);
      E.ambientTimer = null;
      stopLoop();
      E.particles.length = 0;
      fireworks.textBurst = null;
      fireworks.burst = null;
      fireworks.clear = null;
      fireworks.setAmbient = null;
    };
  }, [reduced]);

  useEffect(() => {
    if (!active) {
      if (fireworks.setAmbient) fireworks.setAmbient(false);
      return undefined;
    }
    if (fireworks.setAmbient) fireworks.setAmbient(true);
    return () => {
      if (fireworks.setAmbient) fireworks.setAmbient(false);
    };
  }, [active]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[5] h-full w-full"
      style={{ opacity: active ? 1 : 0, transition: 'opacity 0.8s ease' }}
    />
  );
}

function draw(ctx, E, now, dt) {
  const { W, H } = E;
  if (!W || !H) return;
  // fade previous frame to create short glowing trails
  ctx.globalCompositeOperation = 'destination-out';
  ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
  ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = 'lighter';

  const keep = [];
  for (let i = 0; i < E.particles.length; i += 1) {
    const p = E.particles[i];
    let alpha = 1;
    if (p.mode === 'free') {
      p.life += dt;
      if (p.life >= p.max) continue;
      p.vy += 2.1 * dt; // gravity
      p.vx *= 0.985;
      p.vy *= 0.985;
      p.x += p.vx * (dt * 60);
      p.y += p.vy * (dt * 60);
      const k = p.life / p.max;
      alpha = Math.pow(1 - k, 1.4) * (0.75 + 0.25 * Math.sin(now * 0.02 + i));
      if (alpha <= 0.02) continue;
    } else {
      const elapsed = now - p.born - p.delay;
      if (elapsed < 0) {
        keep.push(p);
        continue;
      }
      const prog = Math.min(1, elapsed / p.travel);
      const e = easeOutCubic(prog);
      const after = elapsed - p.travel;
      if (after > p.hold + 900) continue;
      let x = p.sx + (p.tx - p.sx) * e;
      let y = p.sy + (p.ty - p.sy) * e;
      if (after > 0) {
        const k = after / 1000;
        y += k * k * 22 + k * 4;
        x += Math.sin(p.seed + k * 5) * 1.6;
        alpha = after < p.hold ? 1 : Math.max(0, 1 - (after - p.hold) / 900);
      } else if (prog < 1) {
        alpha = 0.55 + 0.45 * prog;
      }
      const twinkle = 0.72 + 0.28 * Math.sin(now * 0.012 + p.seed * 3);
      alpha *= twinkle;
      p.x = x;
      p.y = y;
      if (alpha <= 0.02) continue;
    }
    keep.push(p);
    const isText = p.mode === 'text';
    ctx.globalAlpha = alpha * (isText ? 0.1 : 0.24);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * (isText ? 2.1 : 2.6), 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = Math.min(1, alpha * (isText ? 0.9 : 1));
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
    // bright cream core
    ctx.globalAlpha = Math.min(1, alpha * (isText ? 0.45 : 0.85));
    ctx.fillStyle = '#FFF9EE';
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * (isText ? 0.3 : 0.42), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  E.particles = keep;
}

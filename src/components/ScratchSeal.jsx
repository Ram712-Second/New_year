import React, { useEffect, useRef, useState } from 'react';
import { Heart } from 'lucide-react';
import greeting from '../config/greeting';
import { speech } from '../anim/rig';
import sound from '../audio/sound';
import { getMemory, updateMemory } from '../state/memory';

const SIZE = 58;

function heartPath(ctx, cx, cy, scale) {
  ctx.beginPath();
  ctx.moveTo(cx, cy + scale * 0.95);
  ctx.bezierCurveTo(cx - scale * 0.1, cy + scale * 0.8, cx - scale * 1.15, cy + scale * 0.05, cx - scale * 1.05, cy - scale * 0.5);
  ctx.bezierCurveTo(cx - scale * 0.95, cy - scale * 1.05, cx - scale * 0.2, cy - scale * 1.0, cx, cy - scale * 0.45);
  ctx.bezierCurveTo(cx + scale * 0.2, cy - scale * 1.0, cx + scale * 0.95, cy - scale * 1.05, cx + scale * 1.05, cy - scale * 0.5);
  ctx.bezierCurveTo(cx + scale * 1.15, cy + scale * 0.05, cx + scale * 0.1, cy + scale * 0.8, cx, cy + scale * 0.95);
  ctx.closePath();
}

/** Draws the pink scratch-off foil on the seal. */
function drawFoil(canvas) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(SIZE * dpr);
  canvas.height = Math.round(SIZE * dpr);
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, SIZE, SIZE);

  const g = ctx.createLinearGradient(0, 0, SIZE, SIZE);
  g.addColorStop(0, '#FFC4D8');
  g.addColorStop(0.5, '#F58FB4');
  g.addColorStop(1, '#E0699A');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, SIZE, SIZE);

  // shine stripes
  ctx.save();
  ctx.globalAlpha = 0.16;
  ctx.fillStyle = '#FFFFFF';
  for (let i = -SIZE; i < SIZE * 2; i += 10) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 4, 0);
    ctx.lineTo(i + 4 - SIZE, SIZE);
    ctx.lineTo(i - SIZE, SIZE);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // sparkles
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  [
    [11, 13, 1.4],
    [47, 12, 1.1],
    [46, 43, 1.3],
    [12, 41, 1.0],
  ].forEach(([x, y, r]) => {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  });

  // little white heart
  heartPath(ctx, SIZE / 2, SIZE / 2 - 4, 10.5);
  ctx.fillStyle = 'rgba(255,255,255,0.93)';
  ctx.fill();

  // caption
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  ctx.font = '600 8px Fredoka, Quicksand, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('scratch me', SIZE / 2, SIZE - 9);
}

/**
 * The heart seal on the letter card is a scratch-off patch: scratch the pink foil
 * (finger or mouse) to reveal a golden heart and a tiny secret from Teddy.
 * Progress is remembered so it stays scratched on the next visit.
 */
export default function ScratchSeal() {
  const canvasRef = useRef(null);
  const [revealed, setRevealed] = useState(() => !!getMemory().scratched);
  const revealedRef = useRef(revealed);
  const last = useRef(null);
  const drawing = useRef(false);

  const reveal = () => {
    if (revealedRef.current) return;
    revealedRef.current = true;
    updateMemory({ scratched: true });
    setRevealed(true);
    sound.play('sparkle');
    if (speech.say) speech.say(greeting.scenes.letter.scratchSecret, 'letter');
  };

  useEffect(() => {
    if (revealed) return undefined;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    drawFoil(canvas);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready
        .then(() => {
          if (!revealedRef.current && canvasRef.current) drawFoil(canvasRef.current);
        })
        .catch(() => {});
    }
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const clearedFraction = () => {
      try {
        const w = canvas.width;
        const h = canvas.height;
        const data = ctx.getImageData(0, 0, w, h).data;
        let clear = 0;
        let total = 0;
        for (let y = 0; y < h; y += 6) {
          for (let x = 0; x < w; x += 6) {
            total += 1;
            if (data[(y * w + x) * 4 + 3] < 48) clear += 1;
          }
        }
        return total ? clear / total : 0;
      } catch {
        return 0;
      }
    };

    const scratchAt = (clientX, clientY) => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const x = ((clientX - rect.left) / rect.width) * canvas.width;
      const y = ((clientY - rect.top) / rect.height) * canvas.height;
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0,0,0,1)';
      ctx.strokeStyle = 'rgba(0,0,0,1)';
      ctx.beginPath();
      ctx.arc(x, y, 11 * dpr, 0, Math.PI * 2);
      ctx.fill();
      if (last.current) {
        ctx.lineWidth = 22 * dpr;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(last.current.x, last.current.y);
        ctx.lineTo(x, y);
        ctx.stroke();
      }
      last.current = { x, y };
      if (clearedFraction() > 0.5) reveal();
    };

    const down = (e) => {
      if (revealedRef.current) return;
      drawing.current = true;
      last.current = null;
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch {
        /* ignore */
      }
      scratchAt(e.clientX, e.clientY);
    };
    const move = (e) => {
      if (!drawing.current || revealedRef.current) return;
      scratchAt(e.clientX, e.clientY);
    };
    const up = () => {
      drawing.current = false;
      last.current = null;
    };

    canvas.addEventListener('pointerdown', down);
    canvas.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    return () => {
      canvas.removeEventListener('pointerdown', down);
      canvas.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
  }, [revealed]);

  if (revealed) {
    return (
      <span className="scratch-seal is-revealed" aria-hidden="true">
        <span className="seal-revealed">
          <Heart size={20} fill="currentColor" strokeWidth={0} />
        </span>
      </span>
    );
  }

  return (
    <div
      className="scratch-seal"
      role="button"
      tabIndex={0}
      aria-label={greeting.scenes.letter.scratchHint}
      title={greeting.scenes.letter.scratchHint}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          reveal();
        }
      }}
    >
      <span className="seal-revealed" aria-hidden="true">
        <Heart size={20} fill="currentColor" strokeWidth={0} />
      </span>
      <canvas ref={canvasRef} className="scratch-foil" aria-hidden="true" />
    </div>
  );
}

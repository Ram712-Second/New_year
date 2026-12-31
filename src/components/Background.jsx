import React, { useMemo } from 'react';
import Fireworks from './Fireworks';
import { useMemory } from '../state/memory';

function seeded(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const BALLOONS = [
  { left: 3, color: '#F8DCE8', size: 46, dur: 12, delay: -2, sway: 18, top: 18 },
  { left: 12, color: '#D9C8FF', size: 34, dur: 15, delay: -9, sway: -14, top: 42 },
  { left: 88, color: '#FFD0B8', size: 42, dur: 13, delay: -5, sway: -18, top: 24 },
  { left: 94, color: '#F6A9C4', size: 36, dur: 16, delay: -11, sway: 12, top: 50 },
  { left: 20, color: '#FFF0C9', size: 28, dur: 17, delay: -13, sway: 16, top: 62 },
  { left: 80, color: '#F8DCE8', size: 30, dur: 14, delay: -8, sway: -12, top: 66 },
  { left: 7, color: '#C9B6F5', size: 30, dur: 18, delay: -15, sway: 14, top: 74 },
  { left: 91, color: '#FFE08A', size: 26, dur: 16, delay: -3, sway: -10, top: 78 },
];

export default function Background({ scene, reduced }) {
  const isMidnight = scene === 4;
  const isDawn = scene === 5;
  const memory = useMemory();
  const starsFound = memory.stars.filter(Boolean).length;

  const stars = useMemo(() => {
    const rnd = seeded(20270101);
    return Array.from({ length: 46 }, (_, i) => ({
      id: i,
      left: rnd() * 98 + 1,
      top: rnd() * 68 + 1,
      size: rnd() * 1.8 + 1.1,
      opacity: rnd() * 0.5 + 0.3,
      dur: rnd() * 3 + 2.2,
      delay: rnd() * 4,
      sparkle: i % 7 === 0,
    }));
  }, []);

  // The moon is also the progress indicator: one step across the sky per scene.
  const p = scene / 5;
  const moonLeft = 12 + p * 76;
  const moonTop = 64 - Math.sin(Math.PI * p) * 46;

  return (
    <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
      {/* three skies cross-fading through the night */}
      <div className="bg-layer bg-bedroom" style={{ opacity: scene <= 3 ? 1 : 0 }} />
      <div className="bg-layer bg-midnight" style={{ opacity: isMidnight ? 1 : 0 }} />
      <div className="bg-layer bg-dawn" style={{ opacity: isDawn ? 1 : 0 }} />

      {/* twinkling stars */}
      <div
        className="absolute inset-0 z-[1] transition-opacity duration-1000"
        style={{ opacity: isDawn ? 0 : 1 }}
      >
        {stars.map((s) =>
          s.sparkle ? (
            <span
              key={s.id}
              className="star absolute block text-[#FFF5E9]"
              style={{
                left: `${s.left}%`,
                top: `${s.top}%`,
                fontSize: `${s.size * 4.2}px`,
                lineHeight: 1,
                opacity: s.opacity,
                ['--so']: s.opacity,
                animation: `twinkle ${s.dur}s ease-in-out ${s.delay}s infinite`,
              }}
            >
              ✦
            </span>
          ) : (
            <span
              key={s.id}
              className="star absolute block rounded-full bg-[#FFF5E9]"
              style={{
                left: `${s.left}%`,
                top: `${s.top}%`,
                width: `${s.size}px`,
                height: `${s.size}px`,
                opacity: s.opacity,
                ['--so']: s.opacity,
                animation: `twinkle ${s.dur}s ease-in-out ${s.delay}s infinite`,
              }}
            />
          )
        )}
      </div>

      {/* travelling moon = progress */}
      <div
        className="absolute left-0 right-0 z-[3]"
        style={{ top: 'var(--sat)', height: 'clamp(92px, 18vh, 160px)' }}
      >
        <div
          className="absolute"
          style={{
            left: `${moonLeft}%`,
            top: `${moonTop}%`,
            transform: 'translate(-50%, -50%)',
            transition: 'left 1.5s cubic-bezier(0.45, 0.05, 0.2, 1), top 1.5s cubic-bezier(0.45, 0.05, 0.2, 1), opacity 1.2s ease',
            opacity: isDawn ? 0.55 : 1,
          }}
        >
          <div
            className="relative rounded-full"
            style={{
              width: 'clamp(30px, 8vw, 46px)',
              height: 'clamp(30px, 8vw, 46px)',
              background: 'radial-gradient(circle at 35% 32%, #FFFDF6 0%, #FFEFD2 50%, #F1D6B4 100%)',
              boxShadow: `0 0 22px 5px rgba(255, 238, 214, 0.45), 0 0 60px 16px rgba(231, 223, 252, 0.22)${
                starsFound > 0
                  ? `, 0 0 ${26 + starsFound * 12}px ${8 + starsFound * 5}px rgba(255, 224, 138, ${0.22 + starsFound * 0.14})`
                  : ''
              }`,
            }}
          >
            <span
              className="absolute rounded-full"
              style={{ width: '22%', height: '22%', left: '22%', top: '46%', background: 'rgba(214,178,142,0.4)' }}
            />
            <span
              className="absolute rounded-full"
              style={{ width: '15%', height: '15%', left: '58%', top: '28%', background: 'rgba(214,178,142,0.32)' }}
            />
            <span
              className="absolute rounded-full"
              style={{ width: '11%', height: '11%', left: '55%', top: '64%', background: 'rgba(214,178,142,0.3)' }}
            />
          </div>
        </div>
      </div>

      {/* balloons (New Year scene) */}
      {isMidnight &&
        BALLOONS.map((b, i) => (
          <div
            key={i}
            className="balloon z-[6]"
            style={{
              left: `${b.left}%`,
              ['--bc']: b.color,
              ['--bw']: `${b.size}px`,
              ['--bx']: `${b.sway}px`,
              animationDuration: `${b.dur}s`,
              animationDelay: `${b.delay}s`,
              animationPlayState: reduced ? 'paused' : 'running',
              ...(reduced ? { bottom: 'auto', top: `${b.top}%` } : null),
            }}
          >
            <div className="balloon-body" />
            <div className="balloon-string" />
          </div>
        ))}

      <Fireworks active={isMidnight} reduced={reduced} />
    </div>
  );
}

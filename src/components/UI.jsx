import React, { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { Volume2, VolumeX, Heart } from 'lucide-react';
import greeting from '../config/greeting';

export function TopBar({ scene, muted, onToggleMute }) {
  const label = muted ? greeting.ui.unmute : greeting.ui.mute;
  return (
    <div className="topbar">
      <div className="dots" role="img" aria-label={`Scene ${scene + 1} of 6`}>
        {Array.from({ length: 6 }, (_, i) => (
          <span
            key={i}
            className={`dot ${i === scene ? 'is-active' : i < scene ? 'is-done' : ''}`}
          />
        ))}
      </div>
      <button
        type="button"
        className="mute-btn"
        onClick={onToggleMute}
        aria-label={label}
        aria-pressed={muted}
        title={label}
      >
        {muted ? <VolumeX size={20} strokeWidth={2.3} /> : <Volume2 size={20} strokeWidth={2.3} />}
      </button>
    </div>
  );
}

export function PillButton({ children, className = '', icon: Icon, iconRight: IconRight, ...rest }) {
  return (
    <button type="button" className={`btn ${className}`} {...rest}>
      {Icon ? <Icon size={18} strokeWidth={2.5} aria-hidden="true" /> : null}
      <span>{children}</span>
      {IconRight ? <IconRight size={18} strokeWidth={2.5} aria-hidden="true" /> : null}
    </button>
  );
}

const HEART_COLORS = ['#FF8FB3', '#FFB3CC', '#F8A6C4', '#FF7FA5', '#FFD0DE'];

/** DOM hearts floating upward — used for the final hug. */
export function FloatingHearts({ active, reduced, count = 14 }) {
  const layer = useRef(null);
  const refs = useRef([]);
  const items = useRef(
    Array.from({ length: count }, (_, i) => ({
      left: 6 + ((i * 37) % 88),
      size: 16 + ((i * 13) % 22),
      color: HEART_COLORS[i % HEART_COLORS.length],
      dur: 5 + ((i * 7) % 5) * 0.6,
      delay: -((i * 11) % 9) * 0.7,
      sway: (i % 2 === 0 ? 1 : -1) * (16 + ((i * 5) % 20)),
      bottom: 2 + ((i * 17) % 40),
    }))
  );

  useGSAP(
    () => {
      if (!active || reduced) return;
      refs.current.forEach((el, i) => {
        if (!el) return;
        const cfg = items.current[i];
        gsap.set(el, { opacity: 0 });
        gsap.to(el, {
          y: () => -(window.innerHeight * 0.95),
          duration: cfg.dur,
          delay: cfg.delay,
          repeat: -1,
          ease: 'none',
        });
        gsap.to(el, {
          x: cfg.sway,
          duration: cfg.dur / 4,
          delay: cfg.delay,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
        gsap.fromTo(
          el,
          { opacity: 0, rotation: -12 },
          {
            opacity: 0.95,
            rotation: 12,
            duration: cfg.dur / 2,
            delay: cfg.delay,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut',
          }
        );
      });
    },
    { dependencies: [active, reduced], scope: layer }
  );

  if (!active) return null;

  return (
    <div ref={layer} className="fx-layer z-[28]" aria-hidden="true">
      {items.current.map((cfg, i) => (
        <span
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          className="fx-item"
          style={{
            left: `${cfg.left}%`,
            bottom: `${cfg.bottom}%`,
            color: cfg.color,
            opacity: reduced ? 0.85 : 0,
            transform: reduced ? `translateY(-${(i % 5) * 9}vh) rotate(${i % 2 ? 8 : -8}deg)` : undefined,
          }}
        >
          <Heart size={cfg.size} fill="currentColor" strokeWidth={0} />
        </span>
      ))}
    </div>
  );
}

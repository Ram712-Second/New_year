import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { Volume2, VolumeX, Heart } from 'lucide-react';
import greeting from '../config/greeting';
import { speech } from '../anim/rig';
import sound from '../audio/sound';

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

/** Cycles through teddy's tickle lines — one per poke. */
let tickleIndex = 0;
export function nextTickleLine() {
  const lines = greeting.tickle.lines;
  const line = lines[tickleIndex % lines.length];
  tickleIndex = (tickleIndex + 1) % lines.length;
  return line;
}

/**
 * Teddy's speech bubble. Any scene can call `speech.say(text, place)` —
 * place is 'low' (below Teddy), 'top' (above Teddy, under the top bar)
 * or 'letter' (beside small Teddy). `speech.hide()` clears it on scene changes.
 */
export function SpeechBubble({ reduced = false }) {
  const bubbleRef = useRef(null);
  const textRef = useRef(null);
  const tlRef = useRef(null);

  useEffect(() => {
    const el = bubbleRef.current;
    if (!el) return undefined;
    const say = (text, place = 'low') => {
      if (tlRef.current) tlRef.current.kill();
      const line = text || greeting.tickle.lines[0];
      if (textRef.current) textRef.current.textContent = line;
      el.dataset.place = place === 'letter' || place === 'top' ? place : 'low';
      // teddy says it out loud too (browser speech synthesis; respects mute)
      sound.speak(line);
      const tl = gsap.timeline();
      if (reduced) {
        tl.set(el, { autoAlpha: 1, scale: 1, y: 0 })
          .to(el, { autoAlpha: 1, duration: 1.7 })
          .to(el, { autoAlpha: 0, duration: 0.3 });
      } else {
        tl.fromTo(
          el,
          { autoAlpha: 0, y: 12, scale: 0.55 },
          { autoAlpha: 1, y: 0, scale: 1, duration: 0.34, ease: 'back.out(2.2)' }
        )
          .to(el, { duration: 1.35 })
          .to(el, { autoAlpha: 0, y: -8, scale: 0.9, duration: 0.26, ease: 'power2.in' });
      }
      tlRef.current = tl;
    };
    const hide = () => {
      if (tlRef.current) tlRef.current.kill();
      gsap.set(el, { autoAlpha: 0 });
      sound.stopSpeech();
    };
    speech.say = say;
    speech.hide = hide;
    return () => {
      if (tlRef.current) tlRef.current.kill();
      if (speech.say === say) speech.say = null;
      if (speech.hide === hide) speech.hide = null;
    };
  }, [reduced]);

  return (
    <div ref={bubbleRef} className="speech-bubble" data-place="low" role="status" aria-live="polite">
      <span ref={textRef}>{greeting.tickle.lines[0]}</span>
    </div>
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

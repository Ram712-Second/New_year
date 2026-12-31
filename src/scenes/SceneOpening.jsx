import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import confetti from 'canvas-confetti';
import { Gift, Heart, Sparkles, Star } from 'lucide-react';
import { EASE, peekAndBonk, resetTeddy, setMouth } from '../anim/TeddyAnimations';
import { bounceLid, GIFT_REST, openLid, resetGiftBox, shakeGift, untieRibbon } from '../anim/GiftAnimations';
import { giftInput, giftRig, rig, rigState, speech } from '../anim/rig';
import { PillButton } from '../components/UI';
import { GIFT_ORIGIN, getStageScale } from '../utils/stage';
import sound from '../audio/sound';
import greeting from '../config/greeting';

const copy = greeting.scenes.opening;

const FX = [
  { kind: 'heart', dx: -72, dy: -140, size: 26, rot: -24, color: '#FF8FB3' },
  { kind: 'star', dx: -94, dy: -96, size: 20, rot: -90, color: '#FFE08A' },
  { kind: 'sparkle', dx: 0, dy: -200, size: 22, rot: 0, color: '#E7DFFC' },
  { kind: 'heart', dx: 48, dy: -162, size: 24, rot: 22, color: '#FF7FA5' },
  { kind: 'star', dx: 92, dy: -84, size: 22, rot: 80, color: '#FFF5E9' },
  { kind: 'heart', dx: -20, dy: -186, size: 18, rot: 12, color: '#FFB3CC' },
  { kind: 'star', dx: -32, dy: -156, size: 16, rot: 60, color: '#FFE08A' },
  { kind: 'sparkle', dx: 78, dy: -210, size: 16, rot: 20, color: '#E7DFFC' },
  { kind: 'heart', dx: 82, dy: -116, size: 16, rot: -18, color: '#FF8FB3' },
  { kind: 'star', dx: 64, dy: -184, size: 18, rot: -70, color: '#FFD9A8' },
  { kind: 'heart', dx: -46, dy: -200, size: 14, rot: 30, color: '#FFB3CC' },
  { kind: 'sparkle', dx: -60, dy: -108, size: 16, rot: 45, color: '#FFF5E9' },
  { kind: 'star', dx: 110, dy: -146, size: 15, rot: 110, color: '#FFF5E9' },
  { kind: 'heart', dx: 10, dy: -126, size: 20, rot: -8, color: '#FF9FBE' },
  { kind: 'sparkle', dx: 32, dy: -90, size: 14, rot: -30, color: '#FFE08A' },
  { kind: 'star', dx: -106, dy: -166, size: 17, rot: -40, color: '#FFE08A' },
  { kind: 'sparkle', dx: -82, dy: -58, size: 14, rot: 70, color: '#FFC7DA' },
  { kind: 'sparkle', dx: 116, dy: -64, size: 16, rot: -50, color: '#E7DFFC' },
];

function FxIcon({ kind, size, color }) {
  if (kind === 'heart') return <Heart size={size} fill={color} color={color} strokeWidth={1} />;
  if (kind === 'star') return <Star size={size} fill={color} color={color} strokeWidth={1} />;
  return <Sparkles size={size} color={color} strokeWidth={1.6} />;
}

export default function SceneOpening({ reduced, onNext }) {
  const scope = useRef(null);
  const hintRef = useRef(null);
  const tapBtn = useRef(null);
  const lightRef = useRef(null);
  const fxRefs = useRef([]);
  const phase = useRef('idle'); // idle | stubborn | open
  const stubbornDone = useRef(false);
  const tapRef = useRef(null);
  const timers = useRef([]);

  // light origin ≈ where the box sits on screen (perspective-projected)
  const aspect = typeof window !== 'undefined' ? window.innerWidth / window.innerHeight : 0.56;
  const stage = getStageScale(aspect);
  const boxDepth = 8.4 - GIFT_ORIGIN.z * stage;
  const originX = Math.min(
    0.8,
    Math.max(0.2, 0.5 + (GIFT_ORIGIN.x * stage * 8.4) / (boxDepth * 2 * 2.408 * aspect))
  );
  const originY = 0.58;

  useEffect(() => {
    giftInput.onTap = () => {
      if (tapRef.current) tapRef.current();
    };
    giftInput.armed = true;
    return () => {
      giftInput.onTap = null;
      giftInput.armed = false;
      timers.current.forEach((t) => window.clearTimeout(t));
      timers.current = [];
    };
  }, []);

  const { contextSafe } = useGSAP(
    () => {
      resetTeddy();
      resetGiftBox();
      rigState.awake = true;
      rigState.eyesOpen = true;

      // pick up exactly where the Gift scene left him
      const T = rig.root.current;
      const aL = rig.armL.current;
      const aR = rig.armR.current;
      const head = rig.head.current;
      gsap.set(T.position, { x: -0.42, y: 0, z: 0 });
      gsap.set(T.rotation, { x: 0, y: 0, z: 0 });
      gsap.set(aL.rotation, { x: 0.32, y: 0, z: 0.3 });
      gsap.set(aR.rotation, { x: 0.78, y: 0, z: 1.92 });
      gsap.set(head.rotation, { x: -0.04, y: 0, z: -0.08 });

      gsap.set(lightRef.current, { opacity: 0 });
      gsap.set(fxRefs.current, { autoAlpha: 0, x: 0, y: 0, scale: 0.2, rotation: 0 });

      // reset routing flags (React StrictMode runs this setup twice in dev)
      phase.current = 'idle';
      stubbornDone.current = false;

      if (reduced) {
        // calm path: no stubborn beat — the tap that brought her here is the only extra one
        stubbornDone.current = true;
        gsap.set(hintRef.current, { autoAlpha: 0, y: 8 });
        gsap.set(tapBtn.current, { autoAlpha: 1, y: 0, scale: 1 });
      } else {
        gsap.set(hintRef.current, { autoAlpha: 0, y: 8 });
        gsap.set(tapBtn.current, { autoAlpha: 0, y: 8, scale: 1 });
        // The tap that entered this scene already counts as the "first tap": teddy peeks at the
        // lid and bonks it, then the hint asks for one more tap. Total taps from the gift: 2.
        buildStubborn(0.35);
      }

      return () => {
        gsap.killTweensOf(fxRefs.current);
      };
    },
    { scope, dependencies: [reduced] }
  );

  const fireConfetti = () => {
    if (reduced) return;
    const colors = ['#F8DCE8', '#E7DFFC', '#FFE08A', '#FFDCCB', '#FF8FB3', '#FFF5E9'];
    const base = {
      spread: 78,
      startVelocity: 40,
      ticks: 170,
      zIndex: 35,
      colors,
      disableForReducedMotion: true,
      scalar: 0.95,
    };
    try {
      confetti({ ...base, particleCount: 85, origin: { x: originX, y: 0.58 } });
      timers.current.push(
        window.setTimeout(() => {
          try {
            confetti({ ...base, particleCount: 55, spread: 112, startVelocity: 30, origin: { x: 0.5, y: 0.48 } });
          } catch {
            /* ignore */
          }
        }, 260)
      );
    } catch {
      /* confetti is a nice-to-have */
    }
  };

  const burstFx = () => {
    const k = Math.min(1.15, Math.max(0.82, window.innerWidth / 370));
    fxRefs.current.forEach((el, i) => {
      if (!el) return;
      const f = FX[i % FX.length];
      gsap.set(el, { autoAlpha: 1, x: 0, y: 0, scale: 0.2, rotation: 0 });
      gsap.to(el, {
        x: f.dx * k,
        y: f.dy * k,
        rotation: f.rot,
        scale: 1,
        duration: 1.15 + (i % 3) * 0.16,
        ease: 'power2.out',
        overwrite: true,
      });
      gsap.to(el, { autoAlpha: 0, duration: 0.5, delay: 1.8 + (i % 4) * 0.1, ease: 'power1.in' });
    });
  };

  const playOpen = contextSafe(() => {
    phase.current = 'open';
    const T = rig.root.current;
    const aL = rig.armL.current;
    const aR = rig.armR.current;
    const head = rig.head.current;
    const eL = rig.earL.current;
    const eR = rig.earR.current;
    const glow = giftRig.glow.current;

    const tl = gsap.timeline();
    tl.to([tapBtn.current, hintRef.current], { autoAlpha: 0, y: 8, duration: 0.3, ease: 'power2.in' }, 0);

    // 1 — box rattles
    tl.call(() => sound.play('rattle'), null, 0.02);
    shakeGift(tl, 0, { baseY: GIFT_REST.y, dur: 0.8 });

    // teddy is startled
    tl.to(T.position, { x: -0.58, duration: 0.4, ease: 'back.out(1.5)' }, 0.08);
    tl.to(head.rotation, { x: -0.1, y: 0.34, z: 0.04, duration: 0.35, ease: EASE.inOut }, 0.08);
    tl.call(() => setMouth('o'), null, 0.08);
    tl.to(aL.rotation, { x: -0.6, y: 0, z: -1.05, duration: 0.32, ease: 'back.out(1.7)' }, 0.1);
    tl.to(aR.rotation, { x: -0.6, y: 0, z: 1.05, duration: 0.32, ease: 'back.out(1.7)' }, 0.1);
    tl.to([eL.rotation, eR.rotation], { x: -0.12, duration: 0.25, ease: EASE.out }, 0.1);
    tl.to([eL.rotation, eR.rotation], { x: 0, duration: 0.25, ease: EASE.inOut }, 0.55);

    // 2 — ribbon unties
    tl.call(() => sound.play('whoosh'), null, 0.86);
    untieRibbon(tl, 0.86);

    // 3 — lid swings open
    tl.call(() => {
      sound.play('pop');
      sound.play('sparkle');
    }, null, 1.44);
    openLid(tl, 1.24, { baseY: GIFT_REST.y });

    // teddy is amazed
    tl.to(head.rotation, { x: -0.16, y: 0.2, z: 0.04, duration: 0.4, ease: 'back.out(1.6)' }, 1.45);
    tl.call(() => setMouth('grin'), null, 1.5);
    tl.to(T.position, { y: 0.08, duration: 0.24, ease: 'power2.out' }, 1.5);
    tl.to(T.position, { y: 0, duration: 0.4, ease: 'bounce.out' }, 1.74);
    tl.to(aL.rotation, { x: -0.25, z: -1.9, duration: 0.4, ease: 'back.out(1.7)' }, 1.5);
    tl.to(aR.rotation, { x: -0.25, z: 1.9, duration: 0.4, ease: 'back.out(1.7)' }, 1.5);

    // 4 — stars, hearts, confetti
    tl.call(() => {
      burstFx();
      fireConfetti();
    }, null, 1.6);
    // “Ayyada, kidilam!”
    tl.call(() => {
      if (speech.say) speech.say(greeting.manglish.opened, 'top');
    }, null, 1.72);

    // happy bounces while the light grows
    [2.4, 2.95].forEach((b) => {
      tl.to(T.position, { y: 0.07, duration: 0.2, ease: 'sine.out' }, b);
      tl.to(T.position, { y: 0, duration: 0.24, ease: 'bounce.out' }, b + 0.2);
    });

    // 5 — warm light rises from the box and gently washes the whole screen into the next scene
    if (glow) {
      tl.to(glow.scale, { x: 1.28, y: 1.28, z: 1.28, duration: 1.0, ease: 'power2.in' }, 2.2);
      tl.to(glow.scale, { x: 1.5, y: 1.5, z: 1.5, duration: 0.9, ease: 'power2.in' }, 3.4);
    }
    tl.to(lightRef.current, { opacity: 0.42, duration: 1.2, ease: 'power1.in' }, 2.2);
    tl.to(lightRef.current, { opacity: 1, duration: 0.95, ease: 'power2.in' }, 3.55);
    tl.to(lightRef.current, { opacity: 1, duration: 0.2 }, 4.5);
    tl.call(() => onNext(), null, 4.72);
  });

  /** "Stubborn gift" beat: looks at the box, peeks, bonks the lid — nothing opens yet. */
  const buildStubborn = (delay = 0.05) => {
    if (phase.current !== 'idle' || stubbornDone.current) return;
    if (reduced) {
      stubbornDone.current = true;
      sound.play('bonk');
      return;
    }
    phase.current = 'stubborn';
    const t0 = delay;
    const impact = t0 + 1.91;
    const tl = gsap.timeline({
      onComplete: () => {
        phase.current = 'idle';
        stubbornDone.current = true;
      },
    });
    tl.to(tapBtn.current, { autoAlpha: 0, y: 8, duration: 0.25, ease: 'power2.in' }, 0);
    // “Enthu patti? Onnum thorakkunnilla…”
    tl.call(() => {
      if (speech.say) speech.say(greeting.manglish.stubborn, 'top');
    }, null, t0 + 0.4);
    peekAndBonk(tl, t0, { fromX: -0.42, peekX: -0.1 });
    bounceLid(tl, impact - 0.02);
    tl.call(() => sound.play('bonk'), null, impact);
    tl.to(hintRef.current, { autoAlpha: 1, y: 0, duration: 0.45, ease: 'back.out(1.6)' }, t0 + 3.4);
    tl.to(tapBtn.current, { autoAlpha: 1, y: 0, duration: 0.35, ease: 'power2.out' }, t0 + 3.5);
  };

  const handleTap = contextSafe(() => {
    if (phase.current !== 'idle') return;

    if (!stubbornDone.current) {
      // safety net: the stubborn beat normally auto-plays on arrival
      buildStubborn(0.05);
      return;
    }

    // the tap that finally opens it
    if (reduced) {
      phase.current = 'open';
      sound.play('pop');
      timers.current.push(window.setTimeout(() => onNext(), 280));
      return;
    }
    playOpen();
  });
  tapRef.current = handleTap;

  return (
    <div ref={scope} className="ui">
      <div className="bottom">
        <p ref={hintRef} className="hint" style={{ maxWidth: '17rem' }}>
          {copy.stubborn}
        </p>
        <PillButton ref={tapBtn} className="pulse-ring" icon={Gift} onClick={() => tapRef.current && tapRef.current()}>
          {copy.hint}
        </PillButton>
      </div>

      {/* burst origin sits over the open box */}
      <div
        className="pointer-events-none absolute z-[22]"
        style={{ left: `${originX * 100}%`, top: `${originY * 100}%` }}
        aria-hidden="true"
      >
        {FX.map((f, i) => (
          <span
            key={i}
            ref={(el) => {
              fxRefs.current[i] = el;
            }}
            className="fx-item"
          >
            <FxIcon kind={f.kind} size={f.size} color={f.color} />
          </span>
        ))}
      </div>

      {/* warm full-screen wash that becomes the next scene (no hard disc, centred on the open box) */}
      <div
        ref={lightRef}
        className="light-wash"
        style={{
          background: `radial-gradient(circle at ${originX * 100}% ${originY * 100}%, #fffdf6 0%, #fff5e6 26%, #ffe9d8 58%, #ffe1d3 100%)`,
        }}
        aria-hidden="true"
      />
    </div>
  );
}

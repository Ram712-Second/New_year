import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ArrowRight, Star } from 'lucide-react';
import {
  fixEars,
  resetTeddy,
  rubEyes,
  setMouth,
  sneeze,
  stretch,
  tickle,
  wrongPawWave,
  yawn,
} from '../anim/TeddyAnimations';
import { rig, rigState, pokeInput, speech } from '../anim/rig';
import { PillButton, nextTickleLine } from '../components/UI';
import sound from '../audio/sound';
import greeting from '../config/greeting';
import { recordTickle } from '../state/memory';

const copy = greeting.scenes.waking;

const STARS = [
  { dx: 92, dy: -30, s: 20, c: '#FFE08A' },
  { dx: 128, dy: -66, s: 26, c: '#FFF5E9' },
  { dx: 64, dy: -86, s: 17, c: '#FFC7DA' },
  { dx: 150, dy: -14, s: 18, c: '#FFE08A' },
  { dx: 104, dy: 14, s: 15, c: '#E7DFFC' },
  { dx: 40, dy: -50, s: 18, c: '#FFE08A' },
  { dx: 136, dy: -104, s: 22, c: '#FFC7DA' },
];

export default function SceneWaking({ reduced, onNext }) {
  const scope = useRef(null);
  const lineA = useRef(null);
  const lineB = useRef(null);
  const achooRef = useRef(null);
  const starRefs = useRef([]);
  const btnRef = useRef(null);
  const busy = useRef(false);
  const ready = useRef(false);

  const { contextSafe } = useGSAP(
    () => {
      resetTeddy();
      rigState.awake = false;
      rigState.eyesOpen = false;
      setMouth('smile');

      const root3d = rig.root.current;
      const head = rig.head.current;
      const eyeL = rig.eyeL.current;
      const eyeR = rig.eyeR.current;

      gsap.set(root3d.position, { x: 0, y: -0.08, z: 0 });
      gsap.set(root3d.rotation, { x: 0.06, y: 0, z: 0.08 });
      gsap.set(head.rotation, { x: 0.14, z: 0.1, y: 0 });
      gsap.set([eyeL.scale, eyeR.scale], { y: 0.08 });
      gsap.set(rig.armL.current.rotation, { x: -0.4, z: 0.12 });
      gsap.set(rig.armR.current.rotation, { x: -0.4, z: -0.12 });
      gsap.set(rig.shadow.current.scale, { x: 0.001, y: 0.001, z: 0.001 });

      if (reduced) {
        gsap.set([eyeL.scale, eyeR.scale], { y: 1 });
        rigState.eyesOpen = true;
        rigState.awake = true;
        gsap.set(root3d.rotation, { x: 0, y: 0, z: 0 });
        gsap.set(head.rotation, { x: 0, y: 0, z: 0 });
        gsap.set(rig.armL.current.rotation, { x: 0, z: 0 });
        gsap.set(rig.armR.current.rotation, { x: 0, z: 0 });
        gsap.set([lineA.current, lineB.current, btnRef.current], { autoAlpha: 1, y: 0, scale: 1 });
        ready.current = true;
        return undefined;
      }

      gsap.set(lineA.current, { autoAlpha: 0, y: 14 });
      gsap.set(lineB.current, { autoAlpha: 0, y: 14 });
      gsap.set(btnRef.current, { autoAlpha: 0, y: 16, scale: 0.92 });
      gsap.set(achooRef.current, { autoAlpha: 0, scale: 0.4, rotation: -6 });
      gsap.set(starRefs.current, { autoAlpha: 0, x: 0, y: 0, scale: 0.3, rotation: 0 });

      const sneezeBurst = () => {
        const k = Math.min(1.15, Math.max(0.8, window.innerWidth / 370));
        starRefs.current.forEach((el, i) => {
          if (!el) return;
          const s = STARS[i % STARS.length];
          gsap.set(el, { autoAlpha: 1, x: 0, y: 0, scale: 0.4, rotation: 0 });
          gsap.to(el, {
            x: s.dx * k,
            y: s.dy * k,
            rotation: (i % 2 ? -1 : 1) * (120 + i * 26),
            scale: 1.05,
            duration: 0.95,
            ease: 'power2.out',
            overwrite: true,
          });
          gsap.to(el, { autoAlpha: 0, duration: 0.35, ease: 'power1.in', delay: 0.62, overwrite: false });
        });
        gsap.fromTo(
          achooRef.current,
          { autoAlpha: 0, scale: 0.4, y: 6, rotation: -8 },
          { autoAlpha: 1, scale: 1.08, y: -8, rotation: 8, duration: 0.28, ease: 'back.out(2)', overwrite: true }
        );
        gsap.to(achooRef.current, { autoAlpha: 0, y: -28, duration: 0.6, ease: 'power2.in', delay: 0.55, overwrite: false });
        sound.play('sneeze');
      };

      const tl = gsap.timeline({ defaults: { ease: 'power2.inOut' } });

      // 1 — one eye, then the other
      tl.to(head.rotation, { z: 0.15, x: 0.08, duration: 0.4, ease: 'back.out(1.4)' }, 0.08);
      tl.to(eyeL.scale, { y: 1, duration: 0.45, ease: 'back.out(2)' }, 0.32);
      tl.to(head.rotation, { z: -0.07, x: 0.02, duration: 0.45, ease: 'back.out(1.4)' }, 0.98);
      tl.to(eyeR.scale, { y: 1, duration: 0.45, ease: 'back.out(2)' }, 0.98);
      tl.to(root3d.position, { y: -0.06, duration: 0.3, ease: 'power2.out' }, 0.98);
      tl.call(() => { rigState.eyesOpen = true; }, null, 1.44);
      tl.call(() => { rigState.awake = true; }, null, 1.44);
      // “Ayyooo… njan urangi poyallo!”
      tl.call(() => {
        if (speech.say) speech.say(greeting.manglish.wakeUp, 'low');
      }, null, 1.5);

      // 2 — rub, stretch, yawn
      const dRub = rubEyes(tl, 1.4);
      const tStretch = 1.4 + dRub + 0.06;
      const dStretch = stretch(tl, tStretch);
      const tYawn = tStretch + dStretch + 0.05;
      tl.call(() => sound.play('yawn'), null, tYawn + 0.05);
      const dYawn = yawn(tl, tYawn);

      // 3 — sneeze
      const tSneeze = tYawn + dYawn + 0.08;
      const dSneeze = sneeze(tl, tSneeze, { onBurst: sneezeBurst });

      // 4 — “OH! Gouri, you're here?!”
      const tArrive = tSneeze + dSneeze + 0.02;
      tl.to(lineA.current, { autoAlpha: 1, y: 0, duration: 0.55, ease: 'back.out(1.6)' }, tArrive);
      tl.call(() => {
        setMouth('grin');
        sound.play('chime');
      }, null, tArrive + 0.05);
      tl.to(root3d.position, { y: 0.02, duration: 0.22, ease: 'power2.out' }, tArrive + 0.02);
      tl.to(root3d.position, { y: -0.08, duration: 0.34, ease: 'bounce.out' }, tArrive + 0.24);
      tl.to(head.rotation, { x: -0.08, z: 0.04, y: 0, duration: 0.35, ease: 'back.out(1.6)' }, tArrive + 0.02);
      tl.to(rig.earL.current.rotation, { z: -0.14, duration: 0.3, ease: 'back.out(2)' }, tArrive + 0.05);
      tl.to(rig.earR.current.rotation, { z: 0.14, duration: 0.3, ease: 'back.out(2)' }, tArrive + 0.05);
      tl.to(rig.earL.current.rotation, { z: 0, duration: 0.3, ease: 'power2.inOut' }, tArrive + 0.48);
      tl.to(rig.earR.current.rotation, { z: 0, duration: 0.3, ease: 'power2.inOut' }, tArrive + 0.48);
      tl.call(() => setMouth('smile'), null, tArrive + 0.6);

      // 5 — wrong-paw wave
      const tWave = tArrive + 0.66;
      const dWave = wrongPawWave(tl, tWave, { onSwitch: () => sound.play('tap') });

      // 6 — “Wait… let me fix my ears.”
      const tEars = tWave + dWave + 0.04;
      tl.to(lineA.current, { autoAlpha: 0, y: -12, duration: 0.28, ease: 'power2.in' }, tEars);
      tl.to(lineB.current, { autoAlpha: 1, y: 0, duration: 0.55, ease: 'back.out(1.6)' }, tEars + 0.12);
      // “Ente ears onnu adjust cheyyatte…”
      tl.call(() => {
        if (speech.say) speech.say(greeting.manglish.ears, 'low');
      }, null, tEars + 0.55);
      const tFix = tEars + 0.08;
      const dFix = fixEars(tl, tFix);

      // 7 — button
      const tBtn = tFix + dFix + 0.08;
      tl.to(btnRef.current, { autoAlpha: 1, y: 0, scale: 1, duration: 0.6, ease: 'back.out(1.7)' }, tBtn);
      tl.call(() => { ready.current = true; }, null, tBtn);

      return () => {
        gsap.killTweensOf([...starRefs.current, achooRef.current]);
      };
    },
    { scope, dependencies: [reduced] }
  );

  const poke = contextSafe(() => {
    if (reduced) {
      recordTickle();
      sound.play('giggle');
      if (speech.say) speech.say(nextTickleLine(), 'low');
      return;
    }
    if (!ready.current || busy.current) return;
    recordTickle();
    busy.current = true;
    sound.play('giggle');
    if (speech.say) speech.say(nextTickleLine(), 'low');
    const tl = gsap.timeline({
      onComplete: () => {
        busy.current = false;
      },
    });
    tickle(tl, 0);
    tl.call(() => sound.play('giggle'), null, 0.74);
  });

  useEffect(() => {
    pokeInput.onPoke = poke;
    return () => {
      pokeInput.onPoke = null;
    };
  });

  const next = () => {
    if (busy.current) return;
    sound.play('pop');
    onNext();
  };

  return (
    <div ref={scope} className="ui">
      <div className="copy copy--mid">
        <div className="swap" style={reduced ? { height: 'auto' } : undefined}>
          <h1
            ref={lineA}
            className="title"
            style={reduced ? { position: 'static', marginBottom: '10px' } : undefined}
          >
            {copy.arrived}
          </h1>
          <h1 ref={lineB} className="title" style={reduced ? { position: 'static' } : undefined}>
            {copy.ears}
          </h1>
        </div>
      </div>

      {!reduced && (
        <>
          <div className="pointer-events-none absolute left-[50%] top-[40%] z-[4]" aria-hidden="true">
            {STARS.map((s, i) => (
              <span
                key={i}
                ref={(el) => {
                  starRefs.current[i] = el;
                }}
                className="fx-item"
                style={{ color: s.c }}
              >
                <Star size={s.s} fill="currentColor" strokeWidth={1} />
              </span>
            ))}
          </div>
          <span
            ref={achooRef}
            className="pointer-events-none absolute left-[53%] top-[31%] z-[4] font-heading text-[1.4rem] font-semibold text-cream"
            style={{ textShadow: '0 2px 12px rgba(27,15,51,0.5)' }}
            aria-hidden="true"
          >
            {copy.sneeze}
          </span>
        </>
      )}

      <div className="bottom">
        <PillButton ref={btnRef} icon={ArrowRight} className="pulse-ring" onClick={next}>
          {copy.button}
        </PillButton>
      </div>
    </div>
  );
}

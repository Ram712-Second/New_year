import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ArrowRight } from 'lucide-react';
import {
  danceGroove,
  resetTeddy,
  setMouth,
  spinJump,
  tickle,
} from '../anim/TeddyAnimations';
import { rig, rigState, pokeInput, speech } from '../anim/rig';
import { fireworks } from '../components/Fireworks';
import { HiddenStar, PillButton, nextTickleLine } from '../components/UI';
import sound from '../audio/sound';
import greeting from '../config/greeting';
import { recordTickle } from '../state/memory';
import { getNewYearPhase } from '../utils/newYearTime';

const ny = greeting.scenes.newYear;
const BASE_Y = -0.14;
const BASE_SCALE = 0.88;

export default function SceneNewYear({ reduced, onNext }) {
  const scope = useRef(null);
  const eyebrowRef = useRef(null);
  const countRef = useRef(null);
  const titleRef = useRef(null);
  const msgRef = useRef(null);
  const btnRef = useRef(null);
  const busy = useRef(false);
  const ready = useRef(false);
  const loopTweens = useRef([]);
  const timers = useRef([]);

  // Date-aware eyebrow: "A little early, but…" / live "2027 in 3h 12m" / "Good evening!"
  const [now, setNow] = useState(() => new Date());
  const eyebrowLabel = getNewYearPhase(now).label;

  // If she's watching on New Year's Eve, midnight flips the greeting and lights up the sky.
  useEffect(() => {
    if (getNewYearPhase().phase !== 'countdown') return undefined;
    let flipped = false;
    const id = window.setInterval(() => {
      const next = new Date();
      const info = getNewYearPhase(next);
      setNow(next);
      if (info.phase !== 'countdown' && !flipped) {
        flipped = true;
        window.clearInterval(id);
        sound.play('chime');
        if (!reduced) {
          sound.play('firework');
          const fire = (fx, fy, delay, opts) => {
            timers.current.push(
              window.setTimeout(() => {
                if (fireworks.burst) fireworks.burst(window.innerWidth * fx, window.innerHeight * fy, opts);
              }, delay)
            );
          };
          fire(0.24, 0.12, 0, { count: 70, power: 3.8 });
          fire(0.76, 0.16, 280, { count: 70, power: 3.8 });
          fire(0.5, 0.2, 560, { count: 80, power: 4.2 });
          if (eyebrowRef.current) {
            gsap.fromTo(
              eyebrowRef.current,
              { scale: 1 },
              { scale: 1.2, duration: 0.28, yoyo: true, repeat: 1, ease: 'sine.inOut' }
            );
          }
        }
      }
    }, 500);
    return () => window.clearInterval(id);
  }, [reduced]);

  const { contextSafe } = useGSAP(
    () => {
      resetTeddy();
      rigState.awake = true;
      rigState.eyesOpen = true;
      setMouth('smile');

      const T = rig.root.current;
      const head = rig.head.current;
      const aL = rig.armL.current;
      const aR = rig.armR.current;
      const eL = rig.earL.current;
      const eR = rig.earR.current;

      gsap.set(T.position, { x: 0, y: BASE_Y, z: 0 });
      gsap.set(T.rotation, { x: 0, y: 0, z: 0 });
      gsap.set(T.scale, { x: BASE_SCALE, y: BASE_SCALE, z: BASE_SCALE });
      gsap.set(head.rotation, { x: 0, y: 0, z: 0 });

      if (reduced) {
        // static, calm tableau: slightly smaller teddy so the GOURI firework has clear sky
        gsap.set(T.position, { x: 0, y: -0.05, z: 0 });
        gsap.set(T.scale, { x: 0.74, y: 0.74, z: 0.74 });
        gsap.set(aL.rotation, { x: -0.2, y: 0, z: -2.25 });
        gsap.set(aR.rotation, { x: -0.2, y: 0, z: 2.25 });
        gsap.set(head.rotation, { z: 0.06 });
        setMouth('grin');
        gsap.set([eyebrowRef.current, titleRef.current, msgRef.current, btnRef.current], {
          autoAlpha: 1,
          y: 0,
          scale: 1,
        });
        ready.current = true;
        timers.current.push(
          window.setTimeout(() => {
            if (fireworks.textBurst) {
              fireworks.textBurst(ny.fireworksWord, {
                x: window.innerWidth / 2,
                y: window.innerHeight * 0.235,
                width: Math.min(window.innerWidth * 0.68, 420),
                instant: true,
                hold: 4000,
              });
            }
            if (speech.say) speech.say(greeting.manglish.firework, 'low');
          }, 450)
        );
        return () => {
          timers.current.forEach((t) => window.clearTimeout(t));
          timers.current = [];
          if (fireworks.clear) fireworks.clear();
        };
      }

      gsap.set(eyebrowRef.current, { autoAlpha: 0, y: 8 });
      gsap.set(countRef.current, { autoAlpha: 0, scale: 0.35 });
      gsap.set(titleRef.current, { autoAlpha: 0, y: 16, scale: 0.9 });
      gsap.set(msgRef.current, { autoAlpha: 0, y: 12 });
      gsap.set(btnRef.current, { autoAlpha: 0, y: 16, scale: 0.92 });

      const tl = gsap.timeline();

      // dance!
      const tDance = 0.35;
      const dDance = danceGroove(tl, tDance, { dur: 3.7, baseY: BASE_Y, baseScale: BASE_SCALE });

      // 3 · 2 · 1 in the sky before the fireworks
      [3, 2, 1].forEach((n, i) => {
        const t = 0.3 + i * 0.3;
        tl.call(() => {
          if (countRef.current) countRef.current.textContent = String(n);
          sound.play('count');
        }, null, t);
        tl.fromTo(
          countRef.current,
          { autoAlpha: 0, scale: 0.35, y: 10 },
          { autoAlpha: 1, scale: 1, y: 0, duration: 0.16, ease: 'back.out(2.4)' },
          t
        );
        tl.to(countRef.current, { autoAlpha: 0, scale: 1.45, duration: 0.14, ease: 'power2.in' }, t + 0.17);
      });

      // one firework spells her name
      tl.call(() => {
        if (fireworks.textBurst) {
          fireworks.textBurst(ny.fireworksWord, {
            x: window.innerWidth / 2,
            y: window.innerHeight * 0.17,
            width: Math.min(window.innerWidth * 0.8, 460),
          });
        }
        sound.play('firework');
      }, null, 1.3);
      // “Adipoli!” as the GOURI firework blooms
      tl.call(() => {
        if (speech.say) speech.say(greeting.manglish.firework, 'low');
      }, null, 1.95);

      // spin jump
      const tSpin = tDance + dDance + 0.12;
      const dSpin = spinJump(tl, tSpin, { baseY: BASE_Y, baseScale: BASE_SCALE });

      // headline
      const tTitle = 3.3;
      tl.call(() => sound.play('chime'), null, tTitle);
      tl.to(eyebrowRef.current, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power2.out' }, tTitle - 0.12);
      tl.to(titleRef.current, { autoAlpha: 1, y: 0, scale: 1, duration: 0.7, ease: 'back.out(1.6)' }, tTitle + 0.04);
      tl.to(msgRef.current, { autoAlpha: 1, y: 0, duration: 0.55, ease: 'power2.out' }, tTitle + 0.55);

      // button + ongoing groove
      const tBtn = Math.max(tSpin + dSpin + 0.15, tTitle + 1.25);
      tl.to(btnRef.current, { autoAlpha: 1, y: 0, scale: 1, duration: 0.55, ease: 'back.out(1.7)' }, tBtn);
      tl.call(() => {
        ready.current = true;
        // gentle looping groove while she watches the fireworks
        if (loopTweens.current.length) return;
        const mk = (target, vars) => {
          const tw = gsap.to(target, { ...vars, repeat: -1, yoyo: true, ease: 'sine.inOut' });
          loopTweens.current.push(tw);
        };
        mk(T.position, { y: BASE_Y + 0.1, duration: 0.3 });
        mk(T.rotation, { z: 0.07, duration: 0.62 });
        mk(head.rotation, { z: 0.09, duration: 0.62 });
        mk(aL.rotation, { z: 2.05, duration: 0.62 });
        mk(aR.rotation, { z: -2.05, duration: 0.62 });
        mk(eL.rotation, { z: 0.1, duration: 0.62 });
        mk(eR.rotation, { z: 0.1, duration: 0.62 });
      }, null, tBtn + 0.05);

      return () => {
        loopTweens.current.forEach((t) => t.kill());
        loopTweens.current = [];
        timers.current.forEach((t) => window.clearTimeout(t));
        timers.current = [];
        if (fireworks.clear) fireworks.clear();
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
    const wasRunning = loopTweens.current.map((t) => !t.paused());
    loopTweens.current.forEach((t) => t.pause());
    const aL = rig.armL.current;
    const aR = rig.armR.current;
    const tl = gsap.timeline({
      onComplete: () => {
        busy.current = false;
        loopTweens.current.forEach((t, i) => {
          if (wasRunning[i]) t.resume();
        });
      },
    });
    tickle(tl, 0, { baseScale: BASE_SCALE });
    tl.call(() => sound.play('giggle'), null, 0.74);
    // settle back into the dancing pose before the groove loop resumes
    if (aL) tl.to(aL.rotation, { z: -2.25, x: -0.2, duration: 0.3, ease: 'power2.out' }, 2.34);
    if (aR) tl.to(aR.rotation, { z: 2.25, x: -0.2, duration: 0.3, ease: 'power2.out' }, 2.34);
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
      {/* hidden star #3 — twinkling beside the moon */}
      <HiddenStar index={2} reduced={reduced} style={{ left: '78%', top: 'calc(var(--sat) + 54px)' }} />

      {/* 3 · 2 · 1 countdown digits before the fireworks */}
      <div ref={countRef} className="ny-count" aria-hidden="true" />

      <div className="copy copy--mid" style={reduced ? { marginTop: 4 } : undefined}>
        <p ref={eyebrowRef} className="eyebrow">
          {eyebrowLabel}
        </p>
        <h1 ref={titleRef} className="title title-xl">
          {ny.title}
        </h1>
      </div>

      <div className="bottom">
        <p ref={msgRef} className="body" style={{ maxWidth: '19rem' }}>
          {ny.message}
        </p>
        <PillButton ref={btnRef} className="pulse-ring" icon={ArrowRight} onClick={next}>
          {ny.button}
        </PillButton>
      </div>
    </div>
  );
}

import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { Coffee, Heart, RotateCcw, Star } from 'lucide-react';
import {
  holdHeart,
  openArms,
  resetTeddy,
  setMouth,
  tickle,
} from '../anim/TeddyAnimations';
import { rig, rigState, pokeInput, speech } from '../anim/rig';
import { FloatingHearts, PillButton, nextTickleLine } from '../components/UI';
import ScratchSeal from '../components/ScratchSeal';
import sound from '../audio/sound';
import greeting from '../config/greeting';
import { getMemory, recordTickle, updateMemory, useMemory } from '../state/memory';

const letter = greeting.scenes.letter;

function getLetterPose() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const aspect = w / Math.max(1, h);
  if (aspect > 1.15) {
    if (h < 560) return { scale: 0.55, y: 0.62, x: -2.35 };
    return { scale: 0.66, y: 0.9, x: 0 };
  }
  if (h < 700) return { scale: 0.48, y: 0.92, x: 0 };
  return { scale: 0.52, y: 0.85, x: 0 };
}

export default function SceneLetter({ reduced, onReplay }) {
  const scope = useRef(null);
  const cardRef = useRef(null);
  const lineRefs = useRef([]);
  const psRef = useRef(null);
  const hugWrapRef = useRef(null);
  const finalWrapRef = useRef(null);
  const finalCardRef = useRef(null);
  const againRef = useRef(null);
  const hugging = useRef(false);
  const busy = useRef(false);
  const pulse = useRef(null);
  const [heartsOn, setHeartsOn] = useState(false);
  const [finalOn, setFinalOn] = useState(false);
  const memory = useMemory();
  const starsFound = memory.stars.filter(Boolean).length;
  const allStars = starsFound >= 3;
  const manyHugs = useRef(getMemory().hugs >= 4).current;

  const pose = getLetterPose();

  const { contextSafe } = useGSAP(
    () => {
      resetTeddy();
      rigState.awake = true;
      rigState.eyesOpen = true;
      setMouth('smile');

      const T = rig.root.current;
      const head = rig.head.current;
      const heart = rig.heart.current;

      // small teddy at the top, holding the heart-shaped letter
      gsap.set(T.position, { x: pose.x, y: pose.y, z: 0 });
      gsap.set(T.rotation, { x: 0, y: 0, z: 0 });
      gsap.set(T.scale, { x: pose.scale, y: pose.scale, z: pose.scale });
      gsap.set(head.rotation, { x: 0.05, y: 0, z: 0.05 });
      gsap.set(rig.armL.current.rotation, { x: -1.05, y: 0, z: 0.78 });
      gsap.set(rig.armR.current.rotation, { x: -1.05, y: 0, z: -0.7 });
      if (heart) gsap.set(heart.scale, { x: 1, y: 1, z: 1 });

      gsap.set(finalWrapRef.current, { autoAlpha: 0 });
      gsap.set(finalCardRef.current, { y: 0, scale: 1, opacity: 1 });
      gsap.set(againRef.current, { opacity: 1, y: 0 });

      if (reduced) {
        gsap.set(cardRef.current, { autoAlpha: 1, y: 0 });
        gsap.set(lineRefs.current, { autoAlpha: 1, y: 0 });
        gsap.set(psRef.current, { autoAlpha: 1, y: 0 });
        gsap.set(hugWrapRef.current, { autoAlpha: 1, y: 0, scale: 1 });
        if (manyHugs && speech.say) speech.say(greeting.memory.moreHugs, 'letter');
        return undefined;
      }

      gsap.set(cardRef.current, { autoAlpha: 0, y: 26 });
      gsap.set(lineRefs.current, { autoAlpha: 0, y: 10 });
      gsap.set(psRef.current, { autoAlpha: 0, y: 10 });
      gsap.set(hugWrapRef.current, { autoAlpha: 0, y: 14, scale: 0.94 });

      const tl = gsap.timeline();
      tl.to(cardRef.current, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power3.out' }, 0.15);
      lineRefs.current.forEach((el, i) => {
        tl.to(el, { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power2.out' }, 0.75 + i * 0.62);
      });
      tl.call(() => sound.play('chime'), null, 0.72);
      tl.call(() => sound.play('tap'), null, 0.75 + 2 * 0.62);
      // playful P.S. appears after the letter
      tl.to(psRef.current, { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power2.out' }, 4.36);
      tl.to(hugWrapRef.current, { autoAlpha: 1, y: 0, scale: 1, duration: 0.55, ease: 'back.out(1.7)' }, 4.88);
      // after many hugs: “Iniyum oru hug?”
      if (manyHugs) {
        tl.call(() => {
          if (speech.say) speech.say(greeting.memory.moreHugs, 'letter');
        }, null, 1.35);
      }

      // gentle heart pulse while waiting
      if (heart) {
        pulse.current = gsap.to(heart.scale, {
          x: 1.09,
          y: 1.09,
          z: 1.09,
          duration: 0.95,
          yoyo: true,
          repeat: -1,
          ease: 'sine.inOut',
          delay: 0.5,
        });
      }

      return () => {
        if (pulse.current) pulse.current.kill();
      };
    },
    { scope, dependencies: [reduced] }
  );

  const startHug = contextSafe(() => {
    if (hugging.current) return;
    hugging.current = true;
    updateMemory((m) => ({ hugs: m.hugs + 1 }));
    if (pulse.current) {
      pulse.current.kill();
      pulse.current = null;
    }

    const T = rig.root.current;
    const head = rig.head.current;
    const eL = rig.eyeL.current;
    const eR = rig.eyeR.current;
    const heart = rig.heart.current;
    const aL = rig.armL.current;
    const aR = rig.armR.current;

    if (reduced) {
      gsap.set([cardRef.current, hugWrapRef.current], { autoAlpha: 0 });
      if (heart) gsap.set(heart.scale, { x: 0.001, y: 0.001, z: 0.001 });
      gsap.set(rig.shadow.current.scale, { x: 0.001, y: 0.001, z: 0.001 });
      gsap.set(T.position, { x: 0, y: -0.42, z: 0.5 });
      gsap.set(T.scale, { x: 2.05, y: 2.05, z: 2.05 });
      gsap.set(T.rotation, { x: 0.02, y: 0, z: 0 });
      gsap.set(aL.rotation, { x: 0.12, y: 0, z: -1.98 });
      gsap.set(aR.rotation, { x: 0.12, y: 0, z: 1.98 });
      gsap.set(head.rotation, { x: 0.06, y: 0, z: 0.07 });
      rigState.eyesOpen = false;
      gsap.set([eL.scale, eR.scale], { y: 0.08 });
      gsap.set([rig.blushL.current.scale, rig.blushR.current.scale], { x: 1.25, y: 0.85, z: 0.3 });
      sound.play('hug');
      setHeartsOn(true);
      setFinalOn(true);
      gsap.set(finalWrapRef.current, { autoAlpha: 1 });
      return;
    }

    const tl = gsap.timeline();
    tl.to(cardRef.current, { autoAlpha: 0, y: 26, duration: 0.42, ease: 'power2.in' }, 0);
    tl.to(hugWrapRef.current, { autoAlpha: 0, y: 14, duration: 0.32, ease: 'power2.in' }, 0);
    if (heart) tl.to(heart.scale, { x: 0.001, y: 0.001, z: 0.001, duration: 0.35, ease: 'power2.in' }, 0.08);
    tl.to(rig.shadow.current.scale, { x: 0.001, y: 0.001, z: 0.001, duration: 0.7, ease: 'power2.in' }, 0.3);
    openArms(tl, 0.22, { dur: 0.78, ease: 'back.out(1.5)' });

    // comes forward until he fills the screen
    tl.to(T.scale, { x: 2.05, y: 2.05, z: 2.05, duration: 1.5, ease: 'power3.inOut' }, 0.42);
    tl.to(T.position, { x: 0, y: -0.42, z: 0.5, duration: 1.5, ease: 'power3.inOut' }, 0.42);
    tl.to(T.rotation, { x: 0.02, y: 0, z: 0, duration: 0.9, ease: 'power2.inOut' }, 0.42);
    tl.to(head.rotation, { x: 0.06, y: 0, z: 0.07, duration: 0.8, ease: 'power2.inOut' }, 0.55);

    // closes his eyes
    tl.call(() => {
      rigState.eyesOpen = false;
    }, null, 1.02);
    tl.to([eL.scale, eR.scale], { y: 0.08, duration: 0.42, ease: 'power2.inOut' }, 1.02);
    tl.to(
      [rig.blushL.current.scale, rig.blushR.current.scale],
      { x: 1.25, y: 0.85, z: 0.3, duration: 0.5, ease: 'back.out(1.6)' },
      1.08
    );

    // hearts float up
    tl.call(() => {
      setHeartsOn(true);
      sound.play('hug');
    }, null, 1.12);

    // a warm little squeeze
    tl.to(T.scale, { x: 2.1, y: 2.0, z: 2.1, duration: 0.42, ease: 'sine.inOut', yoyo: true, repeat: 1 }, 1.92);

    // final message
    tl.call(() => setFinalOn(true), null, 2.2);
    tl.to(finalWrapRef.current, { autoAlpha: 1, duration: 0.7, ease: 'power2.out' }, 2.2);
    tl.fromTo(
      finalCardRef.current,
      { y: 26, scale: 0.9, opacity: 0 },
      { y: 0, scale: 1, opacity: 1, duration: 0.7, ease: 'back.out(1.5)' },
      2.34
    );
    tl.fromTo(againRef.current, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out' }, 2.95);
  });

  const poke = contextSafe(() => {
    if (reduced) {
      recordTickle();
      sound.play('giggle');
      if (speech.say) speech.say(nextTickleLine(), 'letter');
      return;
    }
    if (hugging.current || busy.current) return;
    recordTickle();
    busy.current = true;
    sound.play('giggle');
    if (speech.say) speech.say(nextTickleLine(), 'letter');
    const tl = gsap.timeline({
      onComplete: () => {
        busy.current = false;
      },
    });
    tickle(tl, 0, { baseScale: pose.scale });
    tl.call(() => sound.play('giggle'), null, 0.74);
    // take the heart back into both paws
    holdHeart(tl, 2.24, { dur: 0.45 });
  });

  useEffect(() => {
    pokeInput.onPoke = poke;
    return () => {
      pokeInput.onPoke = null;
    };
  });

  const handleHug = () => {
    sound.play('tap');
    startHug();
  };

  const handleReplay = () => {
    sound.play('pop');
    onReplay();
  };

  return (
    <div ref={scope} className="ui">
      {/* the letter card */}
      <div ref={cardRef} className="letter-card">
        {/* scratch-off heart seal — scratch the pink foil to reveal a tiny secret */}
        <ScratchSeal />
        {letter.lines.map((line, i) => (
          <p
            key={i}
            ref={(el) => {
              lineRefs.current[i] = el;
            }}
            className={`letter-line ${i === 0 ? 'letter-hey' : ''} ${i === letter.lines.length - 1 ? 'letter-sign' : ''}`}
          >
            {i === 0 && (
              <Heart size={15} fill="#F0709A" color="#F0709A" strokeWidth={0} style={{ flexShrink: 0 }} aria-hidden="true" />
            )}
            <span>{line}</span>
          </p>
        ))}
        <p ref={psRef} className="letter-line letter-ps">
          <span className="letter-ps-tag">P.S.</span> {letter.ps}
          <Coffee size={13} strokeWidth={2.3} className="letter-ps-icon" aria-hidden="true" />
        </p>
      </div>

      <div ref={hugWrapRef} className="letter-btn-wrap">
        <PillButton className="btn-plum" icon={Heart} onClick={handleHug}>
          {letter.button}
        </PillButton>
      </div>

      <FloatingHearts active={heartsOn} reduced={reduced} />

      {/* final message after the hug */}
      <div
        ref={finalWrapRef}
        className="absolute inset-0 z-[8]"
        style={{ pointerEvents: finalOn ? 'auto' : 'none' }}
      >
        <div className="final-scrim" />
        <div className="final-center">
          <div ref={finalCardRef} className="final-card">
            <div className="mb-3 flex justify-center text-[#F0709A]">
              <Heart size={30} fill="currentColor" strokeWidth={0} />
            </div>
            <p className="font-heading text-[clamp(1.12rem,4.6vw,1.5rem)] font-semibold leading-snug text-[#59435F]">
              {greeting.hug.finalMessage}
            </p>
            {allStars && (
              <div className="star-reward">
                <div className="star-reward-title">
                  <Star size={13} fill="currentColor" strokeWidth={0} aria-hidden="true" />
                  <span>{greeting.stars.rewardTitle}</span>
                </div>
                <p>{greeting.stars.rewardLine}</p>
              </div>
            )}
            <p className="hug-stamp">
              {`Hug #${Math.max(1, memory.hugs)} · Visit #${memory.visits}${
                starsFound > 0 ? ` · ★ ${starsFound}/3` : ''
              }`}
            </p>
            <button ref={againRef} type="button" className="btn btn-plum mt-4" onClick={handleReplay}>
              <RotateCcw size={18} strokeWidth={2.5} aria-hidden="true" />
              <span>{greeting.hug.again}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

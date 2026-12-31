import React, { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { FastForward, Sparkles } from 'lucide-react';
import { resetTeddy, setMouth } from '../anim/TeddyAnimations';
import { rig, rigState, speech } from '../anim/rig';
import { HiddenStar, PillButton } from '../components/UI';
import sound from '../audio/sound';
import greeting from '../config/greeting';
import { wasReturning } from '../state/memory';

const copy = greeting.scenes.sleeping;

export default function SceneSleeping({ reduced, onNext, onSkip }) {
  const scope = useRef(null);
  const titleRef = useRef(null);
  const btnRef = useRef(null);
  const skipRef = useRef(null);
  const busy = useRef(false);

  useGSAP(
    () => {
      resetTeddy();
      rigState.awake = false;
      rigState.eyesOpen = false;
      setMouth('smile');

      const root3d = rig.root.current;
      // curled up on the cloud bed, eyes closed
      gsap.set(root3d.position, { x: 0, y: -0.08, z: 0 });
      gsap.set(root3d.rotation, { x: 0.1, y: 0.03, z: 0.12 });
      gsap.set(rig.head.current.rotation, { x: 0.1, y: 0.06, z: 0.13 });
      gsap.set([rig.eyeL.current.scale, rig.eyeR.current.scale], { y: 0.08 });
      gsap.set(rig.armL.current.rotation, { z: 0.12, x: -0.4 });
      gsap.set(rig.armR.current.rotation, { z: -0.12, x: -0.4 });
      gsap.set(rig.shadow.current.scale, { x: 0.001, y: 0.001, z: 0.001 });

      if (reduced) {
        gsap.set([titleRef.current, btnRef.current, skipRef.current].filter(Boolean), {
          autoAlpha: 1,
          y: 0,
          scale: 1,
        });
        if (wasReturning && speech.say) speech.say(greeting.memory.welcomeBack, 'low');
        return;
      }

      if (skipRef.current) gsap.set(skipRef.current, { autoAlpha: 0, y: 14, scale: 0.94 });

      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.fromTo(titleRef.current, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.9 }, 0.25).fromTo(
        [skipRef.current, btnRef.current].filter(Boolean),
        { autoAlpha: 0, y: 16, scale: 0.92 },
        { autoAlpha: 1, y: 0, scale: 1, duration: 0.6, ease: 'back.out(1.7)' },
        0.8
      );

      // returning visitor: teddy mumbles in his sleep that he remembers her
      if (wasReturning) {
        tl.call(() => {
          if (speech.say) speech.say(greeting.memory.welcomeBack, 'low');
        }, null, 1.0);
      }

      // sleepy sway
      gsap.to(root3d.rotation, { z: 0.15, duration: 2.8, yoyo: true, repeat: -1, ease: 'sine.inOut' });
      gsap.to(rig.head.current.rotation, { z: 0.16, duration: 2.8, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    },
    { scope, dependencies: [reduced] }
  );

  const wake = () => {
    if (busy.current) return;
    busy.current = true;
    sound.unlock();
    sound.startMusic();
    sound.play('pop');
    onNext();
  };

  const skip = () => {
    if (busy.current) return;
    busy.current = true;
    sound.unlock();
    sound.play('pop');
    if (onSkip) onSkip();
    else onNext();
  };

  return (
    <div ref={scope} className="ui">
      <div className="copy copy--mid">
        <h1 ref={titleRef} className="title">
          {copy.title}
        </h1>
      </div>

      {/* floating zzz above the sleeping teddy */}
      {!reduced && (
        <div className="pointer-events-none absolute left-[62%] top-[26%] z-[4]" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="absolute left-0 top-0 font-heading font-semibold text-cream/90"
              style={{
                fontSize: `${16 + i * 5}px`,
                textShadow: '0 2px 10px rgba(27,15,51,0.5)',
                animation: `zzzFloat 3.3s ease-out ${i * 1.05}s infinite`,
              }}
            >
              z
            </span>
          ))}
        </div>
      )}

      {/* hidden star #1 — resting on the cloud bed */}
      <HiddenStar index={0} reduced={reduced} style={{ left: '27%', top: '74%' }} />

      <div className="bottom">
        {wasReturning && (
          <PillButton ref={skipRef} className="btn-skip" icon={FastForward} onClick={skip}>
            {greeting.memory.skip}
          </PillButton>
        )}
        <PillButton ref={btnRef} className="pulse-ring" icon={Sparkles} onClick={wake}>
          {copy.button}
        </PillButton>
      </div>
    </div>
  );
}

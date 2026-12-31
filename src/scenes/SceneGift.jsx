import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { Gift } from 'lucide-react';
import { EASE, present, resetTeddy, setMouth } from '../anim/TeddyAnimations';
import { resetGiftBox, GIFT_REST } from '../anim/GiftAnimations';
import { giftInput, giftRig, rig, rigState, speech } from '../anim/rig';
import { HiddenStar, PillButton } from '../components/UI';
import sound from '../audio/sound';
import greeting from '../config/greeting';

const copy = greeting.scenes.gift;

const X_START = -3.7;
const X_END = -0.42;
const CARRY_AX = 0.56;
const CARRY_AY = -0.36;
const CARRY_AZ = 0.56;
const WALK = 2.05;
const STEPS = 5;

export default function SceneGift({ reduced, onNext }) {
  const scope = useRef(null);
  const tapBtn = useRef(null);
  const busy = useRef(false);
  const armed = useRef(false);
  const tapRef = useRef(null);

  useEffect(() => {
    giftInput.onTap = () => {
      if (tapRef.current) tapRef.current();
    };
    giftInput.armed = false;
    if (reduced) {
      // calm path: the gift is tappable right away (no timeline callbacks to arm it)
      armed.current = true;
      giftInput.armed = true;
    }
    return () => {
      giftInput.armed = false;
      if (giftInput.onTap) giftInput.onTap = null;
    };
  }, [reduced]);

  const { contextSafe } = useGSAP(
    () => {
      resetTeddy();
      resetGiftBox();
      rigState.awake = true;
      rigState.eyesOpen = true;
      setMouth('smile');

      const T = rig.root.current;
      const G = giftRig.root.current;
      const aL = rig.armL.current;
      const aR = rig.armR.current;
      const head = rig.head.current;
      const eL = rig.earL.current;
      const eR = rig.earR.current;

      if (reduced) {
        gsap.set(T.position, { x: X_END, y: 0, z: 0 });
        gsap.set(T.rotation, { x: 0, y: 0, z: 0 });
        gsap.set(aL.rotation, { x: 0.32, y: 0, z: 0.3 });
        gsap.set(aR.rotation, { x: 0.78, y: 0, z: 1.92 });
        gsap.set(head.rotation, { x: -0.04, y: 0, z: -0.08 });
        gsap.set(tapBtn.current, { autoAlpha: 1, y: 0, scale: 1 });
        armed.current = true;
        giftInput.armed = true;
        if (speech.say) speech.say(greeting.manglish.gift, 'top');
        return undefined;
      }

      gsap.set(tapBtn.current, { autoAlpha: 0, y: 16, scale: 0.92 });

      // carrying pose
      gsap.set(T.position, { x: X_START, y: 0.08, z: 0 });
      gsap.set(T.rotation, { x: 0, y: 0, z: 0 });
      gsap.set(aL.rotation, { x: -1.05, y: 0, z: 0.78 });
      gsap.set(aR.rotation, { x: -1.05, y: 0, z: -0.7 });
      gsap.set(head.rotation, { x: -0.04, y: 0.08, z: 0.06 });
      gsap.set(G.position, { x: X_START + CARRY_AX, y: 0.08 + CARRY_AY, z: CARRY_AZ });
      gsap.set(G.rotation, { x: 0, y: 0, z: 0 });
      // no floor shadow while the box is in the air
      gsap.set(giftRig.shadow.current.scale, { x: 0.001, y: 0.001, z: 0.001 });

      const tl = gsap.timeline();

      // 1 — waddle in with the huge box
      tl.to(T.position, { x: X_END, duration: WALK, ease: 'power1.inOut' }, 0);
      tl.to(G.position, { x: X_END + CARRY_AX, duration: WALK, ease: 'power1.inOut' }, 0);
      const stepDur = WALK / STEPS;
      for (let i = 0; i < STEPS; i += 1) {
        const s = i * stepDur + 0.05;
        const up = stepDur * 0.44;
        const down = stepDur * 0.5;
        tl.to(T.position, { y: 0.17, duration: up, ease: 'sine.out' }, s);
        tl.to(T.position, { y: 0.08, duration: down, ease: 'sine.in' }, s + up);
        tl.to(G.position, { y: 0.08 + CARRY_AY + 0.07, duration: up, ease: 'sine.out' }, s + 0.03);
        tl.to(G.position, { y: 0.08 + CARRY_AY, duration: down, ease: 'sine.in' }, s + 0.03 + up);
        tl.to(T.rotation, { z: i % 2 === 0 ? 0.055 : -0.055, duration: stepDur * 0.46, ease: 'sine.inOut' }, s);
        tl.to(T.rotation, { z: i % 2 === 0 ? -0.02 : 0.02, duration: stepDur * 0.46, ease: 'sine.inOut' }, s + stepDur * 0.48);
        tl.to(G.rotation, { z: i % 2 === 0 ? -0.055 : 0.055, duration: stepDur * 0.46, ease: 'sine.inOut' }, s + 0.04);
        tl.to(G.rotation, { z: i % 2 === 0 ? 0.03 : -0.03, duration: stepDur * 0.46, ease: 'sine.inOut' }, s + 0.04 + stepDur * 0.48);
        tl.to(head.rotation, { z: i % 2 === 0 ? -0.05 : 0.08, duration: stepDur * 0.9, ease: 'sine.inOut' }, s);
        tl.to(eL.rotation, { x: i % 2 === 0 ? -0.08 : 0.06, duration: stepDur * 0.9, ease: 'sine.inOut' }, s);
        tl.to(eR.rotation, { x: i % 2 === 0 ? 0.06 : -0.08, duration: stepDur * 0.9, ease: 'sine.inOut' }, s);
        tl.call(() => sound.play('step'), null, s + stepDur * 0.44);
      }

      // 2 — wobble!
      const tWob = WALK + 0.02;
      tl.call(() => {
        sound.play('boing');
        setMouth('o');
      }, null, tWob);
      const wob = [
        [0.16, 0.17, -0.45],
        [-0.15, 0.2, -0.49],
        [0.11, 0.19, -0.53],
        [-0.07, 0.17, -0.56],
        [0, 0.16, -0.57],
      ];
      let wt = tWob;
      wob.forEach(([r, d, tx], i) => {
        tl.to(T.rotation, { z: r, duration: d, ease: i === 0 ? 'power2.out' : 'sine.inOut' }, wt);
        tl.to(T.position, { x: tx, duration: d, ease: 'sine.inOut' }, wt);
        tl.to(G.rotation, { z: -r * 0.78, duration: d, ease: 'sine.inOut' }, wt);
        tl.to(G.position, { x: tx + CARRY_AX, duration: d, ease: 'sine.inOut' }, wt);
        tl.to(G.position, { y: 0.08 + CARRY_AY + (i % 2 === 0 ? 0.085 : 0.03), duration: d * 0.5, ease: 'sine.inOut' }, wt);
        tl.to(G.position, { y: 0.08 + CARRY_AY, duration: d * 0.5, ease: 'sine.inOut' }, wt + d * 0.5);
        wt += d;
      });
      // arms let go and windmill
      tl.to(aL.rotation, { z: -1.45, x: -0.9, duration: 0.16, ease: 'back.out(1.7)' }, tWob + 0.06);
      tl.to(aR.rotation, { z: 1.55, x: -0.9, duration: 0.16, ease: 'back.out(1.7)' }, tWob + 0.12);
      tl.to(aL.rotation, { z: -0.7, duration: 0.18, ease: 'sine.inOut' }, tWob + 0.3);
      tl.to(aR.rotation, { z: 0.8, duration: 0.18, ease: 'sine.inOut' }, tWob + 0.38);
      tl.to(aL.rotation, { z: -1.35, duration: 0.18, ease: 'sine.inOut' }, tWob + 0.52);
      tl.to(aR.rotation, { z: 1.4, duration: 0.18, ease: 'sine.inOut' }, tWob + 0.6);
      tl.to(T.rotation, { x: -0.05, duration: 0.2, ease: 'sine.inOut', yoyo: true, repeat: 1 }, tWob + 0.1);
      tl.to(head.rotation, { z: -0.14, x: 0.04, y: 0.12, duration: 0.18, ease: 'sine.inOut' }, tWob + 0.02);
      tl.to(head.rotation, { z: 0.13, duration: 0.2, ease: 'sine.inOut' }, tWob + 0.2);
      tl.to(head.rotation, { z: -0.08, duration: 0.2, ease: 'sine.inOut' }, tWob + 0.4);
      tl.to(head.rotation, { z: 0, duration: 0.18, ease: 'sine.inOut' }, tWob + 0.62);

      // 3 — the box slips and lands in front of him
      const tDrop = wt + 0.04;
      tl.to(G.position, { x: GIFT_REST.x, y: GIFT_REST.y, z: GIFT_REST.z, duration: 0.3, ease: 'power2.in' }, tDrop);
      tl.to(G.rotation, { z: 0.24, duration: 0.3, ease: 'power1.in' }, tDrop);
      tl.to(giftRig.shadow.current.scale, { x: 1, y: 1, z: 1, duration: 0.18, ease: 'power2.out' }, tDrop + 0.24);
      tl.call(() => sound.play('thud'), null, tDrop + 0.3);
      tl.to(G.scale, { x: 1.1, y: 0.84, z: 1.1, duration: 0.09, ease: 'power2.out' }, tDrop + 0.3);
      tl.to(G.scale, { x: 1, y: 1, z: 1, duration: 0.58, ease: 'elastic.out(1, 0.45)' }, tDrop + 0.4);
      tl.to(G.rotation, { z: 0, duration: 0.44, ease: 'back.out(1.7)' }, tDrop + 0.42);

      // teddy: oops! straighten up, look at the box
      tl.to(T.rotation, { z: 0, x: 0, duration: 0.44, ease: 'back.out(1.6)' }, tDrop + 0.12);
      tl.to(T.position, { x: X_END, y: 0, duration: 0.5, ease: 'power2.out' }, tDrop + 0.28);
      tl.to(aL.rotation, { x: -0.92, z: -0.98, duration: 0.34, ease: 'back.out(1.7)' }, tDrop + 0.08);
      tl.to(aR.rotation, { x: -0.92, z: 0.98, duration: 0.34, ease: 'back.out(1.7)' }, tDrop + 0.08);
      tl.to(head.rotation, { x: 0.22, y: 0.28, z: 0, duration: 0.36, ease: EASE.inOut }, tDrop + 0.12);
      tl.to([eL.rotation, eR.rotation], { x: 0, z: 0, duration: 0.3, ease: EASE.inOut }, tDrop + 0.3);
      tl.to(head.rotation, { x: 0.03, y: 0, z: 0, duration: 0.38, ease: EASE.inOut }, tDrop + 0.78);
      tl.call(() => setMouth('smile'), null, tDrop + 0.84);

      // 4 — presents it proudly
      const tShow = tDrop + 1.12;
      present(tl, tShow, 'R', { baseY: 0 });
      tl.call(() => {
        setMouth('grin');
        sound.play('pop');
      }, null, tShow + 0.04);
      // “Ithu ninakku aanu, kutta!”
      tl.call(() => {
        if (speech.say) speech.say(greeting.manglish.gift, 'top');
      }, null, tShow + 0.32);
      tl.call(() => setMouth('smile'), null, tShow + 0.78);

      // 5 — invitation
      const tBtn = tShow + 0.9;
      tl.to(tapBtn.current, { autoAlpha: 1, y: 0, scale: 1, duration: 0.55, ease: 'back.out(1.7)' }, tBtn);
      tl.call(() => {
        armed.current = true;
        giftInput.armed = true;
      }, null, tBtn + 0.08);

      // proud little head-bob while waiting
      gsap.to(head.rotation, {
        z: -0.04,
        duration: 1.7,
        yoyo: true,
        repeat: -1,
        ease: 'sine.inOut',
        delay: tBtn + 0.5,
      });

      return undefined;
    },
    { scope, dependencies: [reduced] }
  );

  const handleGiftTap = contextSafe(() => {
    if (!armed.current || busy.current) return;
    busy.current = true;
    sound.play('tap');
    onNext();
  });
  tapRef.current = handleGiftTap;

  return (
    <div ref={scope} className="ui">
      {/* hidden star #2 — drifting above the gift box */}
      <HiddenStar index={1} reduced={reduced} style={{ left: '79%', top: '41%' }} />

      <div className="bottom">
        <PillButton ref={tapBtn} className="pulse-ring" icon={Gift} onClick={() => tapRef.current && tapRef.current()}>
          {copy.hint}
        </PillButton>
      </div>
    </div>
  );
}

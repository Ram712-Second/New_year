import gsap from 'gsap';
import { giftRig } from './rig';
import { GIFT_ORIGIN } from '../utils/stage';

const G = (key) => {
  const ref = giftRig[key];
  return ref ? ref.current : null;
};

export const GIFT_REST = GIFT_ORIGIN;

/** Put the box back to its untouched, closed, resting state. */
export function resetGiftBox() {
  const root = G('root');
  if (!root) return;
  gsap.set(root.position, GIFT_REST);
  gsap.set(root.rotation, { x: 0, y: 0, z: 0 });
  gsap.set(root.scale, { x: 1, y: 1, z: 1 });

  const lid = G('lid');
  if (lid) gsap.set(lid.rotation, { x: 0 });

  const bow = G('bow');
  if (bow) {
    gsap.set(bow.position, { x: 0, y: 0.24, z: 0.635 });
    gsap.set(bow.rotation, { x: 0, y: 0, z: 0 });
    gsap.set(bow.scale, { x: 1, y: 1, z: 1 });
  }
  const bowL = G('bowL');
  if (bowL) {
    gsap.set(bowL.position, { x: -0.21, y: 0.09, z: 0.01 });
    gsap.set(bowL.rotation, { x: 0, y: 0.55, z: 0.5 });
    gsap.set(bowL.scale, { x: 1.12, y: 0.82, z: 1 });
  }
  const bowR = G('bowR');
  if (bowR) {
    gsap.set(bowR.position, { x: 0.21, y: 0.09, z: 0.01 });
    gsap.set(bowR.rotation, { x: 0, y: -0.55, z: -0.5 });
    gsap.set(bowR.scale, { x: 1.12, y: 0.82, z: 1 });
  }
  const knot = G('knot');
  if (knot) gsap.set(knot.scale, { x: 1, y: 1, z: 1 });
  ['bandV', 'bandH', 'lidBandV', 'lidBandH'].forEach((k) => {
    const o = G(k);
    if (o) gsap.set(o.scale, { x: 1, y: 1, z: 1 });
  });
  const glow = G('glow');
  if (glow) gsap.set(glow.scale, { x: 0.001, y: 0.001, z: 0.001 });
  const tag = G('tag');
  if (tag) gsap.set(tag.scale, { x: 1, y: 1, z: 1 });
  const shadow = G('shadow');
  if (shadow) gsap.set(shadow.scale, { x: 1, y: 1, z: 1 });
}

/** Little “bonk” bounce for the lid when the first tap does nothing. */
export function bounceLid(tl, at) {
  const lid = G('lid');
  const root = G('root');
  if (!lid || !root) return tl;
  const t = gsap.timeline();
  t.to(lid.rotation, { x: -0.2, duration: 0.1, ease: 'power2.out' }, 0);
  t.to(lid.rotation, { x: 0, duration: 0.42, ease: 'bounce.out' }, 0.1);
  t.to(root.scale, { x: 1.03, y: 0.965, z: 1.03, duration: 0.08, ease: 'sine.out' }, 0);
  t.to(root.scale, { x: 1, y: 1, z: 1, duration: 0.32, ease: 'elastic.out(1, 0.5)' }, 0.08);
  tl.add(t, at);
  return tl;
}

/** Box rattles in place. */
export function shakeGift(tl, at, { baseY = GIFT_REST.y, dur = 0.8 } = {}) {
  const root = G('root');
  const bow = G('bow');
  const lid = G('lid');
  if (!root || !bow) return tl;
  const t = gsap.timeline();
  const step = dur / 7;
  const rot = [0.07, -0.085, 0.075, -0.06, 0.045, -0.03, 0];
  const lift = [0.06, 0.015, 0.07, 0.02, 0.05, 0.015, 0];
  rot.forEach((r, i) => {
    t.to(root.rotation, { z: r, duration: step * 0.92, ease: 'sine.inOut' }, i * step);
    t.to(root.position, { y: baseY + lift[i], duration: step * 0.92, ease: 'sine.inOut' }, i * step);
    t.to(bow.rotation, { z: -r * 1.9, duration: step * 0.92, ease: 'sine.inOut' }, i * step);
  });
  // quick squash at the start
  t.to(root.scale, { x: 1.03, y: 0.96, z: 1.03, duration: 0.09, ease: 'sine.out' }, 0);
  t.to(root.scale, { x: 1, y: 1, z: 1, duration: 0.28, ease: 'elastic.out(1, 0.55)' }, 0.09);
  if (lid) {
    t.to(lid.rotation, { x: -0.06, duration: 0.12, ease: 'sine.inOut' }, 0.1);
    t.to(lid.rotation, { x: 0.02, duration: 0.12, ease: 'sine.inOut' }, 0.22);
    t.to(lid.rotation, { x: 0, duration: 0.2, ease: 'sine.inOut' }, 0.44);
  }
  tl.add(t, at);
  return tl;
}

/** Ribbon bands slip away and the bow pops off. */
export function untieRibbon(tl, at) {
  const bowL = G('bowL');
  const bowR = G('bowR');
  const knot = G('knot');
  const bandV = G('bandV');
  const bandH = G('bandH');
  const lidBandV = G('lidBandV');
  const lidBandH = G('lidBandH');
  if (!bowL || !bowR) return tl;
  const t = gsap.timeline();
  if (bandV) t.to(bandV.scale, { x: 0.001, duration: 0.32, ease: 'power2.in' }, 0.04);
  if (lidBandV) t.to(lidBandV.scale, { x: 0.001, duration: 0.32, ease: 'power2.in' }, 0.08);
  if (bandH) t.to(bandH.scale, { z: 0.001, duration: 0.32, ease: 'power2.in' }, 0.14);
  if (lidBandH) t.to(lidBandH.scale, { z: 0.001, duration: 0.32, ease: 'power2.in' }, 0.18);

  t.to(bowL.position, { x: -0.5, y: 0.9, z: 0.12, duration: 0.64, ease: 'power2.out' }, 0);
  t.to(bowL.rotation, { z: 1.9, y: 0.1, duration: 0.64, ease: 'power2.out' }, 0);
  t.to(bowL.scale, { x: 0.3, y: 0.22, z: 0.3, duration: 0.64, ease: 'power2.in' }, 0);
  t.to(bowR.position, { x: 0.5, y: 0.96, z: 0.12, duration: 0.64, ease: 'power2.out' }, 0.04);
  t.to(bowR.rotation, { z: -1.9, y: -0.1, duration: 0.64, ease: 'power2.out' }, 0.04);
  t.to(bowR.scale, { x: 0.3, y: 0.22, z: 0.3, duration: 0.64, ease: 'power2.in' }, 0.04);
  if (knot) t.to(knot.scale, { x: 0.001, y: 0.001, z: 0.001, duration: 0.2, ease: 'power2.in' }, 0.06);
  tl.add(t, at);
  return tl;
}

/** Lid swings open on its back hinge and the inner glow blooms. */
export function openLid(tl, at, { baseY = GIFT_REST.y } = {}) {
  const lid = G('lid');
  const root = G('root');
  const glow = G('glow');
  if (!lid || !root) return tl;
  const t = gsap.timeline();
  t.to(lid.rotation, { x: -1.95, duration: 0.72, ease: 'back.out(1.5)' }, 0);
  t.to(root.position, { y: baseY + 0.07, duration: 0.2, ease: 'power2.out' }, 0.02);
  t.to(root.position, { y: baseY, duration: 0.46, ease: 'bounce.out' }, 0.22);
  if (glow) {
    t.to(glow.scale, { x: 0.95, y: 0.95, z: 0.95, duration: 0.5, ease: 'back.out(2)' }, 0.16);
    t.to(glow.scale, { x: 1.15, y: 1.15, z: 1.15, duration: 0.38, ease: 'sine.inOut', yoyo: true, repeat: 1 }, 0.7);
  }
  tl.add(t, at);
  return tl;
}

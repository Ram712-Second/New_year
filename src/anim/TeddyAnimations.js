import gsap from 'gsap';
import { rig, rigState } from './rig';

/**
 * Reusable Teddy choreography. Every function writes into 3D objects through
 * the shared `rig` refs — no React state involved. Functions either take a
 * timeline + position or return a small timeline so scenes can layer them.
 */

const R = (key) => {
  const ref = rig[key];
  return ref ? ref.current : null;
};

export const EASE = {
  back: 'back.out(1.7)',
  soft: 'back.out(1.3)',
  inOut: 'power2.inOut',
  out: 'power3.out',
  bounce: 'bounce.out',
  elastic: 'elastic.out(1, 0.5)',
};

// Rest pose of every pivoted part (matches Teddy3D's JSX).
const BASE = {
  head: { p: [0, 0.42, 0], r: [0, 0, 0] },
  earL: { p: [-0.4, 0.72, 0], r: [0, 0, 0] },
  earR: { p: [0.4, 0.72, 0], r: [0, 0, 0] },
  armL: { p: [-0.5, 0.16, 0.03], r: [0, 0, 0] },
  armR: { p: [0.5, 0.16, 0.03], r: [0, 0, 0] },
  legL: { p: [-0.28, -0.6, 0.04], r: [0, 0, 0] },
  legR: { p: [0.28, -0.6, 0.04], r: [0, 0, 0] },
  browL: { p: [-0.21, 0.62, 0.405], r: [0, 0, 0.18] },
  browR: { p: [0.21, 0.62, 0.405], r: [0, 0, -0.18] },
};

const MOUTH_REFS = {
  smile: 'mouthSmile',
  o: 'mouthO',
  yawn: 'mouthYawn',
  grin: 'mouthGrin',
};

/** Instantly choose which mouth is visible. */
export function setMouth(name) {
  Object.entries(MOUTH_REFS).forEach(([key, refName]) => {
    const m = R(refName);
    if (!m) return;
    const s = key === name ? 1 : 0.001;
    gsap.set(m.scale, { x: s, y: s, z: s });
  });
}

/** Snap one pivot back to its rest pose. */
function resetPivot(key) {
  const o = R(key);
  const b = BASE[key];
  if (!o || !b) return;
  gsap.set(o.position, { x: b.p[0], y: b.p[1], z: b.p[2] });
  gsap.set(o.rotation, { x: b.r[0], y: b.r[1], z: b.r[2] });
  gsap.set(o.scale, { x: 1, y: 1, z: 1 });
}

/** Full neutral reset — every scene starts from here. */
export function resetTeddy() {
  rigState.eyesOpen = true;
  const root = R('root');
  if (!root) return;
  gsap.set(root.position, { x: 0, y: 0, z: 0 });
  gsap.set(root.rotation, { x: 0, y: 0, z: 0 });
  gsap.set(root.scale, { x: 1, y: 1, z: 1 });

  Object.keys(BASE).forEach(resetPivot);

  const eL = R('eyeL');
  const eR = R('eyeR');
  if (eL && eR) {
    gsap.set(eL.scale, { x: 1, y: 1, z: 1 });
    gsap.set(eR.scale, { x: 1, y: 1, z: 1 });
  }
  setMouth('smile');

  const heart = R('heart');
  if (heart) gsap.set(heart.scale, { x: 0.001, y: 0.001, z: 0.001 });
  const shadow = R('shadow');
  if (shadow) gsap.set(shadow.scale, { x: 1, y: 1, z: 1 });
  const blushL = R('blushL');
  const blushR = R('blushR');
  if (blushL) gsap.set(blushL.scale, { x: 1, y: 0.68, z: 0.24 });
  if (blushR) gsap.set(blushR.scale, { x: 1, y: 0.68, z: 0.24 });
}

/** Eyes open/close with the shared flag so random blinking cooperates. */
export function eyeTween(tl, at, open, dur = 0.3, ease = 'back.out(1.6)') {
  const eL = R('eyeL');
  const eR = R('eyeR');
  if (!eL || !eR) return tl;
  tl.call(() => {
    rigState.eyesOpen = open;
  }, null, at);
  tl.to([eL.scale, eR.scale], { y: open ? 1 : 0.08, duration: dur, ease }, at);
  return tl;
}

/** Raise (or lower) both arms overhead / sideways. */
export function liftArms(tl, at, { z = 2.3, x = -0.2, dur = 0.42, ease = EASE.back, leftZ = null, rightZ = null } = {}) {
  const aL = R('armL');
  const aR = R('armR');
  if (aL) tl.to(aL.rotation, { z: leftZ ?? -z, x, duration: dur, ease }, at);
  if (aR) tl.to(aR.rotation, { z: rightZ ?? z, x, duration: dur, ease }, at);
  return tl;
}

export function restArms(tl, at, dur = 0.4, ease = EASE.inOut) {
  const aL = R('armL');
  const aR = R('armR');
  if (aL) tl.to(aL.rotation, { z: 0, x: 0, y: 0, duration: dur, ease }, at);
  if (aR) tl.to(aR.rotation, { z: 0, x: 0, y: 0, duration: dur, ease }, at);
  return tl;
}

/** Wave one paw. Returns the total added duration. */
export function wave(tl, at, side = 'R', { cycles = 3, dur = 1.0, start = 2.25, amp = 0.36, hold = false, look = true } = {}) {
  const arm = R(side === 'R' ? 'armR' : 'armL');
  const head = R('head');
  const s = side === 'R' ? 1 : -1;
  if (!arm) return 0;
  const t = gsap.timeline();
  t.to(arm.rotation, { z: s * start, x: -0.22, y: 0, duration: 0.4, ease: EASE.back }, 0);
  if (head && look) t.to(head.rotation, { z: -s * 0.09, y: s * 0.14, duration: 0.38, ease: EASE.inOut }, 0);
  const step = dur / cycles;
  for (let i = 0; i < cycles; i += 1) {
    t.to(arm.rotation, { z: s * (start - amp), duration: step / 2, ease: 'sine.inOut' }, 0.4 + i * step);
    t.to(arm.rotation, { z: s * start, duration: step / 2, ease: 'sine.inOut' }, 0.4 + i * step + step / 2);
  }
  const downAt = 0.4 + dur;
  if (!hold) {
    t.to(arm.rotation, { z: 0, x: 0, duration: 0.38, ease: EASE.inOut }, downAt);
    if (head && look) t.to(head.rotation, { z: 0, y: 0, duration: 0.36, ease: EASE.inOut }, downAt);
  }
  tl.add(t, at);
  return downAt + (hold ? 0 : 0.38);
}

/** Eyes still mostly asleep until one eye opens. */
export function openOneEye(tl, at, side = 'L', dur = 0.42) {
  const eye = R(side === 'L' ? 'eyeL' : 'eyeR');
  if (!eye) return tl;
  tl.to(eye.scale, { y: 1, duration: dur, ease: 'back.out(2)' }, at);
  return tl;
}

/** Both paws rub sleepy eyes while the head dips. */
export function rubEyes(tl, at) {
  const aL = R('armL');
  const aR = R('armR');
  const head = R('head');
  const root = R('root');
  if (!aL || !aR) return 0;
  const t = gsap.timeline();
  t.to(aL.rotation, { x: -2.25, z: 0.58, duration: 0.45, ease: EASE.back }, 0);
  t.to(aR.rotation, { x: -2.25, z: -0.58, duration: 0.45, ease: EASE.back }, 0.04);
  if (head) {
    t.to(head.rotation, { x: 0.3, duration: 0.42, ease: EASE.inOut }, 0);
    t.to(head.rotation, { z: 0.06, duration: 0.16, ease: 'sine.inOut' }, 0.45);
    t.to(head.rotation, { z: -0.06, duration: 0.16, ease: 'sine.inOut' }, 0.61);
    t.to(head.rotation, { z: 0.05, duration: 0.16, ease: 'sine.inOut' }, 0.77);
    t.to(head.rotation, { z: 0, x: 0, duration: 0.42, ease: EASE.inOut }, 1.5);
  }
  for (let i = 0; i < 3; i += 1) {
    const tt = 0.45 + i * 0.3;
    t.to(aL.rotation, { x: -2.0, z: 0.46, duration: 0.15, ease: 'sine.inOut', yoyo: true, repeat: 1 }, tt);
    t.to(aR.rotation, { x: -2.0, z: -0.46, duration: 0.15, ease: 'sine.inOut', yoyo: true, repeat: 1 }, tt + 0.08);
    if (root) t.to(root.rotation, { z: i % 2 === 0 ? 0.03 : -0.03, duration: 0.15, ease: 'sine.inOut', yoyo: true, repeat: 1 }, tt);
  }
  t.to(aL.rotation, { x: 0, z: 0, duration: 0.4, ease: EASE.inOut }, 1.52);
  t.to(aR.rotation, { x: 0, z: 0, duration: 0.4, ease: EASE.inOut }, 1.56);
  if (root) t.to(root.rotation, { z: 0, duration: 0.3, ease: EASE.inOut }, 1.52);
  tl.add(t, at);
  return 1.98;
}

/** Big wake-up stretch with a little elastic settle. */
export function stretch(tl, at) {
  const aL = R('armL');
  const aR = R('armR');
  const head = R('head');
  const root = R('root');
  const eL = R('earL');
  const eR = R('earR');
  if (!root || !aL || !aR) return 0;
  const baseY = root.position.y;
  const t = gsap.timeline();
  t.to(aL.rotation, { z: -2.55, x: -0.12, duration: 0.5, ease: EASE.back }, 0);
  t.to(aR.rotation, { z: 2.55, x: -0.12, duration: 0.5, ease: EASE.back }, 0);
  t.to(root.scale, { x: 1.035, y: 1.085, z: 1.035, duration: 0.52, ease: EASE.back }, 0.04);
  t.to(root.position, { y: baseY + 0.11, duration: 0.52, ease: EASE.back }, 0.04);
  if (head) t.to(head.rotation, { x: -0.17, duration: 0.46, ease: EASE.inOut }, 0.08);
  if (eL) t.to(eL.rotation, { x: -0.14, duration: 0.42, ease: EASE.inOut }, 0.08);
  if (eR) t.to(eR.rotation, { x: -0.14, duration: 0.42, ease: EASE.inOut }, 0.08);
  t.to(root.rotation, { z: 0.045, duration: 0.11, yoyo: true, repeat: 3, ease: 'sine.inOut' }, 0.62);
  t.to(root.scale, { x: 1, y: 1, z: 1, duration: 0.62, ease: 'elastic.out(1, 0.5)' }, 1.14);
  t.to(root.position, { y: baseY, duration: 0.45, ease: EASE.inOut }, 1.14);
  t.to(aL.rotation, { z: 0, x: 0, duration: 0.48, ease: EASE.inOut }, 1.2);
  t.to(aR.rotation, { z: 0, x: 0, duration: 0.48, ease: EASE.inOut }, 1.2);
  if (head) t.to(head.rotation, { x: 0, duration: 0.42, ease: EASE.inOut }, 1.22);
  if (eL) t.to(eL.rotation, { x: 0, duration: 0.36, ease: EASE.inOut }, 1.22);
  if (eR) t.to(eR.rotation, { x: 0, duration: 0.36, ease: EASE.inOut }, 1.22);
  t.to(root.rotation, { z: 0, duration: 0.3, ease: EASE.inOut }, 1.14);
  tl.add(t, at);
  return 1.78;
}

/** Sleepy yawn: mouth swaps to the big yawn, head rolls back, arms drift out. */
export function yawn(tl, at) {
  const root = R('root');
  const head = R('head');
  const aL = R('armL');
  const aR = R('armR');
  const eL = R('eyeL');
  const eR = R('eyeR');
  if (!root || !head) return 0;
  const t = gsap.timeline();
  t.call(() => setMouth('yawn'), null, 0);
  if (eL && eR) t.to([eL.scale, eR.scale], { y: 0.22, duration: 0.25, ease: 'sine.inOut' }, 0.05);
  t.to(root.scale, { x: 1.02, y: 1.05, z: 1.02, duration: 0.42, ease: EASE.inOut }, 0);
  t.to(head.rotation, { x: -0.24, z: 0.07, duration: 0.42, ease: EASE.inOut }, 0);
  if (aL) t.to(aL.rotation, { z: -0.62, x: -0.45, duration: 0.42, ease: EASE.inOut }, 0);
  if (aR) t.to(aR.rotation, { z: 0.62, x: -0.45, duration: 0.42, ease: EASE.inOut }, 0);
  t.to(head.rotation, { x: -0.28, z: 0.09, duration: 0.5, ease: 'sine.inOut', yoyo: true, repeat: 1 }, 0.5);
  t.to(root.scale, { x: 1, y: 1, z: 1, duration: 0.45, ease: EASE.inOut }, 1.12);
  t.to(head.rotation, { x: 0, z: 0, duration: 0.45, ease: EASE.inOut }, 1.14);
  if (aL) t.to(aL.rotation, { z: 0, x: 0, duration: 0.45, ease: EASE.inOut }, 1.14);
  if (aR) t.to(aR.rotation, { z: 0, x: 0, duration: 0.45, ease: EASE.inOut }, 1.14);
  if (eL && eR) t.to([eL.scale, eR.scale], { y: 1, duration: 0.3, ease: 'back.out(1.6)' }, 1.25);
  t.call(() => setMouth('smile'), null, 1.2);
  tl.add(t, at);
  return 1.6;
}

/** A tiny sneeze (with star burst callback), then a bashful look. */
export function sneeze(tl, at, { onBurst = null } = {}) {
  const root = R('root');
  const head = R('head');
  const eL = R('eyeL');
  const eR = R('eyeR');
  const eLp = R('earL');
  const eRp = R('earR');
  if (!root || !head) return 0;
  const baseY = root.position.y;
  const t = gsap.timeline();
  // wind-up
  t.call(() => setMouth('o'), null, 0);
  t.to(head.rotation, { x: -0.3, z: 0.04, y: 0, duration: 0.36, ease: EASE.inOut }, 0);
  t.to(root.rotation, { x: -0.045, z: 0, duration: 0.36, ease: EASE.inOut }, 0);
  t.to(root.scale, { x: 0.985, y: 1.04, z: 0.985, duration: 0.36, ease: EASE.inOut }, 0);
  if (eL && eR) {
    t.to([eL.scale, eR.scale], { y: 0.16, duration: 0.2, ease: 'sine.inOut' }, 0.14);
    t.call(() => { rigState.eyesOpen = false; }, null, 0.2);
  }
  // the sneeze
  t.call(() => {
    if (onBurst) onBurst();
  }, null, 0.42);
  t.to(head.rotation, { x: 0.34, z: -0.06, duration: 0.11, ease: 'power3.in' }, 0.42);
  t.to(root.rotation, { x: 0.085, z: 0.02, duration: 0.11, ease: 'power3.in' }, 0.42);
  t.to(root.position, { y: baseY - 0.055, duration: 0.11, ease: 'power3.in' }, 0.42);
  t.to(root.scale, { x: 1.045, y: 0.945, z: 1.045, duration: 0.11, ease: 'power3.in' }, 0.42);
  if (eLp) t.to(eLp.rotation, { z: 0.3, x: 0.18, duration: 0.16, ease: EASE.out }, 0.42);
  if (eRp) t.to(eRp.rotation, { z: -0.3, x: 0.18, duration: 0.16, ease: EASE.out }, 0.42);
  // recoil + bashful
  t.to(head.rotation, { x: 0.12, z: 0.15, y: -0.14, duration: 0.42, ease: EASE.inOut }, 0.62);
  t.to(root.rotation, { x: 0.015, z: -0.03, duration: 0.4, ease: EASE.inOut }, 0.6);
  t.to(root.position, { y: baseY, duration: 0.34, ease: EASE.inOut }, 0.58);
  t.to(root.scale, { x: 1, y: 1, z: 1, duration: 0.36, ease: EASE.inOut }, 0.58);
  if (eLp) t.to(eLp.rotation, { z: 0.12, x: 0, duration: 0.4, ease: EASE.inOut }, 0.62);
  if (eRp) t.to(eRp.rotation, { z: -0.12, x: 0, duration: 0.4, ease: EASE.inOut }, 0.62);
  if (eL && eR) {
    t.call(() => { rigState.eyesOpen = true; }, null, 0.9);
    t.to([eL.scale, eR.scale], { y: 0.5, duration: 0.25, ease: 'sine.inOut' }, 0.62);
    t.to([eL.scale, eR.scale], { y: 0.82, duration: 0.3, ease: 'sine.inOut' }, 0.98);
  }
  // hold the shy look, then reset
  t.to(head.rotation, { x: 0.12, z: 0.15, y: -0.14, duration: 0.5, ease: 'sine.inOut' }, 1.15);
  t.to(head.rotation, { x: 0, z: 0, y: 0, duration: 0.45, ease: EASE.inOut }, 1.85);
  t.to(root.rotation, { x: 0, z: 0, duration: 0.4, ease: EASE.inOut }, 1.85);
  if (eLp) t.to(eLp.rotation, { z: 0, duration: 0.4, ease: EASE.inOut }, 1.85);
  if (eRp) t.to(eRp.rotation, { z: 0, duration: 0.4, ease: EASE.inOut }, 1.85);
  if (eL && eR) t.to([eL.scale, eR.scale], { y: 1, duration: 0.35, ease: 'back.out(1.6)' }, 1.95);
  t.call(() => setMouth('smile'), null, 2.0);
  tl.add(t, at);
  return 2.4;
}

/**
 * “Wrong paw” wave: waves one paw, looks at it, switches to the other paw.
 * Returns duration (~3.3s).
 */
export function wrongPawWave(tl, at, { onSwitch = null } = {}) {
  const aL = R('armL');
  const aR = R('armR');
  const head = R('head');
  const root = R('root');
  const browR = R('browR');
  if (!aL || !aR || !head) return 0;
  const baseY = root ? root.position.y : 0;
  const t = gsap.timeline();
  t.call(() => setMouth('smile'), null, 0);
  // right paw up + wave
  t.to(aR.rotation, { z: 2.25, x: -0.22, duration: 0.4, ease: EASE.back }, 0);
  t.to(root.position, { y: baseY + 0.04, duration: 0.25, ease: EASE.out }, 0);
  for (let i = 0; i < 2; i += 1) {
    const b = 0.42 + i * 0.3;
    t.to(aR.rotation, { z: 1.9, duration: 0.15, ease: 'sine.inOut' }, b);
    t.to(aR.rotation, { z: 2.25, duration: 0.15, ease: 'sine.inOut' }, b + 0.15);
  }
  // ...looks at it
  t.to(head.rotation, { y: 0.3, x: 0.24, z: -0.1, duration: 0.34, ease: EASE.inOut }, 1.04);
  t.to(aR.rotation, { z: 2.0, duration: 0.3, ease: EASE.inOut }, 1.04);
  if (browR) t.to(browR.position, { y: 0.665, duration: 0.25, ease: EASE.back }, 1.04);
  t.call(() => setMouth('o'), null, 1.1);
  t.to(aR.rotation, { z: 2.03, duration: 0.14, ease: 'sine.inOut', yoyo: true, repeat: 1 }, 1.42);
  t.to(root.position, { y: baseY, duration: 0.3, ease: EASE.inOut }, 1.42);
  // nope — switch paws
  t.call(() => {
    if (onSwitch) onSwitch();
    setMouth('smile');
  }, null, 1.84);
  if (browR) t.to(browR.position, { y: 0.62, duration: 0.25, ease: EASE.inOut }, 1.82);
  t.to(aR.rotation, { z: 0, x: 0, duration: 0.34, ease: EASE.inOut }, 1.8);
  t.to(head.rotation, { y: -0.2, x: 0.02, z: 0.09, duration: 0.34, ease: EASE.inOut }, 1.86);
  t.to(aL.rotation, { z: -2.25, x: -0.22, duration: 0.4, ease: EASE.back }, 1.86);
  t.to(root.position, { y: baseY + 0.04, duration: 0.25, ease: EASE.out }, 1.9);
  for (let i = 0; i < 3; i += 1) {
    const b = 2.3 + i * 0.29;
    t.to(aL.rotation, { z: -1.88, duration: 0.145, ease: 'sine.inOut' }, b);
    t.to(aL.rotation, { z: -2.25, duration: 0.145, ease: 'sine.inOut' }, b + 0.145);
  }
  t.to(aL.rotation, { z: 0, x: 0, duration: 0.38, ease: EASE.inOut }, 3.2);
  t.to(head.rotation, { y: 0, x: 0, z: 0, duration: 0.36, ease: EASE.inOut }, 3.2);
  t.to(root.position, { y: baseY, duration: 0.3, ease: EASE.inOut }, 3.28);
  tl.add(t, at);
  return 3.62;
}

/** Ears flop, then snap back up with a wiggle. */
export function fixEars(tl, at) {
  const eL = R('earL');
  const eR = R('earR');
  const head = R('head');
  if (!eL || !eR) return 0;
  const t = gsap.timeline();
  t.to(eL.rotation, { z: 0.58, x: 0.1, duration: 0.34, ease: EASE.inOut }, 0);
  t.to(eR.rotation, { z: -0.58, x: 0.1, duration: 0.34, ease: EASE.inOut }, 0);
  if (head) t.to(head.rotation, { z: -0.07, x: 0.06, duration: 0.34, ease: EASE.inOut }, 0);
  // shake it off
  for (let i = 0; i < 3; i += 1) {
    const b = 0.46 + i * 0.16;
    t.to(eL.rotation, { z: 0.05 - i * 0.04, x: -0.05, duration: 0.08, ease: 'sine.inOut' }, b);
    t.to(eR.rotation, { z: -0.05 + i * 0.04, x: -0.05, duration: 0.08, ease: 'sine.inOut' }, b);
    if (head) t.to(head.rotation, { z: i % 2 === 0 ? 0.07 : -0.07, duration: 0.08, ease: 'sine.inOut' }, b);
  }
  t.to(eL.rotation, { z: 0, x: 0, duration: 0.36, ease: 'elastic.out(1, 0.45)' }, 0.94);
  t.to(eR.rotation, { z: 0, x: 0, duration: 0.36, ease: 'elastic.out(1, 0.45)' }, 0.94);
  if (head) t.to(head.rotation, { z: 0.08, x: 0, duration: 0.4, ease: EASE.back }, 0.96);
  if (head) t.to(head.rotation, { z: 0, x: 0, duration: 0.4, ease: EASE.inOut }, 1.5);
  tl.add(t, at);
  return 1.9;
}

/** Loses balance and windmills both arms. */
export function wobble(tl, at) {
  const root = R('root');
  const aL = R('armL');
  const aR = R('armR');
  const head = R('head');
  const legL = R('legL');
  const legR = R('legR');
  if (!root || !aL || !aR) return 0;
  const t = gsap.timeline();
  t.call(() => setMouth('o'), null, 0);
  t.to(root.rotation, { z: 0.15, duration: 0.17, ease: 'power2.out' }, 0);
  t.to(root.rotation, { z: -0.14, duration: 0.22, ease: 'sine.inOut' }, 0.17);
  t.to(root.rotation, { z: 0.1, duration: 0.2, ease: 'sine.inOut' }, 0.39);
  t.to(root.rotation, { z: -0.06, duration: 0.18, ease: 'sine.inOut' }, 0.59);
  t.to(root.rotation, { z: 0, duration: 0.2, ease: 'sine.inOut' }, 0.77);
  if (head) {
    t.to(head.rotation, { z: -0.13, duration: 0.2, ease: 'sine.inOut' }, 0);
    t.to(head.rotation, { z: 0.13, duration: 0.24, ease: 'sine.inOut' }, 0.2);
    t.to(head.rotation, { z: -0.08, duration: 0.22, ease: 'sine.inOut' }, 0.44);
    t.to(head.rotation, { z: 0, duration: 0.2, ease: 'sine.inOut' }, 0.7);
  }
  // windmilling arms
  t.to(aL.rotation, { z: -2.0, x: -0.45, duration: 0.2, ease: EASE.out }, 0);
  t.to(aR.rotation, { z: 2.0, x: -0.45, duration: 0.2, ease: EASE.out }, 0.13);
  t.to(aL.rotation, { z: 0.55, x: -0.3, duration: 0.2, ease: 'sine.inOut' }, 0.2);
  t.to(aR.rotation, { z: -0.55, x: -0.3, duration: 0.2, ease: 'sine.inOut' }, 0.33);
  t.to(aL.rotation, { z: -2.0, x: -0.45, duration: 0.2, ease: 'sine.inOut' }, 0.4);
  t.to(aR.rotation, { z: 2.0, x: -0.45, duration: 0.2, ease: 'sine.inOut' }, 0.53);
  t.to(aL.rotation, { z: 0, x: 0, duration: 0.26, ease: EASE.inOut }, 0.64);
  t.to(aR.rotation, { z: 0, x: 0, duration: 0.26, ease: EASE.inOut }, 0.76);
  if (legL) t.to(legL.rotation, { z: 0.24, x: -0.2, duration: 0.2, ease: 'sine.inOut', yoyo: true, repeat: 1 }, 0.05);
  if (legR) t.to(legR.rotation, { z: -0.24, x: -0.2, duration: 0.2, ease: 'sine.inOut', yoyo: true, repeat: 1 }, 0.3);
  t.call(() => setMouth('smile'), null, 1.0);
  tl.add(t, at);
  return 1.02;
}

/** Poke reaction: giggles and covers both cheeks. */
export function giggle(tl, at, { baseScale = 1 } = {}) {
  const aL = R('armL');
  const aR = R('armR');
  const head = R('head');
  const root = R('root');
  const eL = R('eyeL');
  const eR = R('eyeR');
  if (!aL || !aR || !root) return 0;
  const baseY = root.position.y;
  const baseZ = root.rotation.z;
  const t = gsap.timeline();
  t.call(() => setMouth('grin'), null, 0);
  if (eL && eR) {
    t.call(() => { rigState.eyesOpen = false; }, null, 0.05);
    t.to([eL.scale, eR.scale], { y: 0.32, duration: 0.16, ease: 'sine.out' }, 0);
  }
  t.to(aL.rotation, { x: -2.28, z: 0.72, duration: 0.32, ease: EASE.back }, 0);
  t.to(aR.rotation, { x: -2.28, z: -0.72, duration: 0.32, ease: EASE.back }, 0.04);
  if (head) {
    t.to(head.rotation, { x: 0.14, duration: 0.25, ease: EASE.inOut }, 0);
    t.to(head.rotation, { z: -0.09, duration: 0.11, ease: 'sine.inOut', yoyo: true, repeat: 5 }, 0.3);
  }
  // giggle shakes
  for (let i = 0; i < 4; i += 1) {
    const b = 0.3 + i * 0.16;
    t.to(root.position, { y: baseY + 0.05, duration: 0.08, ease: 'sine.out' }, b);
    t.to(root.position, { y: baseY, duration: 0.08, ease: 'sine.in' }, b + 0.08);
    t.to(root.rotation, { z: baseZ + (i % 2 === 0 ? 0.035 : -0.035), duration: 0.08, ease: 'sine.inOut' }, b);
    t.to(root.scale, { x: baseScale * 1.03, y: baseScale * 0.975, z: baseScale * 1.03, duration: 0.08, ease: 'sine.inOut' }, b);
    t.to(root.scale, { x: baseScale, y: baseScale, z: baseScale, duration: 0.08, ease: 'sine.inOut' }, b + 0.08);
  }
  t.to(root.rotation, { z: baseZ, duration: 0.2, ease: EASE.inOut }, 0.98);
  t.to(aL.rotation, { x: 0, z: 0, duration: 0.4, ease: EASE.inOut }, 1.12);
  t.to(aR.rotation, { x: 0, z: 0, duration: 0.4, ease: EASE.inOut }, 1.16);
  if (head) {
    t.to(head.rotation, { z: 0.07, duration: 0.2, ease: 'sine.inOut', yoyo: true, repeat: 1 }, 1.12);
    t.to(head.rotation, { x: 0, z: 0, duration: 0.3, ease: EASE.inOut }, 1.5);
  }
  if (eL && eR) {
    t.call(() => { rigState.eyesOpen = true; }, null, 1.18);
    t.to([eL.scale, eR.scale], { y: 1, duration: 0.24, ease: EASE.back }, 1.18);
  }
  t.call(() => setMouth('smile'), null, 1.2);
  tl.add(t, at);
  return 1.85;
}

/**
 * Tickle reaction: paws fly to the cheeks, eyes squeeze shut, and Teddy squirms
 * and shakes with laughing wiggles. Returns total duration (~2.3s).
 */
export function tickle(tl, at, { baseScale = 1 } = {}) {
  const root = R('root');
  const aL = R('armL');
  const aR = R('armR');
  const head = R('head');
  const eL = R('eyeL');
  const eR = R('eyeR');
  const earL = R('earL');
  const earR = R('earR');
  const blushL = R('blushL');
  const blushR = R('blushR');
  if (!root || !aL || !aR) return 0;

  const baseX = root.position.x;
  const baseY = root.position.y;
  const baseZ = root.rotation.z;
  const t = gsap.timeline();

  t.call(() => setMouth('grin'), null, 0);
  if (eL && eR) {
    t.call(() => { rigState.eyesOpen = false; }, null, 0.04);
    t.to([eL.scale, eR.scale], { y: 0.3, duration: 0.18, ease: 'sine.out' }, 0);
  }
  if (blushL && blushR) {
    t.to([blushL.scale, blushR.scale], { x: 1.28, y: 0.88, z: 0.3, duration: 0.3, ease: 'back.out(1.6)' }, 0);
  }
  // paws up to the cheeks
  t.to(aL.rotation, { x: -2.28, z: 0.74, duration: 0.3, ease: EASE.back }, 0);
  t.to(aR.rotation, { x: -2.28, z: -0.74, duration: 0.3, ease: EASE.back }, 0.04);
  if (head) t.to(head.rotation, { x: 0.12, y: 0, z: 0.06, duration: 0.25, ease: EASE.inOut }, 0);

  // laughing squirm: side-to-side body wiggle, little hops, fluttering paws, flopping ears
  const beat = 0.17;
  const n = 9;
  for (let i = 0; i < n; i += 1) {
    const b = 0.3 + i * beat;
    const dir = i % 2 === 0 ? 1 : -1;
    t.to(root.rotation, { z: baseZ + dir * 0.075, duration: beat * 0.5, ease: 'sine.inOut' }, b);
    t.to(root.position, { x: baseX + dir * 0.04, duration: beat * 0.5, ease: 'sine.inOut' }, b);
    t.to(root.position, { y: baseY + (i % 2 === 0 ? 0.045 : 0.02), duration: beat * 0.45, ease: 'sine.out' }, b);
    t.to(root.position, { y: baseY, duration: beat * 0.5, ease: 'sine.in' }, b + beat * 0.5);
    t.to(root.scale, { x: baseScale * 1.03, y: baseScale * 0.972, z: baseScale * 1.03, duration: beat * 0.45, ease: 'sine.inOut' }, b);
    t.to(root.scale, { x: baseScale, y: baseScale, z: baseScale, duration: beat * 0.5, ease: 'sine.inOut' }, b + beat * 0.5);
    if (head) {
      t.to(head.rotation, { z: dir * 0.1, y: dir * 0.09, duration: beat * 0.5, ease: 'sine.inOut' }, b);
      t.to(head.rotation, { z: -dir * 0.1, y: -dir * 0.09, duration: beat * 0.5, ease: 'sine.inOut' }, b + beat * 0.5);
    }
    t.to(aL.rotation, { z: 0.74 + dir * 0.1, x: -2.18, duration: beat * 0.5, ease: 'sine.inOut' }, b);
    t.to(aR.rotation, { z: -0.74 + dir * 0.1, x: -2.18, duration: beat * 0.5, ease: 'sine.inOut' }, b);
    if (earL) t.to(earL.rotation, { z: dir * 0.2, duration: beat * 0.5, ease: 'sine.inOut' }, b);
    if (earR) t.to(earR.rotation, { z: dir * 0.2, duration: beat * 0.5, ease: 'sine.inOut' }, b);
  }
  const end = 0.3 + n * beat; // ~1.83s

  // settle back
  t.to(root.rotation, { z: baseZ, duration: 0.3, ease: EASE.inOut }, end);
  t.to(root.position, { x: baseX, y: baseY, duration: 0.32, ease: EASE.inOut }, end);
  t.to(root.scale, { x: baseScale, y: baseScale, z: baseScale, duration: 0.3, ease: EASE.inOut }, end);
  t.to(aL.rotation, { x: 0, z: 0, duration: 0.38, ease: EASE.inOut }, end + 0.05);
  t.to(aR.rotation, { x: 0, z: 0, duration: 0.38, ease: EASE.inOut }, end + 0.05);
  if (head) t.to(head.rotation, { x: 0, y: 0, z: 0, duration: 0.36, ease: EASE.inOut }, end);
  if (earL) t.to(earL.rotation, { z: 0, duration: 0.36, ease: EASE.inOut }, end);
  if (earR) t.to(earR.rotation, { z: 0, duration: 0.36, ease: EASE.inOut }, end);
  if (blushL && blushR) {
    t.to([blushL.scale, blushR.scale], { x: 1, y: 0.68, z: 0.24, duration: 0.4, ease: EASE.inOut }, end + 0.1);
  }
  if (eL && eR) {
    t.call(() => { rigState.eyesOpen = true; }, null, end + 0.1);
    t.to([eL.scale, eR.scale], { y: 1, duration: 0.26, ease: EASE.back }, end + 0.1);
  }
  t.call(() => setMouth('smile'), null, end + 0.15);
  tl.add(t, at);
  return end + 0.5;
}

/** Confused peek at the gift and a little bonk on its lid. */
export function peekAndBonk(tl, at, { fromX = -0.35, peekX = -0.04, onBonk = null } = {}) {
  const root = R('root');
  const head = R('head');
  const aR = R('armR');
  const browR = R('browR');
  if (!root || !head || !aR) return 0;
  const t = gsap.timeline();
  // look at the box, then at you
  t.to(head.rotation, { y: 0.32, x: 0.2, z: -0.04, duration: 0.36, ease: EASE.inOut }, 0);
  t.call(() => setMouth('o'), null, 0.1);
  t.to(head.rotation, { y: 0.06, x: 0.04, z: 0.12, duration: 0.34, ease: EASE.inOut }, 0.5);
  if (browR) t.to(browR.position, { y: 0.675, duration: 0.25, ease: EASE.back }, 0.5);
  t.to(root.rotation, { z: -0.04, duration: 0.3, ease: EASE.inOut }, 0.5);
  t.to(head.rotation, { y: 0.36, x: 0.3, z: 0, duration: 0.34, ease: EASE.inOut }, 1.0);
  t.to(root.position, { x: peekX, duration: 0.42, ease: EASE.inOut }, 1.0);
  t.to(root.rotation, { z: 0.07, duration: 0.42, ease: EASE.inOut }, 1.0);
  if (browR) t.to(browR.position, { y: 0.62, duration: 0.25, ease: EASE.inOut }, 1.0);
  t.to(aR.rotation, { z: 0.09, x: -2.53, duration: 0.36, ease: EASE.back }, 1.35);
  // bonk
  t.to(aR.rotation, { x: -1.48, z: -0.44, duration: 0.13, ease: 'power3.in' }, 1.78);
  t.call(() => {
    if (onBonk) onBonk();
  }, null, 1.91);
  t.to(root.scale, { x: 1.025, y: 0.975, z: 1.025, duration: 0.07, ease: 'sine.out' }, 1.91);
  t.to(root.scale, { x: 1, y: 1, z: 1, duration: 0.22, ease: EASE.back }, 1.98);
  t.to(head.rotation, { x: 0.36, duration: 0.1, ease: 'sine.out' }, 1.91);
  t.to(head.rotation, { x: 0.26, duration: 0.2, ease: EASE.inOut }, 2.05);
  t.to(aR.rotation, { x: -2.1, z: -0.1, duration: 0.24, ease: EASE.inOut }, 2.05);
  t.to(aR.rotation, { z: 0, x: 0, duration: 0.4, ease: EASE.inOut }, 2.34);
  // step back, shake head
  t.to(root.position, { x: fromX, duration: 0.42, ease: EASE.inOut }, 2.45);
  t.to(root.rotation, { z: 0, duration: 0.42, ease: EASE.inOut }, 2.45);
  t.to(head.rotation, { y: 0, x: 0.08, z: 0, duration: 0.36, ease: EASE.inOut }, 2.5);
  t.to(head.rotation, { y: 0.16, duration: 0.13, ease: 'sine.inOut', yoyo: true, repeat: 3 }, 2.86);
  t.to(head.rotation, { y: 0, x: 0, z: 0, duration: 0.3, ease: EASE.inOut }, 3.4);
  t.call(() => setMouth('smile'), null, 2.8);
  tl.add(t, at);
  return 3.72;
}

/** Both arms come in around the heart prop. */
export function holdHeart(tl, at, { dur = 0.45, ease = EASE.inOut } = {}) {
  const aL = R('armL');
  const aR = R('armR');
  if (aL) tl.to(aL.rotation, { x: -1.05, y: 0, z: 0.78, duration: dur, ease }, at);
  if (aR) tl.to(aR.rotation, { x: -1.05, y: 0, z: -0.7, duration: dur, ease }, at);
  return tl;
}

/** Wide-open arms for the hug. */
export function openArms(tl, at, { dur = 0.7, ease = EASE.back } = {}) {
  const aL = R('armL');
  const aR = R('armR');
  if (aL) tl.to(aL.rotation, { z: -1.98, x: 0.12, y: 0, duration: dur, ease }, at);
  if (aR) tl.to(aR.rotation, { z: 1.98, x: 0.12, y: 0, duration: dur, ease }, at);
  return tl;
}

/** Bouncy side-to-side dance with alternating arm pumps. Returns duration. */
export function danceGroove(tl, at, { dur = 2.9, baseY = -0.3, baseScale = 1 } = {}) {
  const root = R('root');
  const head = R('head');
  const aL = R('armL');
  const aR = R('armR');
  const eL = R('earL');
  const eR = R('earR');
  if (!root || !aL || !aR) return 0;
  const t = gsap.timeline();
  t.to(aL.rotation, { z: -2.25, x: -0.22, duration: 0.34, ease: EASE.back }, 0);
  t.to(aR.rotation, { z: 2.25, x: -0.22, duration: 0.34, ease: EASE.back }, 0);
  const beat = 0.52;
  const count = Math.max(1, Math.floor((dur - 0.34) / beat));
  for (let i = 0; i < count; i += 1) {
    const b = 0.34 + i * beat;
    const dir = i % 2 === 0 ? 1 : -1;
    t.to(root.position, { y: baseY + 0.1, duration: beat * 0.45, ease: 'power2.out' }, b);
    t.to(root.position, { y: baseY, duration: beat * 0.55, ease: 'elastic.out(1, 0.55)' }, b + beat * 0.45);
    t.to(root.rotation, { z: dir * 0.1, duration: beat * 0.5, ease: 'sine.inOut' }, b);
    t.to(root.rotation, { z: dir * 0.1, duration: beat * 0.5, ease: 'sine.inOut' }, b + beat * 0.5);
    if (head) {
      t.to(head.rotation, { z: -dir * 0.1, y: dir * 0.08, duration: beat * 0.5, ease: 'sine.inOut' }, b);
      t.to(head.rotation, { z: -dir * 0.1, y: dir * 0.08, duration: beat * 0.5, ease: 'sine.inOut' }, b + beat * 0.5);
    }
    t.to(aL.rotation, { z: dir > 0 ? -1.8 : -2.5, duration: beat * 0.5, ease: 'sine.inOut' }, b);
    t.to(aR.rotation, { z: dir > 0 ? 2.5 : 1.8, duration: beat * 0.5, ease: 'sine.inOut' }, b);
    if (eL) {
      t.to(eL.rotation, { z: dir * 0.15, duration: beat * 0.5, ease: 'sine.inOut' }, b);
      t.to(eL.rotation, { z: dir * 0.15, duration: beat * 0.5, ease: 'sine.inOut' }, b + beat * 0.5);
    }
    if (eR) {
      t.to(eR.rotation, { z: dir * 0.15, duration: beat * 0.5, ease: 'sine.inOut' }, b);
      t.to(eR.rotation, { z: dir * 0.15, duration: beat * 0.5, ease: 'sine.inOut' }, b + beat * 0.5);
    }
    const land = b + beat * 0.42;
    t.to(root.scale, { x: baseScale * 1.035, y: baseScale * 0.96, z: baseScale * 1.035, duration: 0.09, ease: 'sine.out' }, land);
    t.to(root.scale, { x: baseScale, y: baseScale, z: baseScale, duration: 0.12, ease: 'back.out(2)' }, land + 0.09);
  }
  const end = 0.34 + count * beat;
  tl.add(t, at);
  return end;
}

/** A full happy spin with a jump. Returns duration. */
export function spinJump(tl, at, { baseY = -0.3, baseScale = 1 } = {}) {
  const root = R('root');
  const aL = R('armL');
  const aR = R('armR');
  const head = R('head');
  const eL = R('earL');
  const eR = R('earR');
  if (!root) return 0;
  const t = gsap.timeline();
  t.to(root.position, { y: baseY + 0.36, duration: 0.3, ease: 'power2.out' }, 0);
  t.to(root.rotation, { y: Math.PI * 2, duration: 0.86, ease: 'power1.inOut' }, 0.04);
  t.to(root.rotation, { z: 0, duration: 0.3, ease: 'sine.inOut' }, 0);
  t.to(root.position, { y: baseY, duration: 0.3, ease: 'bounce.out' }, 0.62);
  t.to(root.scale, { x: baseScale * 1.08, y: baseScale * 0.9, z: baseScale * 1.08, duration: 0.1, ease: 'sine.out' }, 0.86);
  t.to(root.scale, { x: baseScale, y: baseScale, z: baseScale, duration: 0.32, ease: 'elastic.out(1, 0.5)' }, 0.96);
  if (aL) t.to(aL.rotation, { z: -2.55, x: -0.1, duration: 0.4, ease: EASE.back }, 0);
  if (aR) t.to(aR.rotation, { z: 2.55, x: -0.1, duration: 0.4, ease: EASE.back }, 0);
  if (head) t.to(head.rotation, { z: 0.06, y: 0, x: -0.08, duration: 0.3, ease: 'sine.inOut' }, 0);
  if (eL) t.to(eL.rotation, { z: -0.12, duration: 0.3, ease: 'sine.inOut' }, 0);
  if (eR) t.to(eR.rotation, { z: -0.12, duration: 0.3, ease: 'sine.inOut' }, 0);
  t.set(root.rotation, { y: 0 }, 0.92);
  t.call(() => setMouth('grin'), null, 0);
  t.call(() => setMouth('smile'), null, 1.3);
  tl.add(t, at);
  return 1.4;
}

/** Gentle proud “ta-da” presentation gesture. */
export function present(tl, at, side = 'R', { baseY = null } = {}) {
  const arm = R(side === 'R' ? 'armR' : 'armL');
  const other = R(side === 'R' ? 'armL' : 'armR');
  const head = R('head');
  const root = R('root');
  if (!arm) return 0;
  const s = side === 'R' ? 1 : -1;
  const y0 = baseY ?? (root ? root.position.y : 0);
  const t = gsap.timeline();
  t.to(arm.rotation, { z: s * 1.92, x: 0.78, y: 0, duration: 0.46, ease: EASE.back }, 0);
  if (other) t.to(other.rotation, { z: s * 0.3, x: 0.32, y: 0, duration: 0.4, ease: EASE.inOut }, 0);
  if (head) t.to(head.rotation, { z: -s * 0.08, x: -0.04, y: 0, duration: 0.4, ease: EASE.inOut }, 0);
  if (root) {
    t.to(root.position, { y: y0 + 0.08, duration: 0.22, ease: 'power2.out' }, 0);
    t.to(root.position, { y: y0, duration: 0.3, ease: 'bounce.out' }, 0.22);
  }
  tl.add(t, at);
  return 0.6;
}

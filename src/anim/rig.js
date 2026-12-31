import { createRef } from 'react';

/**
 * Shared handles to the single Teddy3D instance.
 * GSAP animates the actual Three.js objects through these refs (never React state).
 */
export const rig = {
  root: createRef(),
  breath: createRef(),
  body: createRef(),
  head: createRef(),
  earL: createRef(),
  earR: createRef(),
  eyeL: createRef(),
  eyeR: createRef(),
  browL: createRef(),
  browR: createRef(),
  armL: createRef(),
  armR: createRef(),
  legL: createRef(),
  legR: createRef(),
  mouthSmile: createRef(),
  mouthO: createRef(),
  mouthYawn: createRef(),
  mouthGrin: createRef(),
  heart: createRef(),
  shadow: createRef(),
  blushL: createRef(),
  blushR: createRef(),
  zzz: createRef(),
};

/** Non-animated flags shared between scenes and the teddy's own idle loops. */
export const rigState = {
  eyesOpen: true,
  awake: false, // blink loop only runs when awake
  breathing: true,
};

/** Gift box handles (single instance in the 3D world). */
export const giftRig = {
  root: createRef(),
  lid: createRef(),
  bow: createRef(),
  bowL: createRef(),
  bowR: createRef(),
  knot: createRef(),
  bandV: createRef(),
  bandH: createRef(),
  lidBandV: createRef(),
  lidBandH: createRef(),
  tag: createRef(),
  glow: createRef(),
  hit: createRef(),
  shadow: createRef(),
};

/** Gift tap routing: the active scene registers who receives a tap on the box. */
export const giftInput = {
  armed: false,
  onTap: null,
};

export function tapGift() {
  if (giftInput.armed && typeof giftInput.onTap === 'function') {
    giftInput.onTap();
  }
}

/** Poke routing: the active scene decides what a tap on Teddy does. */
export const pokeInput = {
  onPoke: null,
};

/** Speech-bubble routing: teddy's little spoken lines (e.g. "Don't tickle me!"). */
export const speech = {
  say: null,
  hide: null,
};

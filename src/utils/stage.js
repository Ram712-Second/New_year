/**
 * One scale factor for the whole 3D stage, derived from the viewport aspect.
 * - desktop (wide): a touch larger
 * - regular phones: 1
 * - tall / narrow phones: shrink a little so the box and teddy never clip
 */
export function getStageScale(aspect) {
  if (aspect > 1.15) return 0.98;
  if (aspect < 0.55) return Math.max(0.78, aspect / 0.55);
  return 1;
}

/** Where the box rests on screen after it is dropped (shared by scenes + FX origins). */
export const GIFT_ORIGIN = { x: 0.34, y: -0.55, z: 0.86 };

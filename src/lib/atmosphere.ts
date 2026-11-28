/**
 * Shared, mutable state between the guide butterfly and the pollen field.
 * Both run their own animation frame loops, so a plain object avoids React re-renders.
 */
export const atmosphere = {
  butterfly: { x: -999, y: -999, speed: 0, visible: false },
  pointer: { x: -999, y: -999, active: false },
};

export const motionQuery = '(prefers-reduced-motion: reduce)';
export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia(motionQuery).matches;

import { useEffect } from 'react';
import Lenis from 'lenis';
import { gsap, ScrollTrigger } from '../lib/animation';
import { atmosphere, motionQuery } from '../lib/atmosphere';

/**
 * Inertial scrolling in the manner of agency sites. Lenis drives the native window
 * scroll, so ScrollTrigger, the butterfly and the pollen keep reading `scrollY`.
 * Off for reduced motion and for touch devices, which already scroll natively.
 */
export function useSmoothScroll() {
  useEffect(() => {
    if (window.matchMedia(motionQuery).matches) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.95, anchors: { offset: -80 } });
    const tick = (time: number) => lenis.raf(time * 1000);
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    atmosphere.scrollTo = (target, offset = -80) =>
      lenis.scrollTo(target, { offset, duration: 1.4 });
    return () => {
      atmosphere.scrollTo = null;
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);
}

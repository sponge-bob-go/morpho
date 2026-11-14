import type { RefObject } from 'react';
import { gsap, useGSAP } from '../lib/animation';

export function useTilt(ref: RefObject<HTMLElement | null>, strength = 2) {
  useGSAP(
    () => {
      const element = ref.current;
      if (!element) return;
      const media = gsap.matchMedia();
      media.add(
        '(hover: hover) and (pointer: fine) and (min-width: 851px) and (prefers-reduced-motion: no-preference)',
        () => {
          const x = gsap.quickTo(element, 'rotationX', { duration: 0.8, ease: 'power3.out' });
          const y = gsap.quickTo(element, 'rotationY', { duration: 0.8, ease: 'power3.out' });
          const move = (event: PointerEvent) => {
            const rect = element.getBoundingClientRect();
            const px = gsap.utils.clamp(0, 1, (event.clientX - rect.left) / rect.width);
            const py = gsap.utils.clamp(0, 1, (event.clientY - rect.top) / rect.height);
            x((0.5 - py) * strength);
            y((px - 0.5) * strength);
            element.style.setProperty('--light-x', `${px * 100}%`);
            element.style.setProperty('--light-y', `${py * 100}%`);
            element.style.setProperty('--light-on', '.6');
          };
          const leave = () => {
            x(0);
            y(0);
            element.style.setProperty('--light-on', '0');
          };
          element.addEventListener('pointermove', move, { passive: true });
          element.addEventListener('pointerleave', leave);
          return () => {
            element.removeEventListener('pointermove', move);
            element.removeEventListener('pointerleave', leave);
            ['--light-x', '--light-y', '--light-on'].forEach((name) =>
              element.style.removeProperty(name),
            );
          };
        },
      );
      return () => media.revert();
    },
    { scope: ref },
  );
}

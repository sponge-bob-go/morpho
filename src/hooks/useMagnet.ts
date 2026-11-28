import { useRef } from 'react';
import type { PointerEvent } from 'react';

/** A small pull towards the cursor; also feeds the glow position used by `.btn-primary`. */
export function useMagnet<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const onPointerMove = (event: PointerEvent<T>) => {
    if (
      event.pointerType !== 'mouse' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      return;
    const element = ref.current;
    if (!element) return;
    const rect = element.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    element.style.setProperty('--magnet-x', `${(x - 0.5) * 8}px`);
    element.style.setProperty('--magnet-y', `${(y - 0.5) * 6}px`);
    element.style.setProperty('--glow-x', `${x * 100}%`);
  };
  const onPointerLeave = () => {
    ref.current?.style.removeProperty('--magnet-x');
    ref.current?.style.removeProperty('--magnet-y');
    ref.current?.style.removeProperty('--glow-x');
  };
  return { ref, onPointerMove, onPointerLeave };
}

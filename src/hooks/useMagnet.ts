import { useRef } from 'react';
import type { PointerEvent } from 'react';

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
    element.style.setProperty(
      '--magnet-x',
      `${((event.clientX - rect.left) / rect.width - 0.5) * 6}px`,
    );
    element.style.setProperty(
      '--magnet-y',
      `${((event.clientY - rect.top) / rect.height - 0.5) * 4}px`,
    );
  };
  const onPointerLeave = () => {
    ref.current?.style.removeProperty('--magnet-x');
    ref.current?.style.removeProperty('--magnet-y');
  };
  return { ref, onPointerMove, onPointerLeave };
}

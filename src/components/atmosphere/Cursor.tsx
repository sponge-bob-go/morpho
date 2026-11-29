import { useEffect, useRef, useState } from 'react';
import { atmosphere } from '../../lib/atmosphere';

/**
 * A ring that trails the pointer and inverts what it passes over. Over areas marked
 * `data-cursor="Label"` it becomes a pill with that word — "Терминал", "Открыть".
 * Fine pointers only; the native cursor stays everywhere except those areas.
 */
export function Cursor() {
  const [enabled, setEnabled] = useState(false);
  const ring = useRef<HTMLDivElement>(null);
  const bubble = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState('');

  useEffect(() => {
    const media = window.matchMedia(
      '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
    );
    const update = () => setEnabled(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    document.documentElement.classList.add('has-cursor');
    const target = { x: -100, y: -100 };
    const position = { x: -100, y: -100 };
    let hovering = false;
    let frame = 0;
    const move = (event: PointerEvent) => {
      target.x = event.clientX;
      target.y = event.clientY;
      const element = event.target instanceof Element ? event.target : null;
      const zone = element?.closest<HTMLElement>('[data-cursor]');
      setLabel(zone?.dataset.cursor ?? '');
      hovering = Boolean(element?.closest('a, button, [role="tab"], [role="option"], input'));
    };
    const tick = () => {
      position.x += (target.x - position.x) * 0.2;
      position.y += (target.y - position.y) * 0.2;
      const size = hovering ? 56 : 34;
      if (ring.current) {
        ring.current.style.transform = `translate3d(${position.x - size / 2}px, ${position.y - size / 2}px, 0)`;
        ring.current.style.width = ring.current.style.height = `${size}px`;
      }
      if (bubble.current)
        bubble.current.style.transform = `translate3d(${position.x}px, ${position.y}px, 0) translate(-50%, -50%)`;
      frame = requestAnimationFrame(tick);
    };
    const leave = () => {
      target.x = target.y = -100;
      atmosphere.pointer.active = false;
    };
    window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerleave', leave);
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', move);
      document.removeEventListener('pointerleave', leave);
      document.documentElement.classList.remove('has-cursor');
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[70]">
      <div
        ref={ring}
        className="cursor-ring absolute top-0 left-0 rounded-full"
        style={{ opacity: label ? 0 : 1 }}
      />
      <div ref={bubble} className="absolute top-0 left-0">
        <div
          className="cursor-label flex items-center gap-2 rounded-full bg-pollen px-5 py-3 text-[14px] font-medium whitespace-nowrap text-[#14211c] shadow-[0_10px_40px_-10px_#f4c362aa]"
          style={{ opacity: label ? 1 : 0, transform: `scale(${label ? 1 : 0.4})` }}
        >
          <span className="size-1.5 rounded-full bg-[#14211c]" />
          {label}
        </div>
      </div>
    </div>
  );
}

import { useEffect, useRef } from 'react';
import { motionQuery } from '../../lib/atmosphere';

/**
 * Types a phrase, holds it, deletes it and types the next one. The first phrase is in the
 * markup, so the line reads correctly without JavaScript and with reduced motion.
 */
export function RotatingType({ phrases, className }: { phrases: string[]; className?: string }) {
  const text = useRef<HTMLSpanElement>(null);
  const key = phrases.join('|');

  useEffect(() => {
    const node = text.current;
    if (!node || phrases.length < 2 || window.matchMedia(motionQuery).matches) return;
    let index = 0;
    let shown = phrases[0].length;
    let deleting = false;
    let timer = 0;
    const step = () => {
      const target = phrases[index];
      if (!deleting && shown < target.length) shown += 1;
      else if (!deleting) {
        deleting = true;
        timer = window.setTimeout(step, 1900);
        return;
      } else if (shown > 0) shown -= 1;
      else {
        deleting = false;
        index = (index + 1) % phrases.length;
        timer = window.setTimeout(step, 260);
        return;
      }
      node.textContent = phrases[index].slice(0, shown);
      timer = window.setTimeout(step, deleting ? 24 : 42 + Math.random() * 40);
    };
    node.textContent = phrases[0];
    deleting = true;
    timer = window.setTimeout(step, 2600);
    return () => window.clearTimeout(timer);
  }, [key]);

  return (
    <span className={className}>
      <span ref={text}>{phrases[0]}</span>
      <span className="type-caret" aria-hidden="true" />
    </span>
  );
}

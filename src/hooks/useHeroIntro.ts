import { useEffect } from 'react';
import type { RefObject } from 'react';

const ease = 'cubic-bezier(0.19, 1, 0.22, 1)';

/**
 * The one orchestrated moment of the page. A pen of pollen light writes "morpho"
 * across the sky while the butterfly flies in, then the signature dissolves and the
 * headline condenses out of the haze. `index.html` adds `html.intro` before paint only
 * when motion is allowed and the page is opened without an anchor; any scroll, click
 * or key press finishes the sequence immediately.
 */
export function useHeroIntro(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const html = document.documentElement;
    const scope = root.current;
    if (!scope || !html.classList.contains('intro')) return;
    const signature = scope.querySelector<SVGSVGElement>('[data-intro="signature"]');
    const lines = [...scope.querySelectorAll<HTMLElement>('[data-intro="line"]')];
    const rise = [...scope.querySelectorAll<HTMLElement>('[data-intro="rise"]')];
    const wide = window.matchMedia('(min-width: 851px)').matches;
    const animations: Animation[] = [];
    let timer = 0;
    let done = false;

    const finish = () => {
      if (done) return;
      done = true;
      window.clearTimeout(timer);
      animations.forEach((animation) => animation.cancel());
      html.classList.remove('intro');
      events.forEach((name) => window.removeEventListener(name, finish));
    };
    const events = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const;
    events.forEach((name) => window.addEventListener(name, finish, { passive: true, once: true }));

    const strokes = signature?.querySelectorAll('text') ?? [];
    strokes.forEach((stroke) =>
      animations.push(
        stroke.animate(
          [
            { strokeDashoffset: 2600, fillOpacity: 0, opacity: 0 },
            { strokeDashoffset: 2500, fillOpacity: 0, opacity: 1, offset: 0.04 },
            { strokeDashoffset: 0, fillOpacity: 0, opacity: 1, offset: 0.78 },
            { strokeDashoffset: 0, fillOpacity: 0.85, opacity: 1 },
          ],
          { duration: 2300, delay: 250, easing: 'cubic-bezier(.32,.12,.63,.95)', fill: 'both' },
        ),
      ),
    );

    timer = window.setTimeout(() => {
      if (signature)
        animations.push(
          signature.animate(
            [
              { opacity: 1, transform: 'none', filter: 'blur(0px)' },
              { opacity: 0, transform: 'translateY(-6%) scale(1.06)', filter: 'blur(16px)' },
            ],
            { duration: 1000, easing: ease, fill: 'forwards' },
          ),
        );
      lines.forEach((line, index) =>
        animations.push(
          line.animate(
            [
              {
                opacity: 0,
                transform: 'translateY(0.35em) scaleY(1.18)',
                filter: 'blur(20px)',
                ...(wide ? { letterSpacing: '0.04em' } : {}),
              },
              {
                opacity: 1,
                transform: 'none',
                filter: 'blur(0px)',
                ...(wide ? { letterSpacing: getComputedStyle(line).letterSpacing } : {}),
              },
            ],
            { duration: 1500, delay: 120 + index * 160, easing: ease, fill: 'both' },
          ),
        ),
      );
      rise.forEach((node, index) =>
        animations.push(
          node.animate(
            [
              { opacity: 0, transform: 'translateY(18px)' },
              { opacity: 1, transform: 'none' },
            ],
            { duration: 1200, delay: 650 + index * 110, easing: ease, fill: 'both' },
          ),
        ),
      );
      const last = animations[animations.length - 1];
      if (last) last.onfinish = finish;
      else finish();
    }, 2500);

    return finish;
  }, [root]);
}

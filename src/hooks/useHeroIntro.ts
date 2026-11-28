import { useEffect } from 'react';
import type { RefObject } from 'react';

const expo = 'cubic-bezier(0.19, 1, 0.22, 1)';

/**
 * The page's one orchestrated moment. A quiet line and a counter on paper, a forest
 * curtain rising, the page lifting into view and the letters of "morpho" rising from
 * their masks. `index.html` sets `html.intro` before paint only on a plain visit with
 * motion allowed; any scroll, click or key press finishes the sequence at once.
 */
export function useHeroIntro(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const html = document.documentElement;
    const hero = root.current;
    const preloader = document.querySelector<HTMLElement>('.preloader');
    if (!hero || !preloader || !html.classList.contains('intro')) return;

    const animations: Animation[] = [];
    const timers: number[] = [];
    let frame = 0;
    let done = false;
    const events = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const;

    const finish = () => {
      if (done) return;
      done = true;
      timers.forEach((timer) => window.clearTimeout(timer));
      cancelAnimationFrame(frame);
      animations.forEach((animation) => animation.cancel());
      html.classList.remove('intro');
      events.forEach((name) => window.removeEventListener(name, finish));
    };
    events.forEach((name) => window.addEventListener(name, finish, { passive: true, once: true }));

    const line = preloader.querySelector<HTMLElement>('[data-pre-line]');
    const count = preloader.querySelector<HTMLElement>('[data-pre-count]');
    const ink = preloader.querySelector<HTMLElement>('[data-pre-ink]');
    const letters = [...hero.querySelectorAll<HTMLElement>('[data-letter]')];
    const rise = [...hero.querySelectorAll<HTMLElement>('[data-intro="rise"]')];

    if (line)
      animations.push(
        line.animate(
          [
            { opacity: 0, transform: 'translateY(8px)' },
            { opacity: 1, transform: 'none' },
          ],
          { duration: 600, easing: expo, fill: 'both' },
        ),
      );

    const start = performance.now();
    const countUp = (now: number) => {
      const progress = Math.min(1, (now - start) / 1100);
      if (count) count.textContent = String(Math.round(progress ** 0.7 * 100));
      if (progress < 1) frame = requestAnimationFrame(countUp);
    };
    frame = requestAnimationFrame(countUp);

    if (ink)
      animations.push(
        ink.animate([{ transform: 'translateY(100%)' }, { transform: 'translateY(0%)' }], {
          duration: 650,
          delay: 1050,
          easing: 'cubic-bezier(0.76, 0, 0.24, 1)',
          fill: 'both',
        }),
      );

    timers.push(
      window.setTimeout(() => {
        animations.push(
          preloader.animate([{ transform: 'translateY(0%)' }, { transform: 'translateY(-100%)' }], {
            duration: 900,
            easing: 'cubic-bezier(0.76, 0, 0.24, 1)',
            fill: 'forwards',
          }),
        );
        letters.forEach((letter, index) =>
          animations.push(
            letter.animate(
              [
                { transform: 'translateY(105%) rotate(4deg)' },
                { transform: 'translateY(0%) rotate(0deg)' },
              ],
              { duration: 1300, delay: 320 + index * 70, easing: expo, fill: 'both' },
            ),
          ),
        );
        rise.forEach((node, index) =>
          animations.push(
            node.animate(
              [
                { opacity: 0, transform: 'translateY(14px)' },
                { opacity: 1, transform: 'none' },
              ],
              { duration: 1000, delay: 900 + index * 90, easing: expo, fill: 'both' },
            ),
          ),
        );
        const last = animations[animations.length - 1];
        if (last) last.onfinish = finish;
      }, 1750),
    );

    return finish;
  }, [root]);
}

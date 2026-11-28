import { useEffect } from 'react';
import type { RefObject } from 'react';

const expo = 'cubic-bezier(0.19, 1, 0.22, 1)';
const glyphs = 'абвгдежзиклмнопрстуфхцчшэюяabcdefghijklmnopqrstuvwxyz0123456789';

/**
 * The page's one orchestrated moment. A quiet line and a counter on paper, a forest
 * curtain rising, the page lifting into view and the letters of "morpho" rising from
 * their masks; then the headline types itself behind a pollen caret while the small
 * captions decode from random letters. `index.html` sets `html.intro` before paint only
 * on a plain visit with motion allowed; any scroll, click or key press shows everything.
 */
export function useHeroIntro(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const html = document.documentElement;
    const hero = root.current;
    const preloader = document.querySelector<HTMLElement>('.preloader');
    if (!hero || !preloader || !html.classList.contains('intro')) return;

    const animations: Animation[] = [];
    const timers: number[] = [];
    const frames: number[] = [];
    let done = false;
    const events = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const;

    const lines = [...hero.querySelectorAll<HTMLElement>('[data-typed-line]')];
    const caret = hero.querySelector<HTMLElement>('[data-type-caret]');
    const scrambles = [...hero.querySelectorAll<HTMLElement>('[data-scramble]')];
    const finals = scrambles.map((node) => node.textContent ?? '');
    const restore = () => {
      lines.forEach((line) => (line.textContent = line.dataset.typedLine ?? ''));
      if (caret && lines.length) lines[lines.length - 1].after(caret);
      scrambles.forEach((node, index) => (node.textContent = finals[index]));
    };

    const finish = () => {
      if (done) return;
      done = true;
      timers.forEach((timer) => window.clearTimeout(timer));
      frames.forEach((frame) => cancelAnimationFrame(frame));
      animations.forEach((animation) => animation.cancel());
      restore();
      html.classList.remove('intro');
      events.forEach((name) => window.removeEventListener(name, finish));
    };
    events.forEach((name) => window.addEventListener(name, finish, { passive: true, once: true }));

    // The headline waits, empty, behind the curtain.
    lines.forEach((line) => (line.textContent = ''));
    if (caret && lines[0]) lines[0].after(caret);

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
      if (progress < 1) frames.push(requestAnimationFrame(countUp));
    };
    frames.push(requestAnimationFrame(countUp));

    if (ink)
      animations.push(
        ink.animate([{ transform: 'translateY(100%)' }, { transform: 'translateY(0%)' }], {
          duration: 650,
          delay: 1050,
          easing: 'cubic-bezier(0.76, 0, 0.24, 1)',
          fill: 'both',
        }),
      );

    // Type the headline character by character, pausing at the end of a sentence.
    const type = (lineIndex: number, shown: number) => {
      const current = lines[lineIndex];
      if (!current) return finish();
      const text = current.dataset.typedLine ?? '';
      if (caret && current.nextSibling !== caret) current.after(caret);
      if (shown > text.length) {
        timers.push(window.setTimeout(() => type(lineIndex + 1, 1), 180));
        return;
      }
      current.textContent = text.slice(0, shown);
      const char = text[shown - 1];
      const pause = char === '.' ? 320 : char === ' ' ? 70 : 34 + Math.random() * 38;
      timers.push(window.setTimeout(() => type(lineIndex, shown + 1), pause));
    };

    // Captions decode from random letters into their final text.
    const decode = (node: HTMLElement, final: string, delay: number) => {
      const begin = performance.now() + delay;
      const tick = (now: number) => {
        const progress = Math.max(0, Math.min(1, (now - begin) / 800));
        const fixed = Math.floor(progress * final.length);
        node.textContent =
          final.slice(0, fixed) +
          final
            .slice(fixed)
            .replace(/\S/g, () => glyphs[Math.floor(Math.random() * glyphs.length)]);
        if (progress < 1) frames.push(requestAnimationFrame(tick));
      };
      frames.push(requestAnimationFrame(tick));
    };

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
        scrambles.forEach((node, index) => decode(node, finals[index], 1000 + index * 110));
        timers.push(window.setTimeout(() => type(0, 1), 750));
      }, 1750),
    );

    return finish;
  }, [root]);
}

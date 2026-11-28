import { useEffect } from 'react';
import type { RefObject } from 'react';

/**
 * Always types the hero: first the letters of "morpho", then the headline behind a
 * pollen caret. Runs on every visit (also with an anchor or reduced motion); when the
 * preloader is showing it waits for the curtain to lift. Any input finishes it at once.
 */
export function useTypeHero(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const hero = root.current;
    if (!hero) return;
    const letters = [...hero.querySelectorAll<HTMLElement>('[data-letter]')];
    const lines = [...hero.querySelectorAll<HTMLElement>('[data-typed-line]')];
    const caret = hero.querySelector<HTMLElement>('[data-type-caret]');
    const timers: number[] = [];
    let done = false;
    const events = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const;

    const finish = () => {
      if (done) return;
      done = true;
      timers.forEach((timer) => window.clearTimeout(timer));
      letters.forEach((letter) => (letter.style.visibility = ''));
      lines.forEach((line) => (line.textContent = line.dataset.typedLine ?? ''));
      if (caret && lines.length) lines[lines.length - 1].after(caret);
      events.forEach((name) => window.removeEventListener(name, finish));
    };

    letters.forEach((letter) => (letter.style.visibility = 'hidden'));
    lines.forEach((line) => (line.textContent = ''));
    if (caret && lines[0]) lines[0].after(caret);

    const typeLine = (index: number, shown: number) => {
      const current = lines[index];
      if (!current) return finish();
      const text = current.dataset.typedLine ?? '';
      if (caret && current.nextSibling !== caret) current.after(caret);
      if (shown > text.length) {
        timers.push(window.setTimeout(() => typeLine(index + 1, 1), 180));
        return;
      }
      current.textContent = text.slice(0, shown);
      const char = text[shown - 1];
      const pause = char === '.' ? 320 : char === ' ' ? 70 : 38 + Math.random() * 40;
      timers.push(window.setTimeout(() => typeLine(index, shown + 1), pause));
    };
    const typeLetters = (index: number) => {
      if (index >= letters.length) {
        timers.push(window.setTimeout(() => typeLine(0, 1), 300));
        return;
      }
      letters[index].style.visibility = '';
      timers.push(window.setTimeout(() => typeLetters(index + 1), 110));
    };

    const intro = document.documentElement.classList.contains('intro');
    timers.push(window.setTimeout(() => typeLetters(0), intro ? 2000 : 250));
    timers.push(
      window.setTimeout(
        () =>
          events.forEach((name) =>
            window.addEventListener(name, finish, { passive: true, once: true }),
          ),
        intro ? 2000 : 250,
      ),
    );
    return finish;
  }, [root]);
}

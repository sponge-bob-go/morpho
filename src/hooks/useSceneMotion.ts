import { useEffect } from 'react';
import type { RefObject } from 'react';
import { gsap, ScrollTrigger, useGSAP } from '../lib/animation';
import type { Language } from '../content/messages';

/**
 * Scroll direction for the whole page. Every effect is scrubbed to the scroll position,
 * so motion always answers the reader. Nothing runs with prefers-reduced-motion, and the
 * page is complete without these tweens (they only animate from a hidden state when active).
 */
export function useSceneMotion(root: RefObject<HTMLElement | null>, language: Language) {
  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add(
        { motion: '(prefers-reduced-motion: no-preference)', desktop: '(min-width: 851px)' },
        (context) => {
          if (!context.conditions?.motion) return;
          const desktop = Boolean(context.conditions.desktop);
          const scrub = (trigger: string | Element, start: string, end: string, value = 1) => ({
            trigger,
            start,
            end,
            scrub: value,
          });

          // Opening: the copy recedes into the sky (the valley planes move in ValleyParallax).
          gsap.to('[data-motion="hero-copy"]', {
            y: desktop ? -90 : -30,
            opacity: 0.15,
            filter: 'blur(4px)',
            ease: 'none',
            scrollTrigger: scrub('[data-scene="hero"]', '25% top', 'bottom top', 0.8),
          });
          gsap.to('[data-motion="hero-readout"]', {
            y: -160,
            ease: 'none',
            scrollTrigger: scrub('[data-scene="hero"]', 'top top', 'bottom top', 1),
          });

          // The terminal rises out of the valley and settles flat in front of the reader.
          gsap.fromTo(
            '[data-motion="terminal"]',
            {
              y: desktop ? 140 : 40,
              rotationX: desktop ? 26 : 10,
              scale: desktop ? 0.9 : 0.97,
            },
            {
              y: 0,
              rotationX: 0,
              scale: 1,
              ease: 'none',
              scrollTrigger: scrub('#workspace', 'top 95%', 'top 10%', 1),
            },
          );
          gsap.fromTo(
            '[data-motion="terminal-halo"]',
            { opacity: 0.2, scale: 0.8 },
            {
              opacity: 1,
              scale: 1,
              ease: 'none',
              scrollTrigger: scrub('#workspace', 'top 90%', 'top 20%', 1),
            },
          );

          // Manifesto: words light up one after another.
          gsap.fromTo(
            '[data-word]',
            { opacity: 0.14, filter: 'blur(3px)' },
            {
              opacity: 1,
              filter: 'blur(0px)',
              stagger: 0.12,
              ease: 'none',
              scrollTrigger: scrub('[data-scene="interlude"]', 'top 70%', 'center 45%', 0.6),
            },
          );
          gsap.fromTo(
            '[data-motion="interlude-landscape"]',
            { y: '-6%' },
            {
              y: '6%',
              ease: 'none',
              scrollTrigger: scrub('[data-scene="interlude"]', 'top bottom', 'bottom top', 1.2),
            },
          );

          // Feature cards stack: each one recedes as the next slides over it.
          const cards = root.current?.querySelectorAll<HTMLElement>('[data-scene="instrument"]');
          cards?.forEach((scene, index) => {
            gsap.fromTo(
              scene.querySelector('[data-motion="plant"]'),
              { y: desktop ? 50 : 16, rotation: -2 },
              {
                y: desktop ? -50 : -16,
                rotation: 2,
                ease: 'none',
                scrollTrigger: scrub(scene, 'top bottom', 'bottom top', 1.2),
              },
            );
            gsap.fromTo(
              scene.querySelector('[data-motion="chip"]'),
              { y: 40 },
              { y: -30, ease: 'none', scrollTrigger: scrub(scene, 'top bottom', 'bottom top', 1) },
            );
            const next = cards[index + 1];
            if (!desktop || !next) return;
            const recede = scrub(next, 'top bottom', 'top 20%', 0.6);
            gsap.to(scene.querySelector('[data-card]'), {
              scale: 0.93,
              ease: 'none',
              scrollTrigger: recede,
            });
            gsap.to(scene.querySelector('[data-dim]'), {
              opacity: 0.28,
              ease: 'none',
              scrollTrigger: { ...recede },
            });
          });

          // Agent constellation: connections draw in, nodes arrive.
          const lines = gsap.utils.toArray<SVGPathElement>('[data-motion="diagram-line"]');
          lines.forEach((line) => {
            const length = line.getTotalLength();
            gsap.set(line, { strokeDasharray: length });
          });
          gsap
            .timeline({
              scrollTrigger: scrub('[data-scene="agent-diagram"]', 'top 85%', 'center 55%', 0.8),
            })
            .fromTo(
              lines,
              { strokeDashoffset: (_, target: SVGPathElement) => target.getTotalLength() },
              { strokeDashoffset: 0, stagger: 0.08, duration: 1 },
            )
            .fromTo(
              '[data-motion="diagram-node"]',
              { opacity: 0, y: 24 },
              { opacity: 1, y: 0, stagger: 0.1, duration: 0.6 },
              0,
            )
            .fromTo(
              '[data-motion="hub-glow"]',
              { scale: 0.4, opacity: 0, transformOrigin: '50% 50%' },
              { scale: 1, opacity: 1, duration: 1 },
              0.3,
            );

          // Finale: the glow gathers as the reader arrives.
          gsap.fromTo(
            '[data-motion="access-glow"]',
            { scale: 0.6, opacity: 0.3 },
            {
              scale: 1.1,
              opacity: 1,
              ease: 'none',
              scrollTrigger: scrub('#access', 'top bottom', 'center center', 1),
            },
          );
          gsap.fromTo(
            '[data-motion="access-landscape"]',
            { yPercent: -6 },
            {
              yPercent: 6,
              ease: 'none',
              scrollTrigger: scrub('#access', 'top bottom', 'bottom top', 1.2),
            },
          );
        },
      );
      let alive = true;
      document.fonts.ready.then(() => {
        if (alive) ScrollTrigger.refresh();
      });
      return () => {
        alive = false;
        media.revert();
      };
    },
    { scope: root },
  );

  useEffect(() => {
    const frame = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(frame);
  }, [language]);
}

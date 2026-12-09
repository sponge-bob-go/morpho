import { useEffect } from 'react';
import type { RefObject } from 'react';
import { gsap, ScrollTrigger, useGSAP } from '../lib/animation';
import type { Language } from '../content/messages';

/**
 * Scroll direction for the whole page. Scrubbed effects follow the scroll position;
 * reveals play once when their block arrives. Nothing runs with prefers-reduced-motion,
 * and the page is complete without these tweens (they only animate from a hidden state
 * once they are active). The reel, the glance ribbon and the meadow own their motion.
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

          // The name lifts away slower than the page while the reel rises over it.
          gsap.to('[data-motion="wordmark"]', {
            yPercent: desktop ? -38 : -20,
            opacity: 0.35,
            ease: 'none',
            scrollTrigger: scrub('[data-scene="hero"]', 'top top', 'bottom top', 0.6),
          });

          // Headings: each line slides up out of its mask.
          gsap.utils.toArray<HTMLElement>('[data-reveal-group]').forEach((group) => {
            const lines = group.querySelectorAll('[data-reveal-line]');
            const words = group.querySelectorAll('[data-reveal-word]');
            const once = { trigger: group, start: 'top 82%', once: true };
            if (lines.length)
              gsap.fromTo(
                lines,
                { yPercent: 115, rotate: 2.5 },
                {
                  yPercent: 0,
                  rotate: 0,
                  duration: 1.2,
                  ease: 'expo.out',
                  stagger: 0.09,
                  scrollTrigger: once,
                },
              );
            if (words.length)
              gsap.fromTo(
                words,
                { yPercent: 115 },
                {
                  yPercent: 0,
                  duration: 1.1,
                  ease: 'expo.out',
                  stagger: 0.018,
                  scrollTrigger: { ...once },
                },
              );
          });

          // The terminal rises out of the dark and settles flat in front of the reader.
          gsap.fromTo(
            '[data-motion="terminal"]',
            { y: desktop ? 140 : 40, rotationX: desktop ? 24 : 8, scale: desktop ? 0.9 : 0.97 },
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

          // Manifesto: the panorama opens from a window to full bleed, words light up.
          gsap.fromTo(
            '[data-motion="interlude-landscape"]',
            {
              clipPath: desktop
                ? 'inset(14% 12% 14% 12% round 36px)'
                : 'inset(8% 5% 8% 5% round 22px)',
              y: '-4%',
            },
            {
              clipPath: 'inset(0% 0% 0% 0% round 0px)',
              y: '4%',
              ease: 'none',
              scrollTrigger: scrub('[data-scene="interlude"]', 'top bottom', 'top top', 0.8),
            },
          );
          gsap.fromTo(
            '[data-word]',
            { opacity: 0.14, filter: 'blur(3px)' },
            {
              opacity: 1,
              filter: 'blur(0px)',
              stagger: 0.12,
              ease: 'none',
              scrollTrigger: scrub('[data-scene="interlude"]', 'top 60%', 'center 45%', 0.6),
            },
          );

          // Capabilities: plate and product window move at different depths.
          root.current
            ?.querySelectorAll<HTMLElement>('[data-scene="instrument"]')
            .forEach((scene) => {
              gsap.fromTo(
                scene.querySelector('[data-motion="plant"]'),
                { yPercent: desktop ? 8 : 4 },
                {
                  yPercent: desktop ? -8 : -4,
                  ease: 'none',
                  scrollTrigger: scrub(scene, 'top bottom', 'bottom top', 1.2),
                },
              );
              gsap.fromTo(
                scene.querySelector('[data-motion="pip"]'),
                { y: desktop ? 70 : 24 },
                {
                  y: desktop ? -50 : -16,
                  ease: 'none',
                  scrollTrigger: scrub(scene, 'top bottom', 'bottom top', 1),
                },
              );
            });

          // Agent constellation: connections draw in, nodes arrive.
          const lines = gsap.utils.toArray<SVGPathElement>('[data-motion="diagram-line"]');
          lines.forEach((line) => gsap.set(line, { strokeDasharray: line.getTotalLength() }));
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

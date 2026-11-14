import { useEffect } from 'react';
import type { RefObject } from 'react';
import { gsap, ScrollTrigger, useGSAP } from '../lib/animation';
import type { Language } from '../content/messages';

export function useSceneMotion(root: RefObject<HTMLElement | null>, language: Language) {
  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add(
        { motion: '(prefers-reduced-motion: no-preference)', desktop: '(min-width: 851px)' },
        (context) => {
          if (!context.conditions?.motion) return;
          const desktop = context.conditions.desktop;
          gsap.to('[data-motion="opening-landscape"]', {
            y: desktop ? -65 : -25,
            ease: 'none',
            scrollTrigger: {
              trigger: '[data-scene="opening"]',
              start: 'top top',
              end: 'bottom top',
              scrub: 1.1,
            },
          });
          gsap.to('[data-motion="hero-butterfly"]', {
            y: desktop ? -34 : -12,
            x: desktop ? 14 : 5,
            rotation: 3,
            ease: 'none',
            scrollTrigger: {
              trigger: '[data-scene="hero"]',
              start: 'top top',
              end: 'bottom top',
              scrub: 1.1,
            },
          });
          gsap.fromTo(
            '[data-motion="terminal"]',
            { y: desktop ? 30 : 10, rotationX: desktop ? 2.5 : 0, scale: desktop ? 0.985 : 1 },
            {
              y: 0,
              rotationX: 0,
              scale: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: '#workspace',
                start: 'clamp(top 95%)',
                end: 'top 25%',
                scrub: 0.9,
              },
            },
          );
          root.current
            ?.querySelectorAll<HTMLElement>('[data-scene="instrument"]')
            .forEach((scene) => {
              gsap.fromTo(
                scene.querySelector('[data-motion="plant"]'),
                { y: desktop ? 30 : 12 },
                {
                  y: desktop ? -35 : -18,
                  ease: 'none',
                  scrollTrigger: {
                    trigger: scene,
                    start: 'top bottom',
                    end: 'bottom top',
                    scrub: 1.1,
                  },
                },
              );
              gsap.fromTo(
                scene.querySelector('[data-motion="instrument-panel"]'),
                { y: desktop ? 14 : 6 },
                {
                  y: desktop ? -12 : -5,
                  ease: 'none',
                  scrollTrigger: {
                    trigger: scene,
                    start: 'top 90%',
                    end: 'bottom 25%',
                    scrub: 0.9,
                  },
                },
              );
            });
          const line = root.current?.querySelector<SVGPathElement>('[data-motion="analysis-line"]');
          if (line) {
            const length = line.getTotalLength();
            gsap.fromTo(
              line,
              { strokeDasharray: length, strokeDashoffset: length * 0.4 },
              {
                strokeDashoffset: 0,
                ease: 'none',
                scrollTrigger: {
                  trigger: '[data-instrument="engine"]',
                  start: 'top 65%',
                  end: 'center 40%',
                  scrub: 0.8,
                },
              },
            );
          }
          gsap.fromTo(
            '[data-motion="agent-caveat"]',
            { backgroundColor: '#f8fbf7' },
            {
              backgroundColor: '#eaf1e6',
              ease: 'none',
              scrollTrigger: {
                trigger: '[data-instrument="agents"]',
                start: 'top 65%',
                end: 'center 40%',
                scrub: 0.8,
              },
            },
          );
          gsap.fromTo(
            '[data-motion="interlude-landscape"]',
            { y: -25 },
            {
              y: 30,
              ease: 'none',
              scrollTrigger: {
                trigger: '[data-scene="interlude"]',
                start: 'top bottom',
                end: 'bottom top',
                scrub: 1.2,
              },
            },
          );
          gsap.fromTo(
            '[data-motion="interlude-butterfly"]',
            { x: desktop ? -100 : -40, y: 20, rotation: -12 },
            {
              x: desktop ? 70 : 25,
              y: -25,
              rotation: -3,
              ease: 'none',
              scrollTrigger: {
                trigger: '[data-scene="interlude"]',
                start: 'top bottom',
                end: 'bottom top',
                scrub: 1.2,
              },
            },
          );
          const diagram = gsap.timeline({
            scrollTrigger: {
              trigger: '[data-scene="agent-diagram"]',
              start: 'top 80%',
              end: 'bottom 50%',
              scrub: 0.8,
            },
          });
          diagram
            .fromTo('[data-motion="diagram-line"]', { scaleX: 0.2 }, { scaleX: 1, duration: 1 })
            .fromTo(
              '[data-motion="diagram-connection"]',
              { '--impulse': '0%', '--impulse-opacity': 0 },
              { '--impulse': '95%', '--impulse-opacity': 1, duration: 1 },
              0.5,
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

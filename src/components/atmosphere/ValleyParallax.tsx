import { useRef } from 'react';
import { artwork } from '../../lib/assets';
import { gsap, useGSAP } from '../../lib/animation';

/**
 * The original valley photograph, cut into three depth planes — sky, misty hills and
 * the foreground canopy. At rest they line up into the untouched picture. On scroll the
 * camera descends: the canopy rises fastest and the terminal emerges from the forest.
 * A fine pointer moves the planes apart for a quiet sense of depth.
 */
export function ValleyParallax() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add(
        {
          motion: '(prefers-reduced-motion: no-preference)',
          desktop: '(min-width: 851px)',
          fine: '(hover: hover) and (pointer: fine)',
        },
        (context) => {
          const { motion, desktop, fine } = context.conditions ?? {};
          if (!motion) return;
          const depth = desktop ? 1 : 0.45;
          const scroll = {
            trigger: '[data-scene="opening"]',
            start: 'top top',
            end: 'bottom top',
            scrub: 1.1,
          };
          gsap.to('[data-plane="sky"]', {
            y: -70 * depth,
            scale: 1.05,
            ease: 'none',
            scrollTrigger: scroll,
          });
          gsap.to('[data-plane="hills"]', {
            y: -170 * depth,
            ease: 'none',
            scrollTrigger: { ...scroll },
          });
          gsap.to('[data-plane="canopy"]', {
            y: -380 * depth,
            scale: 1.06,
            ease: 'none',
            scrollTrigger: { ...scroll },
          });
          if (!fine || !desktop) return;
          const planes = (['sky', 'hills', 'canopy'] as const).map((name, index) => {
            const node = root.current?.querySelector(`[data-plane-inner="${name}"]`);
            const amount = [7, 16, 34][index];
            return {
              amount,
              x: gsap.quickTo(node ?? {}, 'x', { duration: 1.4, ease: 'power3.out' }),
              y: gsap.quickTo(node ?? {}, 'y', { duration: 1.4, ease: 'power3.out' }),
            };
          });
          const move = (event: PointerEvent) => {
            const px = event.clientX / window.innerWidth - 0.5;
            const py = event.clientY / window.innerHeight - 0.5;
            planes.forEach((plane) => {
              plane.x(-px * plane.amount);
              plane.y(-py * plane.amount * 0.45);
            });
          };
          window.addEventListener('pointermove', move, { passive: true });
          return () => window.removeEventListener('pointermove', move);
        },
      );
      return () => media.revert();
    },
    { scope: root },
  );

  return (
    <div
      ref={root}
      aria-hidden="true"
      className="absolute inset-x-0 top-0 -z-20 h-[calc(100svh+560px)] overflow-hidden"
    >
      <div className="absolute top-0 left-1/2 aspect-[1672/941] w-[max(100%,calc((100svh+620px)*1.777))] -translate-x-[54%] md:-translate-x-1/2">
        <div data-plane="sky" className="absolute inset-0 origin-[50%_70%]">
          <div data-plane-inner="sky" className="absolute -inset-[1.5%]">
            <img
              data-motion="opening-landscape"
              src={artwork.valley}
              alt=""
              width={1672}
              height={941}
              fetchPriority="high"
              className="valley-drift size-full max-w-none"
            />
          </div>
        </div>
        <div data-plane="hills" className="absolute inset-x-0 top-[66%] h-[34%]">
          <div data-plane-inner="hills" className="absolute -inset-x-[1.5%] inset-y-0">
            <img
              src={artwork.valleyHills}
              alt=""
              width={1672}
              height={320}
              className="size-full max-w-none"
            />
          </div>
        </div>
        <div
          data-plane="canopy"
          className="absolute inset-x-0 top-[69.93%] h-[30.07%] origin-bottom"
        >
          <div data-plane-inner="canopy" className="absolute -inset-x-[2.5%] inset-y-0">
            <img
              src={artwork.valleyCanopy}
              alt=""
              width={1672}
              height={283}
              className="size-full max-w-none"
            />
            {/* The forest floor continues below the photograph, into the terminal's night. */}
            <div className="absolute inset-x-0 top-[calc(100%-2px)] h-[900px] bg-[linear-gradient(180deg,#17271d_0%,#0c1512_30%)]" />
          </div>
        </div>
      </div>
      <div className="sky-veil absolute inset-0" />
      {/* Dusk settles over the lower valley so the terminal heading stays readable. */}
      <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_48%,#0c151266_66%,#0c1512cc_82%,#0c1512_100%)]" />
    </div>
  );
}

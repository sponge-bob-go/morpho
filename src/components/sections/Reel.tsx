import { useRef } from 'react';
import { Play } from 'lucide-react';
import { useLanguage } from '../../app/LanguageProvider';
import { artwork } from '../../lib/assets';
import { gsap, useGSAP } from '../../lib/animation';

/**
 * Morpho's "showreel": the original valley photograph, cut into sky, hills and canopy,
 * held in a pinned frame. As the reader scrolls the frame opens from a rounded card to
 * the full screen while the planes slide together into the picture; a fine pointer
 * moves them apart for depth. At rest (no motion, no JS) it is simply the photograph.
 */
export function Reel() {
  const { t } = useLanguage();
  const root = useRef<HTMLElement>(null);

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
          const depth = desktop ? 1 : 0.5;
          const opening = {
            trigger: root.current,
            start: 'top bottom',
            end: 'top top',
            scrub: 0.8,
          };
          const through = {
            trigger: root.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1,
          };
          gsap.fromTo(
            '[data-motion="reel-frame"]',
            {
              clipPath: desktop
                ? 'inset(16% 20% 0% 20% round 28px)'
                : 'inset(10% 6% 0% 6% round 20px)',
            },
            { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none', scrollTrigger: opening },
          );
          gsap.fromTo(
            '[data-plane="sky"]',
            { scale: 1.22 },
            { scale: 1.02, ease: 'none', scrollTrigger: through },
          );
          gsap.fromTo(
            '[data-plane="hills"]',
            { y: 140 * depth },
            { y: -60 * depth, ease: 'none', scrollTrigger: { ...through } },
          );
          gsap.fromTo(
            '[data-plane="canopy"]',
            { y: 320 * depth },
            { y: -180 * depth, ease: 'none', scrollTrigger: { ...through } },
          );
          gsap.fromTo(
            '[data-motion="reel-title"]',
            { scale: 0.82, opacity: 0.4 },
            { scale: 1, opacity: 1, ease: 'none', scrollTrigger: { ...opening } },
          );
          if (!fine || !desktop) return;
          const planes = (['sky', 'hills', 'canopy'] as const).map((name, index) => {
            const node = root.current?.querySelector(`[data-plane-inner="${name}"]`) ?? {};
            const amount = [8, 18, 38][index];
            return {
              amount,
              x: gsap.quickTo(node, 'x', { duration: 1.4, ease: 'power3.out' }),
              y: gsap.quickTo(node, 'y', { duration: 1.4, ease: 'power3.out' }),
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
    <section
      ref={root}
      id="reel"
      data-scene="reel"
      data-atmosphere="sky"
      aria-label={t('reelTitle')}
      className="relative h-[200svh] bg-paper md:h-[230svh]"
    >
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <div
          data-motion="reel-frame"
          data-cursor={`▶ ${t('cursorTerminal')}`}
          className="absolute inset-0 bg-[#9fb1ad]"
        >
          <div className="absolute bottom-0 left-1/2 aspect-[1672/941] w-[max(100%,177.8svh)] -translate-x-1/2">
            <div data-plane="sky" className="absolute inset-0 origin-[50%_75%]">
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
            <div data-plane="canopy" className="absolute inset-x-0 top-[69.93%] h-[30.07%]">
              <div data-plane-inner="canopy" className="absolute -inset-x-[2.5%] inset-y-0">
                <img
                  src={artwork.valleyCanopy}
                  alt=""
                  width={1672}
                  height={283}
                  className="size-full max-w-none"
                />
                <div className="absolute inset-x-0 top-[calc(100%-2px)] h-[900px] bg-[linear-gradient(180deg,#17271d_0%,#0c1512_30%)]" />
              </div>
            </div>
          </div>
          <div className="night-veil absolute inset-0" />
          <div className="absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_45%,transparent,#0c151240)]" />
          <div className="absolute inset-0 grid place-items-center text-center text-white">
            <div data-motion="reel-title">
              <p className="text-[clamp(40px,7vw,104px)] leading-none font-[450] tracking-[-0.05em] drop-shadow-[0_2px_30px_#0c151266]">
                {t('reelTitle')}
              </p>
              <a
                href="#workspace"
                className="mt-6 inline-flex min-h-11 items-center gap-2.5 rounded-full px-4 text-[14px] text-white/90 transition-colors hover:text-white"
              >
                <Play size={13} fill="currentColor" aria-hidden="true" />
                {t('reelCue')}
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

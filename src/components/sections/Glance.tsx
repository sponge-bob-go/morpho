import { useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { useLanguage } from '../../app/LanguageProvider';
import { getGlance } from '../../data/glance';
import { gsap, useGSAP } from '../../lib/animation';
import { cn } from '../../lib/cn';
import { Container } from '../ui/Container';

/**
 * Morpho at a glance: a ribbon of cards that travels sideways while the page scrolls
 * down (pinned on desktop). On touch screens it is a plain horizontal scroller.
 */
export function Glance() {
  const { t, language } = useLanguage();
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const cards = getGlance(language);

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add('(prefers-reduced-motion: no-preference) and (min-width: 851px)', () => {
        const element = track.current;
        if (!element) return;
        const distance = () => element.scrollWidth - element.clientWidth;
        gsap.to(element, {
          x: () => -distance(),
          ease: 'none',
          scrollTrigger: {
            trigger: root.current,
            start: 'top top',
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
          },
        });
        gsap.utils.toArray<HTMLElement>('[data-glance-image]').forEach((image) => {
          gsap.fromTo(
            image,
            { xPercent: 8 },
            {
              xPercent: -8,
              ease: 'none',
              scrollTrigger: {
                trigger: root.current,
                start: 'top top',
                end: () => `+=${distance()}`,
                scrub: 1,
              },
            },
          );
        });
      });
      return () => media.revert();
    },
    { scope: root, dependencies: [language] },
  );

  return (
    <section
      ref={root}
      id="glance"
      data-atmosphere="light"
      aria-labelledby="glance-title"
      className="relative overflow-hidden bg-paper py-20 md:flex md:h-[100svh] md:flex-col md:justify-center md:py-0"
    >
      <Container className="mb-8 flex items-end justify-between gap-6 border-b border-line pb-4 md:mb-10">
        <h2
          id="glance-title"
          className="text-[clamp(26px,3vw,40px)] leading-none font-[460] tracking-[-0.035em]"
        >
          {t('glanceTitle')}
        </h2>
        <a
          href="/app.html"
          className="link-underline relative inline-flex items-center gap-1.5 text-[14px]"
        >
          {t('openApp')}
          <ArrowUpRight size={15} aria-hidden="true" />
        </a>
      </Container>
      <div
        ref={track}
        data-cursor={t('cursorDrag')}
        className="flex snap-x snap-mandatory gap-4 overflow-x-auto px-gutter pb-2 md:snap-none md:overflow-visible md:pb-0"
      >
        {cards.map((card, index) =>
          card.kind === 'fact' ? (
            <article
              key={index}
              className={cn(
                'flex h-[min(62svh,460px)] w-[min(78vw,340px)] shrink-0 snap-start flex-col justify-between rounded-[20px] p-6',
                card.tone === 'dark'
                  ? 'bg-forest text-terminal-ink'
                  : 'bg-cream text-ink ring-1 ring-line',
              )}
            >
              <span className="text-[clamp(72px,7vw,112px)] leading-[0.85] font-[460] tracking-[-0.06em]">
                {card.figure}
              </span>
              <div>
                <p className="text-[18px] leading-[1.25] font-medium tracking-[-0.015em]">
                  {card.text}
                </p>
                {card.note && <p className="mt-2 text-[14px] opacity-60">{card.note}</p>}
              </div>
            </article>
          ) : (
            <article
              key={index}
              className="relative h-[min(62svh,460px)] w-[min(78vw,340px)] shrink-0 snap-start overflow-hidden rounded-[20px]"
              style={{ background: card.surface }}
            >
              <img
                data-glance-image
                src={card.image}
                alt=""
                loading="lazy"
                className="absolute inset-0 size-full scale-110 object-cover"
              />
              <span className="glass absolute bottom-4 left-4 rounded-full px-3.5 py-1.5 text-[13px] text-ink">
                {card.caption}
              </span>
            </article>
          ),
        )}
      </div>
    </section>
  );
}

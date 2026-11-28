import { Fragment, useEffect, useRef } from 'react';
import { useLanguage } from '../../app/LanguageProvider';
import { artwork } from '../../lib/assets';
import { motionQuery } from '../../lib/atmosphere';

/**
 * Oversized running words. They drift on their own, speed up with the scroll and turn
 * round when the reader scrolls back — the band answers the hand that moves the page.
 */
export function Marquee() {
  const { t } = useLanguage();
  const track = useRef<HTMLDivElement>(null);
  const words = t('marqueeWords').split('|');

  useEffect(() => {
    const element = track.current;
    if (!element || window.matchMedia(motionQuery).matches) return;
    let x = 0;
    let direction = -1;
    let boost = 0;
    let lastScroll = window.scrollY;
    let frame = 0;
    const tick = () => {
      const delta = window.scrollY - lastScroll;
      lastScroll = window.scrollY;
      if (Math.abs(delta) > 0.5) direction = delta > 0 ? -1 : 1;
      boost += (Math.min(18, Math.abs(delta) * 0.9) - boost) * 0.12;
      x += direction * (0.55 + boost);
      const half = element.scrollWidth / 2;
      if (half > 0) {
        if (x <= -half) x += half;
        if (x > 0) x -= half;
      }
      element.style.transform = `translate3d(${x}px, 0, 0)`;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <section
      aria-hidden="true"
      data-atmosphere="light"
      className="overflow-hidden bg-paper py-12 sm:py-20"
    >
      <div ref={track} className="flex w-max will-change-transform">
        {[0, 1].map((copy) => (
          <div key={copy} className="flex shrink-0 items-center">
            {words.map((word, index) => (
              <Fragment key={word}>
                <span
                  className={
                    'px-[2.2vw] text-[clamp(64px,12.5vw,210px)] leading-[0.9] font-[480] tracking-[-0.06em] whitespace-nowrap ' +
                    (index % 2 === 1 ? 'marquee-outline' : 'text-ink')
                  }
                >
                  {word}
                </span>
                <span className="inline-flex h-[clamp(40px,6vw,96px)] shrink-0 -rotate-12">
                  <img src={artwork.wingLeft} alt="" className="h-full w-auto" />
                  <img src={artwork.wingRight} alt="" className="h-full w-auto" />
                </span>
              </Fragment>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}

import { useRef } from 'react';
import { ArrowDown } from 'lucide-react';
import { useLanguage } from '../../app/LanguageProvider';
import { useHeroIntro } from '../../hooks/useHeroIntro';
import { RichText } from '../ui/RichText';

/**
 * The opening in an agency manner: the name set across the full width, and everything
 * else in small, exact type along the bottom edge.
 */
export function Hero() {
  const { t } = useLanguage();
  const section = useRef<HTMLElement>(null);
  useHeroIntro(section);
  const lines = t('heroTitle')
    .replace(/\*/g, '')
    .split(/<br\s*\/?\s*>/i);
  return (
    <section
      ref={section}
      data-scene="hero"
      data-atmosphere="light"
      aria-labelledby="hero-title"
      className="relative flex h-[100svh] min-h-[560px] flex-col bg-paper text-ink"
    >
      <div className="px-gutter pt-[92px] sm:pt-[100px]">
        <div
          data-motion="wordmark"
          aria-hidden="true"
          className="flex items-baseline overflow-hidden pb-[0.04em] text-[26vw] leading-[0.78] font-[520] tracking-[-0.075em] select-none"
        >
          {'morpho'.split('').map((letter, index) => (
            <span key={index} data-letter className="inline-block will-change-transform">
              {letter}
            </span>
          ))}
          <span
            data-letter
            className="ml-[0.02em] inline-block size-[0.13em] rounded-full bg-pollen shadow-[0_0_0.2em_0.04em_#f4c36299]"
          />
        </div>
      </div>
      <span
        data-butterfly-anchor="hero"
        data-scale="0.62"
        data-scale-mobile="0.5"
        data-focus="0.35"
        data-side="1"
        aria-hidden="true"
        className="absolute top-[112px] right-[19%] size-px sm:top-[130px]"
      />

      <div className="mt-auto grid grid-cols-[1fr_auto] items-end gap-x-8 gap-y-4 px-gutter pb-6 sm:grid-cols-[auto_auto_1fr_auto] sm:pb-7">
        <h1
          id="hero-title"
          data-intro="rise"
          className="col-span-2 text-[clamp(22px,6vw,28px)] leading-[1.12] font-medium tracking-[-0.03em] sm:col-span-1 sm:text-[clamp(18px,1.6vw,24px)]"
        >
          {lines.map((line, index) => [
            index > 0 && ' ',
            <span key={line} className={index === 0 ? 'block' : 'block text-ink/55'}>
              {line}
            </span>,
          ])}
        </h1>
        <p
          data-intro="rise"
          className="text-[14px] leading-[1.3] text-ink/80 sm:ml-10 sm:text-[15px]"
        >
          <RichText text={t('heroKicker')} />
        </p>
        <p
          data-intro="rise"
          className="hidden text-[15px] leading-[1.3] text-ink/80 sm:ml-10 sm:block"
        >
          <RichText text={t('heroAside')} />
        </p>
        <a
          href="#reel"
          data-intro="rise"
          aria-label={t('reelCue')}
          className="grid size-11 place-items-center justify-self-end rounded-full text-ink/80 transition-colors hover:text-ink"
        >
          <ArrowDown size={20} strokeWidth={1.5} />
        </a>
      </div>
    </section>
  );
}

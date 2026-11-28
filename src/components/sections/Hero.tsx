import { useRef } from 'react';
import { ArrowDown } from 'lucide-react';
import { useLanguage } from '../../app/LanguageProvider';
import { useHeroIntro } from '../../hooks/useHeroIntro';
import { useTypeHero } from '../../hooks/useTypeHero';
import { RotatingType } from '../ui/RotatingType';
import { plainText } from '../ui/RichText';

/**
 * The opening in an agency manner: the name set across the full width, the headline
 * typed beneath it with a pollen caret, a live line of what the agent is checking, and
 * small exact type along the bottom edge. The full text is always in the markup.
 */
export function Hero() {
  const { t, language } = useLanguage();
  const section = useRef<HTMLElement>(null);
  useHeroIntro(section);
  useTypeHero(section);
  const lines = t('heroTitle')
    .replace(/\*/g, '')
    .split(/<br\s*\/?\s*>/i);
  const bottom = [t('heroKicker'), t('heroAside')].map((text) => text.split(/<br\s*\/?\s*>/i));

  return (
    <section
      ref={section}
      data-scene="hero"
      data-atmosphere="light"
      aria-labelledby="hero-title"
      className="relative flex h-[100svh] min-h-[620px] flex-col bg-paper text-ink"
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

      <div className="mt-8 grid flex-1 content-center gap-6 px-gutter sm:mt-4 md:grid-cols-[1.3fr_1fr] md:items-end md:gap-10">
        <h1
          id="hero-title"
          className="text-[clamp(30px,8.6vw,44px)] leading-[1.02] font-[460] tracking-[-0.045em] sm:text-[clamp(40px,5vw,76px)]"
        >
          <span className="sr-only">{plainText(t('heroTitle'))}</span>
          <span aria-hidden="true" data-typed-title>
            {lines.map((line, index) => (
              <span key={line} className={index === 0 ? 'block' : 'block text-ink/50'}>
                <span data-typed-line={line}>{line}</span>
                {index === lines.length - 1 && <span data-type-caret className="type-caret" />}
              </span>
            ))}
          </span>
        </h1>
        <p
          data-intro="rise"
          className="flex flex-wrap items-baseline gap-x-2 text-[15px] leading-[1.4] md:justify-self-end md:pb-2 md:text-right"
        >
          <span className="text-ink/55">{t('heroWatchLabel')}:</span>
          <RotatingType phrases={t('heroWatch').split('|')} className="font-medium" />
          <span className="rounded-full border border-ink/15 px-2 py-px text-[11px] text-ink/55">
            {language === 'ru' ? 'демо' : 'demo'}
          </span>
        </p>
      </div>

      <div className="grid grid-cols-[1fr_auto] items-end gap-x-8 gap-y-3 border-t border-ink/10 px-gutter pt-4 pb-5 sm:mx-[var(--spacing-gutter)] sm:grid-cols-[auto_auto_1fr_auto] sm:px-0 sm:pb-6">
        {bottom.map((text, index) => (
          <p
            key={index}
            data-intro="rise"
            className={
              'text-[14px] leading-[1.3] text-ink/75 sm:text-[15px] ' +
              (index === 1 ? 'hidden sm:ml-10 sm:block' : '')
            }
          >
            {text.map((line) => (
              <span key={line} data-scramble className="block">
                {line}
              </span>
            ))}
          </p>
        ))}
        <a
          href="#reel"
          data-intro="rise"
          aria-label={t('reelCue')}
          className="col-start-2 row-start-1 grid size-11 place-items-center justify-self-end rounded-full text-ink/80 transition-colors hover:text-ink sm:col-start-4"
        >
          <ArrowDown size={20} strokeWidth={1.5} />
        </a>
      </div>
    </section>
  );
}

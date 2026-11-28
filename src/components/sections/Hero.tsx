import { useRef } from 'react';
import { useLanguage } from '../../app/LanguageProvider';
import { useHeroIntro } from '../../hooks/useHeroIntro';
import { getToken } from '../../data/tokens';
import { Container } from '../ui/Container';
import { ButtonLink, GlassLink } from '../ui/Button';
import { RichText } from '../ui/RichText';

export function Hero() {
  const { t } = useLanguage();
  const fern = getToken('FERN');
  const section = useRef<HTMLElement>(null);
  useHeroIntro(section);
  const lines = t('heroTitle').split(/<br\s*\/?\s*>/i);
  return (
    <section
      ref={section}
      data-scene="hero"
      data-atmosphere="sky"
      aria-labelledby="hero-title"
      className="relative flex min-h-[100svh] flex-col"
    >
      <Container className="relative flex flex-1 flex-col pt-[128px] pb-10 text-ink sm:pt-[150px] md:pt-[170px]">
        <svg
          data-intro="signature"
          aria-hidden="true"
          viewBox="0 0 1000 300"
          className="signature pointer-events-none absolute inset-x-0 top-[22%] z-20 mx-auto w-[min(92%,1100px)] overflow-visible"
        >
          <text
            x="500"
            y="215"
            textAnchor="middle"
            fontFamily="Cormorant, serif"
            fontStyle="italic"
            fontWeight={500}
            fontSize={300}
          >
            morpho
          </text>
        </svg>
        <div data-motion="hero-copy" className="relative z-10 max-w-[1100px]">
          <p data-intro="rise" className="label text-ink/75">
            <span className="pollen-dot live" aria-hidden="true" />
            {t('heroEyebrow')}
          </p>
          <h1
            id="hero-title"
            className="t-display mt-7 text-[clamp(40px,11.2vw,58px)] sm:text-[clamp(58px,9vw,96px)] lg:text-[clamp(96px,8.4vw,132px)]"
          >
            {lines.map((line, index) => [
              index > 0 && ' ',
              <span key={line} data-intro="line" className={index === 0 ? 'sheen block' : 'block'}>
                <RichText text={line} />
              </span>,
            ])}
          </h1>
          <p
            data-intro="rise"
            className="mt-8 max-w-[520px] text-[17px] leading-[1.6] text-ink/80 sm:text-[19px]"
          >
            {t('heroDescription')}
          </p>
          <div
            data-intro="rise"
            className="mt-9 flex flex-col items-start gap-3 sm:flex-row sm:items-center"
          >
            <ButtonLink href="#access">{t('getAccess')}</ButtonLink>
            <GlassLink href="#workspace">{t('seeHow')}</GlassLink>
          </div>
        </div>

        {/* A readout that ties the butterfly to the first signal of the story. */}
        <div
          data-intro="rise"
          data-motion="hero-readout"
          aria-hidden="true"
          className="glass absolute top-[58%] right-[6%] hidden w-[230px] rounded-[20px] p-4 lg:block"
        >
          <div className="flex items-center justify-between text-[12px] text-ink/70">
            <span className="flex items-center gap-2">
              <span className="pollen-dot live" />
              {t('heroSignal')}
            </span>
            <span className="font-mono text-[10px] text-ink/50">demo</span>
          </div>
          <div className="mt-3 flex items-end justify-between">
            <span className="text-[22px] font-medium tracking-[-0.03em]">FERN</span>
            <span className="font-mono text-[15px] text-[#7a5a18]">{fern.change}</span>
          </div>
          <svg viewBox="0 0 64 20" className="mt-2 h-9 w-full overflow-visible">
            <path
              d={fern.spark}
              fill="none"
              stroke="#b8862a"
              strokeWidth={1.4}
              vectorEffect="non-scaling-stroke"
            />
            <circle cx={64} cy={2} r={2.2} fill="#f4c362" />
          </svg>
          <p className="mt-1 text-[12px] leading-snug text-ink/65">{t('heroSignalNote')}</p>
        </div>
        <span
          data-butterfly-anchor="hero"
          data-scale="1"
          data-scale-mobile="0.8"
          data-side="1"
          aria-hidden="true"
          className="absolute top-[64%] right-[18%] size-px sm:top-[150px] sm:right-[14%] md:top-[28%] md:right-[16%]"
        />

        <div
          data-intro="rise"
          className="relative z-10 mt-auto grid gap-x-8 gap-y-3 pt-14 text-[14px] text-ink/75 sm:grid-cols-3 md:max-w-[760px]"
        >
          {[t('principleData'), t('principleContext'), t('principleReason')].map((item) => (
            <div key={item} className="flex items-center gap-3 border-t border-ink/15 pt-3">
              <span className="size-1.5 rounded-full bg-ink/40" aria-hidden="true" />
              {item}
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}

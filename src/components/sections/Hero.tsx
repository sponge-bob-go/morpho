import { useRef } from 'react';
import type { PointerEvent } from 'react';
import { useLanguage } from '../../app/LanguageProvider';
import { artwork } from '../../lib/assets';
import { Container } from '../ui/Container';
import { ButtonLink } from '../ui/Button';
import { TextLink } from '../ui/TextLink';
import { Multiline } from '../ui/Multiline';
import { StatusDot } from '../ui/StatusDot';

export function Hero() {
  const { t } = useLanguage();
  const butterfly = useRef<HTMLImageElement>(null);
  const move = (event: PointerEvent<HTMLElement>) => {
    if (
      event.pointerType !== 'mouse' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      return;
    const rect = event.currentTarget.getBoundingClientRect();
    butterfly.current?.style.setProperty(
      '--butterfly-x',
      `${((event.clientX - rect.left) / rect.width - 0.5) * 10}px`,
    );
    butterfly.current?.style.setProperty(
      '--butterfly-y',
      `${((event.clientY - rect.top) / rect.height - 0.5) * 7}px`,
    );
  };
  const reset = () => {
    butterfly.current?.style.removeProperty('--butterfly-x');
    butterfly.current?.style.removeProperty('--butterfly-y');
  };
  return (
    <section
      data-scene="hero"
      aria-labelledby="hero-title"
      onPointerMove={move}
      onPointerLeave={reset}
    >
      <Container className="relative flex flex-col gap-0 pt-[124px] pb-3 text-[#192f2a] sm:grid sm:grid-cols-[1.6fr_.4fr] sm:items-center sm:gap-[22px] sm:pt-[130px] sm:pb-[30px] md:grid-cols-[1.5fr_.5fr] md:gap-[55px] md:pt-[150px] md:pb-[38px]">
        <div className="relative z-10 max-w-[850px]">
          <h1
            id="hero-title"
            className="text-[clamp(39px,10.5vw,59px)] leading-[1.12] font-normal tracking-[-.04em] [text-wrap:initial] sm:text-[clamp(44px,7vw,60px)] md:text-[clamp(50px,4.7vw,68px)] md:leading-[1.08]"
          >
            <Multiline text={t('heroTitle')} />
          </h1>
          <p className="mt-[22px] max-w-[510px] text-base leading-[1.8] text-[#293f37] sm:mt-[25px] sm:leading-[1.75] lg:text-[17px]">
            {t('heroDescription')}
          </p>
          <div className="mt-6 flex flex-col items-start gap-[15px] sm:mt-7 sm:flex-row sm:flex-wrap sm:items-center sm:gap-[26px]">
            <ButtonLink href="#access">{t('getAccess')}</ButtonLink>
            <TextLink href="#workspace" className="text-[13px]">
              {t('seeHow')}
            </TextLink>
          </div>
          <p className="mt-5 flex items-center gap-[9px] text-[10px] text-[#334d42] sm:text-[11px]">
            <StatusDot className="size-[5px] bg-blue" />
            {t('heroNote')}
          </p>
        </div>
        <div
          data-motion="hero-butterfly"
          className="pointer-events-none relative mt-1 mr-2.5 mb-[5px] h-[165px] w-[165px] max-w-full self-end sm:m-0 sm:h-[220px] sm:w-[165px] sm:justify-self-end md:h-[250px] md:w-[235px]"
        >
          <div className="absolute inset-0 -rotate-[13deg]">
            <img
              ref={butterfly}
              src={artwork.butterfly}
              width={1024}
              height={1024}
              alt={t('butterflyAlt')}
              fetchPriority="high"
              className="original-butterfly size-full object-contain mix-blend-multiply drop-shadow-[7px_16px_12px_#27423926]"
            />
          </div>
        </div>
      </Container>
    </section>
  );
}

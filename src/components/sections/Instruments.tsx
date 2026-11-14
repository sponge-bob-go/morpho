import { Fragment } from 'react';
import { useLanguage } from '../../app/LanguageProvider';
import { instruments } from '../../data/instruments';
import type { InstrumentKind } from '../../data/instruments';
import { cn } from '../../lib/cn';
import { Container } from '../ui/Container';
import { DemoLink } from '../ui/Button';
import { Multiline } from '../ui/Multiline';
import { DiscoveryPreview } from '../instruments/DiscoveryPreview';
import { AnalyticsPreview } from '../instruments/AnalyticsPreview';
import { AgentPreview } from '../instruments/AgentPreview';
import { MonitorPreview } from '../instruments/MonitorPreview';
import { LandscapeInterlude } from './LandscapeInterlude';

const variants = {
  discovery: {
    surface: 'bg-sage',
    layout: 'md:grid-cols-[.8fr_1.2fr]',
    plant:
      'h-[620px] w-[420px] -right-[125px] -top-[60px] rotate-[10deg] sm:h-[720px] sm:w-[540px] sm:-right-[65px] sm:-top-[100px] md:h-[780px] md:-right-[130px] md:-top-[130px]',
    caption: 'text-[#5b6c54]',
  },
  engine: {
    surface: 'bg-blush',
    layout: 'md:grid-cols-[1.15fr_.85fr]',
    plant:
      'h-[580px] w-[600px] -left-[170px] -top-[25px] -rotate-[8deg] sm:h-[680px] sm:w-[690px] sm:-left-[110px] sm:-top-[70px] md:h-[760px] md:w-[750px] md:-left-[235px] md:-top-[80px]',
    caption: 'text-[#786552]',
  },
  agents: {
    surface: 'bg-forest-light text-[#edf1e5]',
    layout: 'md:grid-cols-[.8fr_1.2fr]',
    plant:
      'h-[620px] w-[530px] -right-[170px] -top-10 rotate-[8deg] mix-blend-screen opacity-70 sm:h-[720px] sm:w-[690px] sm:-right-[120px] sm:-top-[100px] md:h-[780px] md:-right-[195px] md:-top-[130px]',
    caption: 'text-[#bdcfb5]',
  },
  monitor: {
    surface: 'bg-sand',
    layout: 'md:grid-cols-[.75fr_1.25fr] md:gap-[70px] md:min-h-[620px]',
    plant:
      'h-[650px] w-[620px] -right-[170px] -top-[70px] -rotate-[10deg] sm:h-[700px] sm:w-[700px] sm:-right-[140px] sm:-top-[100px] md:h-[760px] md:w-[740px] md:-right-[165px] md:-top-[85px]',
    caption: 'text-[#756a4f]',
  },
} as const;

function Preview({ kind }: { kind: InstrumentKind }) {
  switch (kind) {
    case 'discovery':
      return <DiscoveryPreview />;
    case 'engine':
      return <AnalyticsPreview />;
    case 'agents':
      return <AgentPreview />;
    case 'monitor':
      return <MonitorPreview />;
  }
}

export function Instruments({ onExplore }: { onExplore: (step: number) => void }) {
  const { t } = useLanguage();
  return (
    <section id="features" className="overflow-clip bg-paper pt-[55px] sm:pt-[65px] md:pt-[85px]">
      <Container className="mb-[35px] sm:mb-10 sm:flex sm:items-end sm:justify-between sm:gap-[30px] md:mb-[60px] md:gap-[60px]">
        <h2 className="section-heading">
          <Multiline text={t('featuresTitle')} />
        </h2>
        <p className="mt-5 text-[15px] leading-[1.8] text-muted sm:mt-0 sm:max-w-[360px] md:text-base">
          {t('featuresIntro')}
        </p>
      </Container>
      {instruments.map((instrument) => {
        const variant = variants[instrument.kind];
        const reversed = instrument.kind === 'engine';
        const dark = instrument.kind === 'agents';
        return (
          <Fragment key={instrument.kind}>
            <article
              data-scene="instrument"
              data-instrument={instrument.kind}
              className={cn('relative isolate overflow-clip', variant.surface)}
            >
              <Container
                className={cn(
                  'grid items-center gap-0 py-[38px] [perspective:1500px] sm:py-[42px] md:min-h-[645px] md:gap-[75px] md:py-0',
                  variant.layout,
                )}
              >
                <div
                  className={cn(
                    'relative z-10 max-w-[550px] md:max-w-[430px] md:py-[60px]',
                    reversed && 'md:col-start-2 md:row-start-1 md:justify-self-end',
                  )}
                >
                  <h3 className="text-[39px] leading-[1.1] font-normal tracking-[-.035em] sm:text-[44px] md:text-[clamp(38px,4vw,56px)]">
                    {t(instrument.title)}
                  </h3>
                  <span
                    className={cn(
                      'mt-4 block text-[11px] sm:mt-5',
                      dark ? 'text-[#d0dfc2]' : 'text-olive',
                    )}
                  >
                    {instrument.name}
                  </span>
                  <p
                    className={cn(
                      'mt-[18px] max-w-[520px] text-base leading-[1.85]',
                      dark ? 'text-[#c1cebd]' : 'text-muted',
                    )}
                  >
                    {t(instrument.description)}
                  </p>
                  <DemoLink
                    onClick={() => onExplore(instrument.step)}
                    className={dark ? 'border-[#80977d] text-[#d0dfc2]' : ''}
                  >
                    {t('tryInstrument')}
                  </DemoLink>
                </div>
                <div
                  className={cn(
                    'relative isolate mt-5 flex h-[490px] min-w-0 items-center justify-center [perspective:1200px] sm:mt-2.5 sm:h-[520px] sm:w-full sm:max-w-[650px] sm:justify-self-center md:mt-0 md:h-[550px] md:max-w-none',
                    reversed && 'md:col-start-1 md:row-start-1',
                    (dark || instrument.kind === 'monitor') && 'h-[560px]',
                  )}
                >
                  <img
                    data-motion="plant"
                    src={instrument.plant}
                    alt=""
                    width={1024}
                    height={instrument.kind === 'discovery' ? 1536 : 1024}
                    loading="lazy"
                    className={cn(
                      'pointer-events-none absolute -z-10 max-w-none origin-[50%_90%] object-contain mix-blend-multiply',
                      variant.plant,
                    )}
                  />
                  <Preview kind={instrument.kind} />
                  <p
                    className={cn(
                      'absolute inset-x-0 bottom-[7px] text-center font-serif text-[11px] leading-relaxed italic md:bottom-6 md:max-w-[450px] md:text-left md:text-xs',
                      variant.caption,
                    )}
                  >
                    {t(instrument.caption)}
                  </p>
                </div>
              </Container>
            </article>
            {instrument.kind === 'engine' && <LandscapeInterlude />}
          </Fragment>
        );
      })}
    </section>
  );
}

import type { CSSProperties } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { useLanguage } from '../../app/LanguageProvider';
import { instruments } from '../../data/instruments';
import type { InstrumentKind } from '../../data/instruments';
import { cn } from '../../lib/cn';
import { Container } from '../ui/Container';
import { DemoLink } from '../ui/Button';
import { RevealLines } from '../ui/Reveal';
import { DiscoveryPreview } from '../instruments/DiscoveryPreview';
import { AnalyticsPreview } from '../instruments/AnalyticsPreview';
import { AgentPreview } from '../instruments/AgentPreview';
import { MonitorPreview } from '../instruments/MonitorPreview';

const surfaces: Record<InstrumentKind, { surface: string; plant: string; wide: boolean }> = {
  discovery: {
    surface: 'var(--color-sage)',
    plant: 'right-[-6%] top-[-14%] h-[135%] rotate-[8deg]',
    wide: true,
  },
  engine: {
    surface: 'var(--color-blush)',
    plant: 'left-[-20%] top-[-6%] h-[120%] -rotate-[6deg]',
    wide: false,
  },
  agents: {
    surface: 'var(--color-moss)',
    plant: 'right-[-24%] top-[-10%] h-[125%] rotate-[6deg]',
    wide: false,
  },
  monitor: {
    surface: 'var(--color-sand)',
    plant: 'left-[-4%] top-[-16%] h-[135%] -rotate-[8deg]',
    wide: true,
  },
};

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

/**
 * Capabilities as large media, in the manner of a studio's case studies: a botanical
 * plate fills the frame, the product window floats inside it at a different depth.
 */
export function Instruments({ onExplore }: { onExplore: (step: number) => void }) {
  const { t } = useLanguage();
  return (
    <section
      id="features"
      data-atmosphere="light"
      className="relative bg-paper pt-16 pb-24 sm:pb-36"
    >
      <Container>
        <div className="flex items-end justify-between border-b border-line pb-4 text-[14px]">
          <span>{t('highlights')}</span>
          <a href="/app.html" className="link-underline relative inline-flex items-center gap-1.5">
            {t('openApp')}
            <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        </div>
        <h2 data-reveal-group className="t-heading mt-10 max-w-[1100px] sm:mt-14">
          <RevealLines text={t('featuresTitle')} />
        </h2>
        <p className="mt-6 max-w-[420px] text-[16px] leading-[1.6] text-muted">
          {t('featuresIntro')}
        </p>

        <div className="mt-14 grid gap-x-5 gap-y-16 md:mt-20 md:grid-cols-2">
          {instruments.map((instrument, index) => {
            const look = surfaces[instrument.kind];
            const dark = instrument.kind === 'agents';
            return (
              <article
                key={instrument.kind}
                data-scene="instrument"
                data-instrument={instrument.kind}
                className={cn(look.wide && 'md:col-span-2')}
              >
                <div
                  data-cursor={t('cursorOpen')}
                  className={cn(
                    'group relative isolate grid place-items-center overflow-hidden rounded-[24px] px-4 py-10 [perspective:1400px] sm:px-10',
                    look.wide ? 'aspect-[4/5] sm:aspect-[16/10] md:aspect-[16/8]' : 'aspect-[4/5]',
                  )}
                  style={{ background: look.surface } as CSSProperties}
                >
                  <img
                    data-motion="plant"
                    src={instrument.plant}
                    alt=""
                    width={1024}
                    height={instrument.kind === 'discovery' ? 1536 : 1024}
                    loading="lazy"
                    className={cn(
                      'pointer-events-none absolute -z-10 w-auto max-w-none object-contain transition-transform duration-[1.2s] ease-(--ease-morpho) group-hover:scale-[1.04]',
                      dark ? 'opacity-50 mix-blend-screen' : 'mix-blend-multiply',
                      look.plant,
                    )}
                  />
                  <div data-motion="pip" className="w-full max-w-[460px]">
                    <Preview kind={instrument.kind} />
                  </div>
                  <span
                    className={cn(
                      'absolute top-4 left-4 rounded-full px-3.5 py-1.5 text-[13px]',
                      dark ? 'glass-dark text-terminal-ink' : 'glass text-ink',
                    )}
                  >
                    {String(index + 1).padStart(2, '0')} {instrument.name}
                  </span>
                </div>
                <div className="mt-5 grid gap-4 sm:grid-cols-[1fr_1fr] sm:gap-8">
                  <h3 className="text-[clamp(26px,2.6vw,38px)] leading-[1.02] font-[460] tracking-[-0.04em]">
                    {t(instrument.title)}
                  </h3>
                  <div>
                    <p className="max-w-[440px] text-[15.5px] leading-[1.6] text-muted">
                      {t(instrument.description)}
                    </p>
                    <DemoLink onClick={() => onExplore(instrument.step)} className="mt-5 text-ink">
                      {t('tryInstrument')}
                    </DemoLink>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </Container>
      <span
        data-butterfly-anchor="features"
        data-scale="0.45"
        data-scale-mobile="0.55"
        data-side="1"
        aria-hidden="true"
        className="absolute top-[150px] right-[8%] size-px"
      />
    </section>
  );
}

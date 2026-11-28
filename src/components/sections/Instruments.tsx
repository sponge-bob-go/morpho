import type { CSSProperties, FocusEvent } from 'react';
import { useLanguage } from '../../app/LanguageProvider';
import { instruments } from '../../data/instruments';
import type { InstrumentKind } from '../../data/instruments';
import type { MessageKey } from '../../content/messages';
import { cn } from '../../lib/cn';
import { Container } from '../ui/Container';
import { DemoLink } from '../ui/Button';
import { RichText } from '../ui/RichText';
import { DiscoveryPreview } from '../instruments/DiscoveryPreview';
import { AnalyticsPreview } from '../instruments/AnalyticsPreview';
import { AgentPreview } from '../instruments/AgentPreview';
import { MonitorPreview } from '../instruments/MonitorPreview';

const variants: Record<
  InstrumentKind,
  { surface: string; orb: string; plant: string; muted: string; chip: MessageKey; value?: string }
> = {
  discovery: {
    surface: 'bg-sage text-ink',
    orb: '#f4c36266',
    plant: 'h-[125%] -right-[18%] -top-[18%] rotate-[8deg] mix-blend-multiply',
    muted: 'text-ink/65',
    chip: 'sceneSignal',
  },
  engine: {
    surface: 'bg-blush text-ink',
    orb: '#e8a4a055',
    plant: 'h-[118%] -left-[22%] -top-[10%] -rotate-[6deg] mix-blend-multiply',
    muted: 'text-ink/65',
    chip: 'sceneVolumeDelta',
    value: '+86.4%',
  },
  agents: {
    surface: 'bg-moss text-terminal-ink',
    orb: '#8cc0ff44',
    plant: 'h-[120%] -right-[16%] -top-[14%] rotate-[6deg] opacity-50 mix-blend-screen',
    muted: 'text-terminal-ink/65',
    chip: 'sceneEvidence',
  },
  monitor: {
    surface: 'bg-sand text-ink',
    orb: '#f4c36255',
    plant: 'h-[118%] -right-[14%] -top-[12%] -rotate-[8deg] mix-blend-multiply',
    muted: 'text-ink/65',
    chip: 'fourSignals',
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
 * Cards stack on desktop, so a card's controls can sit under the next one. When focus
 * enters a card, bring it to the moment where it has just stuck and is fully uncovered.
 */
function revealCard(event: FocusEvent<HTMLElement>) {
  const article = event.currentTarget;
  if (getComputedStyle(article).position !== 'sticky') return;
  const list = article.parentElement;
  if (!list) return;
  const cards = [...list.children] as HTMLElement[];
  const index = cards.indexOf(article);
  const gap = parseFloat(getComputedStyle(list).rowGap) || 0;
  let natural = list.getBoundingClientRect().top + window.scrollY;
  for (let i = 0; i < index; i++) natural += cards[i].offsetHeight + gap;
  const stickTop = parseFloat(getComputedStyle(article).top) || 0;
  const target = natural - stickTop;
  if (Math.abs(window.scrollY - target) > 4)
    window.scrollTo({ top: target, behavior: 'instant' as ScrollBehavior });
}

export function Instruments({ onExplore }: { onExplore: (step: number) => void }) {
  const { t } = useLanguage();
  return (
    <section
      id="features"
      data-atmosphere="light"
      className="relative bg-paper pt-24 pb-16 sm:pt-32 md:pb-28"
    >
      <Container className="mb-12 grid gap-6 md:mb-20 md:grid-cols-[1.3fr_1fr] md:items-end">
        <h2 className="t-heading">
          <RichText text={t('featuresTitle')} />
        </h2>
        <p className="max-w-[400px] text-[16px] leading-[1.65] text-muted md:justify-self-end">
          {t('featuresIntro')}
        </p>
      </Container>
      <Container className="flex flex-col gap-5 md:gap-8">
        {instruments.map((instrument, index) => {
          const variant = variants[instrument.kind];
          const reversed = instrument.kind === 'engine';
          const dark = instrument.kind === 'agents';
          return (
            <article
              key={instrument.kind}
              data-scene="instrument"
              data-instrument={instrument.kind}
              className="md:sticky"
              style={{ top: 92 + index * 16 }}
              onFocus={revealCard}
            >
              <div
                data-card
                className={cn(
                  'grain relative isolate grid origin-top overflow-hidden rounded-[28px] md:min-h-[min(680px,calc(100svh-150px))] md:grid-cols-2 md:rounded-[36px]',
                  variant.surface,
                )}
              >
                <div
                  data-dim
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-30 bg-forest opacity-0"
                />
                <div
                  aria-hidden="true"
                  className="glow-orb pointer-events-none absolute -z-10 size-[620px] rounded-full"
                  style={
                    {
                      '--orb': variant.orb,
                      [reversed ? 'left' : 'right']: '-6%',
                      top: '10%',
                    } as CSSProperties
                  }
                />
                <div
                  className={cn(
                    'relative z-10 flex flex-col p-6 pt-7 sm:p-10 md:p-12 lg:p-14',
                    reversed && 'md:col-start-2 md:row-start-1',
                  )}
                >
                  <div
                    className={cn('flex items-center gap-3 font-mono text-[12px]', variant.muted)}
                  >
                    <span>{String(index + 1).padStart(2, '0')}</span>
                    <span className="h-px w-8 bg-current opacity-40" />
                    <span>{instrument.name}</span>
                  </div>
                  <h3 className="mt-8 text-[clamp(38px,9.5vw,48px)] leading-[0.98] font-[450] tracking-[-0.05em] md:mt-auto md:text-[clamp(48px,5vw,76px)]">
                    <RichText text={t(instrument.title)} />
                  </h3>
                  <p className={cn('mt-6 max-w-[440px] text-[16px] leading-[1.65]', variant.muted)}>
                    {t(instrument.description)}
                  </p>
                  <div>
                    <DemoLink
                      onClick={() => onExplore(instrument.step)}
                      className={dark ? 'text-terminal-ink' : 'text-ink'}
                    >
                      {t('tryInstrument')}
                    </DemoLink>
                  </div>
                </div>
                <div
                  className={cn(
                    'relative flex min-h-[460px] items-center justify-center px-4 pt-4 pb-16 [perspective:1400px] sm:min-h-[520px] sm:px-10 md:min-h-0 md:py-14',
                    reversed && 'md:col-start-1 md:row-start-1',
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
                      'pointer-events-none absolute -z-10 w-auto max-w-none object-contain',
                      variant.plant,
                    )}
                  />
                  <Preview kind={instrument.kind} />
                  <div
                    data-motion="chip"
                    aria-hidden="true"
                    className={cn(
                      'absolute z-20 hidden items-center gap-2.5 rounded-full px-4 py-2.5 text-[12.5px] sm:flex',
                      dark ? 'glass-dark text-terminal-ink' : 'glass text-ink',
                      reversed ? 'right-[8%] bottom-[14%]' : 'top-[12%] left-[6%]',
                    )}
                  >
                    <span className="pollen-dot live" />
                    {t(variant.chip)}
                    {variant.value && <span className="font-mono">{variant.value}</span>}
                  </div>
                  <p
                    className={cn(
                      'absolute inset-x-6 bottom-5 font-serif text-[17px] leading-snug italic md:bottom-8',
                      variant.muted,
                      reversed ? 'md:left-10' : 'md:left-auto md:right-12 md:text-right',
                    )}
                  >
                    {t(instrument.caption)}
                  </p>
                </div>
              </div>
            </article>
          );
        })}
      </Container>
      <span
        data-butterfly-anchor="features"
        data-scale="0.5"
        data-scale-mobile="0.6"
        data-side="1"
        aria-hidden="true"
        className="absolute top-[150px] right-[8%] size-px md:top-[110px]"
      />
    </section>
  );
}

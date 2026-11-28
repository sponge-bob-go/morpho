import { useRef } from 'react';
import type { CSSProperties, KeyboardEvent, RefObject } from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { useLanguage } from '../../app/LanguageProvider';
import { getResearchSteps } from '../../data/research';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { gsap, useGSAP } from '../../lib/animation';
import { cn } from '../../lib/cn';
import { Container } from '../ui/Container';
import { RichText } from '../ui/RichText';
import { RevealLines } from '../ui/Reveal';
import { StageVisual } from '../research/StageVisual';

type Props = {
  selected: number;
  onSelect: (step: number) => void;
  sectionRef: RefObject<HTMLElement | null>;
};

export function Research({ selected, onSelect, sectionRef }: Props) {
  const { t, language } = useLanguage();
  const steps = getResearchSteps(language);
  const step = steps[selected];
  const labels = [t('stepDiscover'), t('stepAnalyze'), t('stepValidate'), t('stepMonitor')];
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const lens = useRef<HTMLDivElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)');
  const progress = (selected + 0.5) / 4;

  // Each stage zooms in from the previous one: approaching the data rather than switching slides.
  useGSAP(
    () => {
      if (reduced) return;
      gsap.fromTo(
        lens.current?.querySelector('figure') ?? null,
        { scale: 1.18, opacity: 0, filter: 'blur(10px)' },
        { scale: 1, opacity: 1, filter: 'blur(0px)', duration: 0.9, ease: 'expo.out' },
      );
      gsap.fromTo(
        copy.current?.children ?? [],
        { y: 18, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.7, ease: 'expo.out', stagger: 0.05 },
      );
    },
    { scope: sectionRef, dependencies: [selected, reduced], revertOnUpdate: true },
  );

  const keydown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const next =
      event.key === 'Home'
        ? 0
        : event.key === 'End'
          ? 3
          : (selected + (event.key === 'ArrowRight' ? 1 : 3)) % 4;
    onSelect(next);
    buttons.current[next]?.focus();
  };

  return (
    <section
      ref={sectionRef}
      id="research"
      data-atmosphere="light"
      className="relative overflow-clip bg-paper py-24 sm:py-32"
    >
      <Container>
        <div className="grid gap-6 md:grid-cols-[1.3fr_1fr] md:items-end">
          <h2 data-reveal-group className="t-heading">
            <RevealLines text={t('researchTitle')} />
          </h2>
          <div className="max-w-[400px] text-[16px] leading-[1.65] text-muted md:justify-self-end">
            <p>{t('researchIntro')}</p>
            <p className="label mt-4 text-ink/70">
              <span className="pollen-dot" aria-hidden="true" />
              {t('scenarioLabel')}
            </p>
          </div>
        </div>

        <div className="relative mt-14 sm:mt-20">
          {/* The path of the investigation: a stem that grows to the current stage. */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-[30px] hidden h-px bg-ink/15 sm:block"
          >
            <div
              className="h-full origin-left bg-gradient-to-r from-morpho via-pollen to-pollen transition-transform duration-700 ease-(--ease-morpho)"
              style={{ transform: `scaleX(${progress})` }}
            />
            <span
              className="absolute top-1/2 size-3 -translate-1/2 rounded-full bg-pollen shadow-[0_0_0_6px_#f4c36230,0_0_22px_4px_#f4c362] transition-[left] duration-700 ease-(--ease-morpho)"
              style={{ left: `${progress * 100}%` }}
            />
          </div>
          <div
            data-tablist
            role="tablist"
            aria-label={t('stagesLabel')}
            className="relative grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-0"
          >
            {labels.map((label, index) => {
              const active = selected === index;
              const passed = index < selected;
              return (
                <button
                  key={index}
                  ref={(node) => {
                    buttons.current[index] = node;
                  }}
                  id={`research-tab-${index}`}
                  role="tab"
                  type="button"
                  data-step={index}
                  aria-controls="research-panel"
                  aria-selected={active}
                  tabIndex={active ? 0 : -1}
                  onClick={() => onSelect(index)}
                  onKeyDown={keydown}
                  className={cn(
                    'group flex flex-col items-start gap-1 rounded-2xl px-4 py-3 text-left transition-colors sm:items-center sm:rounded-none sm:px-2 sm:pt-12 sm:pb-2 sm:text-center',
                    active
                      ? 'bg-ink text-cream sm:bg-transparent sm:text-ink'
                      : 'text-ink/55 hover:text-ink',
                    'max-sm:border max-sm:border-ink/10',
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      'absolute top-[24px] hidden size-3 -translate-x-1/2 rounded-full border-2 transition-colors sm:block',
                      active || passed ? 'border-pollen bg-paper' : 'border-ink/25 bg-paper',
                    )}
                    style={{ left: `${(index + 0.5) * 25}%` }}
                  />
                  <span className="font-mono text-[11px] opacity-70">0{index + 1}</span>
                  <span className="text-[17px] font-medium tracking-[-0.02em] sm:text-[20px]">
                    {label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div
          id="research-panel"
          role="tabpanel"
          aria-labelledby={`research-tab-${selected}`}
          tabIndex={0}
          className="mt-10 grid grid-cols-1 gap-8 sm:mt-14 md:grid-cols-[0.9fr_1.1fr] md:gap-16"
        >
          <div ref={copy} className="md:pt-6">
            <span className="font-mono text-[12px] text-olive">{step.context}</span>
            <h3 className="mt-4 text-[clamp(30px,7vw,38px)] leading-[1.04] font-[460] tracking-[-0.04em] md:text-[clamp(36px,3.2vw,48px)]">
              <RichText text={step.title} accentClassName="italic" />
            </h3>
            <p className="mt-6 max-w-[460px] text-[16px] leading-[1.7] text-muted">
              {step.description}
            </p>
            <button
              data-next-step
              type="button"
              onClick={() => onSelect((selected + 1) % 4)}
              className="group mt-8 inline-flex min-h-11 items-center gap-3 rounded-full bg-ink py-2 pr-2 pl-5 text-[14px] font-medium text-cream"
            >
              {selected === 3 ? t('restart') : t('nextStep')}
              <span className="grid size-8 place-items-center rounded-full bg-pollen text-ink transition-transform duration-500 ease-(--ease-morpho) group-hover:translate-x-0.5">
                {selected === 3 ? (
                  <RotateCcw size={15} aria-hidden="true" />
                ) : (
                  <ArrowRight size={15} aria-hidden="true" />
                )}
              </span>
            </button>
          </div>
          <div className="relative">
            <span
              data-butterfly-anchor="research"
              data-scale="0.34"
              data-scale-mobile="0.42"
              data-focus="0.45"
              data-side="1"
              aria-hidden="true"
              className="absolute -top-3 right-16 size-px"
            />
            <div
              ref={lens}
              data-testid="research-evidence"
              aria-live="polite"
              className="grain relative overflow-hidden rounded-[28px] bg-terminal p-5 text-terminal-ink shadow-[0_50px_90px_-50px_#0c1512cc] sm:p-7"
            >
              <div
                aria-hidden="true"
                className="glow-orb pointer-events-none absolute -top-24 -right-20 size-[380px]"
                style={{ '--orb': '#f4c36233' } as CSSProperties}
              />
              <div className="relative z-10 flex items-center justify-between gap-3 text-[14px]">
                <strong className="font-medium">{step.head}</strong>
                <small className="rounded-full border border-terminal-line px-2.5 py-0.5 font-mono text-[10.5px] whitespace-nowrap text-terminal-muted">
                  {t('demoSolana')}
                </small>
              </div>
              <div className="relative z-10 mt-5 overflow-hidden rounded-2xl border border-terminal-line bg-white/[0.02] p-4">
                {!reduced && selected === 0 && (
                  <div
                    aria-hidden="true"
                    className="scan-beam pointer-events-none absolute inset-0"
                  />
                )}
                <StageVisual step={selected} />
              </div>
              <dl className="relative z-10 mt-4">
                {step.rows.map(([label, value]) => (
                  <div
                    key={label}
                    className="flex justify-between gap-4 border-b border-terminal-line py-3 text-[13px]"
                  >
                    <dt className="text-terminal-ink/75">{label}</dt>
                    <dd className="text-right font-medium text-pollen-soft">{value}</dd>
                  </div>
                ))}
              </dl>
              <p className="relative z-10 mt-4 text-[13px] leading-[1.7] text-terminal-ink/65">
                {step.note}
              </p>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

import { useLayoutEffect, useRef, useState } from 'react';
import type { KeyboardEvent, RefObject } from 'react';
import { ArrowRight, ChevronRight } from 'lucide-react';
import { useLanguage } from '../../app/LanguageProvider';
import { getResearchSteps } from '../../data/research';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { gsap, useGSAP } from '../../lib/animation';
import { Container } from '../ui/Container';
import { Multiline } from '../ui/Multiline';

const volume = 'M0 80 35 75 70 65 105 70 140 45 175 50 210 30 245 40 280 20 320 12';
const liquidity = 'M0 80 35 77 70 79 105 73 140 70 175 71 210 63 245 61 280 56 320 53';

function EvidenceChart({ step }: { step: number }) {
  const { language } = useLanguage();
  if (step === 2) return null;
  const captions =
    language === 'ru'
      ? [
          'FERN · иллюстративная динамика объёма',
          'Объём и ликвидность · нормированные значения',
          '',
          'История наблюдения · условный сценарий',
        ]
      : [
          'FERN · illustrative volume dynamics',
          'Volume and liquidity · normalized values',
          '',
          'Observation history · illustrative scenario',
        ];
  return (
    <>
      <svg
        viewBox="0 0 320 100"
        role="img"
        aria-label={captions[step]}
        className="mt-3.5 mb-1 block h-[100px] w-full sm:h-[110px]"
      >
        <path d="M0 25H320M0 55H320M0 85H320" fill="none" stroke="#e2e4d9" strokeDasharray="3 5" />
        <path
          d={step === 3 ? 'M15 70H150L300 35' : volume}
          fill="none"
          stroke="#557895"
          strokeWidth={2}
        />
        {step === 1 && (
          <path d={liquidity} fill="none" stroke="#a98565" strokeWidth={2} strokeDasharray="5 5" />
        )}
        {step === 3 && (
          <g fill="#557895" stroke="#fcfbf5" strokeWidth={3}>
            <circle cx={15} cy={70} r={5} />
            <circle cx={150} cy={70} r={5} />
            <circle cx={300} cy={35} r={5} />
          </g>
        )}
      </svg>
      <p className="mb-3 text-[9px] text-muted sm:text-[10px]">{captions[step]}</p>
    </>
  );
}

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
  const tabs = useRef<HTMLDivElement>(null);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const evidence = useRef<HTMLDivElement>(null);
  const [indicator, setIndicator] = useState({ left: 0, width: 0, bottom: 0 });
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)');

  useLayoutEffect(() => {
    const list = tabs.current;
    if (!list) return;
    const measure = () => {
      const active = buttons.current[selected];
      if (active)
        setIndicator({
          left: active.offsetLeft,
          width: active.offsetWidth,
          bottom: list.offsetHeight - active.offsetTop - active.offsetHeight - 1,
        });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    return () => observer.disconnect();
  }, [selected, language]);

  useGSAP(
    () => {
      if (!reduced)
        gsap.fromTo(evidence.current, { y: 5 }, { y: 0, duration: 0.3, ease: 'power3.out' });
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
      className="bg-paper py-[55px] sm:py-[65px] md:pt-[90px] md:pb-[95px]"
    >
      <Container>
        <div className="sm:flex sm:items-end sm:justify-between sm:gap-[30px] md:gap-[65px]">
          <h2 className="section-heading">
            <Multiline text={t('researchTitle')} />
          </h2>
          <div className="mt-5 text-[15px] leading-[1.8] text-muted sm:mt-0 sm:max-w-[350px]">
            <p>{t('researchIntro')}</p>
            <span className="mt-4 block text-[11px]">{t('scenarioLabel')}</span>
          </div>
        </div>
        <div
          data-tablist
          ref={tabs}
          role="tablist"
          aria-label={t('stagesLabel')}
          className="relative isolate mt-7 grid grid-cols-2 gap-x-[22px] border-b border-[#aeb9a8] sm:mt-[45px] sm:grid-cols-4 sm:gap-x-4 md:gap-x-6"
        >
          {labels.map((label, index) => (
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
              aria-selected={selected === index}
              tabIndex={selected === index ? 0 : -1}
              onClick={() => onSelect(index)}
              onKeyDown={keydown}
              className={`group relative flex min-h-[61px] items-center gap-2.5 py-[15px] text-left text-sm sm:min-h-[70px] md:gap-[15px] md:text-base ${selected === index ? 'text-[#355f80]' : 'text-[#657461]'}`}
            >
              <span className="font-mono text-[11px]">0{index + 1}</span>
              <span>{label}</span>
              {index < 3 && (
                <ChevronRight
                  size={16}
                  aria-hidden="true"
                  className="ml-auto hidden transition-transform duration-300 group-hover:translate-x-1 sm:block"
                />
              )}
            </button>
          ))}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-0 h-0.5 bg-blue transition-[transform,width,bottom] duration-450 ease-out"
            style={{
              transform: `translateX(${indicator.left}px)`,
              width: indicator.width,
              bottom: indicator.bottom,
            }}
          />
        </div>
        <div
          id="research-panel"
          role="tabpanel"
          aria-labelledby={`research-tab-${selected}`}
          tabIndex={0}
          className="grid grid-cols-1 gap-7 pt-7 sm:min-h-[460px] sm:grid-cols-[.95fr_1.05fr] sm:gap-[30px] sm:pt-10 md:gap-[75px]"
        >
          <div>
            <span className="text-[11px] text-[#617458]">{step.context}</span>
            <h3 className="mt-4 font-serif text-[30px] leading-tight tracking-[-.025em] sm:text-[28px] md:text-[32px]">
              <Multiline text={step.title} />
            </h3>
            <p className="mt-5 max-w-[460px] text-[15px] leading-[1.85] text-muted sm:text-base">
              {step.description}
            </p>
            <button
              data-next-step
              type="button"
              onClick={() => onSelect((selected + 1) % 4)}
              className="mt-[22px] flex min-h-11 items-center gap-[18px] py-1.5 text-sm text-blue"
            >
              {selected === 3
                ? language === 'ru'
                  ? 'Начать заново'
                  : 'Start again'
                : t('nextStep')}
              <ArrowRight size={17} aria-hidden="true" />
            </button>
          </div>
          <div
            ref={evidence}
            data-testid="research-evidence"
            aria-live="polite"
            className="self-start rounded-[10px] bg-[#fcfbf5] px-5 py-6 shadow-[0_18px_40px_-28px_#40533b44] sm:px-6 md:px-[30px] md:py-[27px]"
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#d8dfd0] pb-[18px] text-[13px] md:gap-5 md:text-[15px]">
              <strong className="font-medium">{step.head}</strong>
              <small className="text-[9px] whitespace-nowrap text-muted sm:text-[10px]">
                {language === 'ru' ? 'Демо / Solana' : 'Demo / Solana'}
              </small>
            </div>
            <EvidenceChart step={selected} />
            {step.rows.map(([label, value]) => (
              <div
                key={label}
                className="flex justify-between gap-4 border-b border-[#e1e5d9] py-[15px] text-xs sm:gap-5 sm:text-[13px]"
              >
                <span>{label}</span>
                <strong className="text-right font-medium text-olive">{value}</strong>
              </div>
            ))}
            <p className="mt-[18px] text-[13px] leading-[1.8] text-muted">{step.note}</p>
          </div>
        </div>
      </Container>
    </section>
  );
}

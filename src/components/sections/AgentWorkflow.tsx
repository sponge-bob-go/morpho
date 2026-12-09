import { BarChart3, ChartSpline, Newspaper } from 'lucide-react';
import { useLanguage } from '../../app/LanguageProvider';
import { Container } from '../ui/Container';
import { RichText } from '../ui/RichText';
import { RevealLines } from '../ui/Reveal';

/**
 * The agent as a constellation: a question travels through MCP to three sources and
 * returns as one explanation. Light moves along the connections like pollen.
 */
export function AgentWorkflow() {
  const { t } = useLanguage();
  const sources = [
    { label: t('diagramAnalytics'), icon: BarChart3, x: 18 },
    { label: t('diagramNews'), icon: Newspaper, x: 50 },
    { label: t('diagramCharts'), icon: ChartSpline, x: 82 },
  ];
  const connections = [
    'M280 150 C280 190 280 205 280 236',
    'M280 290 C220 310 120 320 100 372',
    'M280 290 C280 320 280 340 280 372',
    'M280 290 C340 310 440 320 460 372',
    'M100 420 C110 470 230 470 280 512',
    'M280 420 C280 450 280 480 280 512',
    'M460 420 C450 470 330 470 280 512',
  ];
  return (
    <section
      id="agents"
      data-atmosphere="dark"
      className="grain relative isolate overflow-clip bg-forest py-24 text-terminal-ink sm:py-32"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(50%_60%_at_75%_50%,#1f3a2f,transparent_70%),radial-gradient(40%_40%_at_10%_90%,#f4c3621a,transparent_70%)]"
      />
      <Container className="grid grid-cols-1 items-center gap-14 md:grid-cols-[1fr_1.1fr] md:gap-16">
        <div>
          <h2 data-reveal-group className="t-heading">
            <RevealLines text={t('agentsTitle')} />
          </h2>
          <p className="mt-8 max-w-[480px] text-[16px] leading-[1.7] text-terminal-ink/70">
            {t('agentsIntro')}
          </p>
          <p className="mt-8 border-l border-pollen/50 pl-5 text-[22px] leading-[1.3] font-[440] tracking-[-0.02em]">
            <RichText text={t('agentsConclusion')} />
          </p>
          <a
            href="#research"
            className="link-underline relative mt-8 inline-flex min-h-11 items-center text-[15px] text-pollen-soft"
          >
            {t('agentsLink')}
          </a>
        </div>

        <div
          data-scene="agent-diagram"
          className="relative mx-auto aspect-[560/600] w-full max-w-[560px]"
        >
          <svg
            viewBox="0 0 560 600"
            aria-hidden="true"
            className="absolute inset-0 size-full overflow-visible"
          >
            <defs>
              <radialGradient id="hub-glow">
                <stop offset="0" stopColor="#f4c362" stopOpacity="0.45" />
                <stop offset="1" stopColor="#f4c362" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx={280} cy={263} r={120} fill="url(#hub-glow)" data-motion="hub-glow" />
            {connections.map((path) => (
              <g key={path}>
                <path
                  d={path}
                  fill="none"
                  stroke="#ffffff1f"
                  strokeWidth={1.2}
                  data-motion="diagram-line"
                />
                <path
                  d={path}
                  fill="none"
                  stroke="#ffe6ad"
                  strokeWidth={2}
                  strokeLinecap="round"
                  className="flow-path drop-shadow-[0_0_4px_#f4c362]"
                />
              </g>
            ))}
            <circle cx={280} cy={263} r={44} fill="#0c1512" stroke="#f4c36288" />
            <circle cx={280} cy={263} r={56} fill="none" stroke="#f4c36233" strokeDasharray="2 6" />
          </svg>

          <div
            data-motion="diagram-node"
            className="glass-dark absolute top-0 left-1/2 w-[86%] -translate-x-1/2 rounded-[22px] px-4 py-3 text-center sm:px-5 sm:py-4"
          >
            <span className="hidden text-[12px] text-terminal-ink/55 sm:inline">
              {t('diagramTask')}
            </span>
            <p className="mt-1.5 text-[clamp(16px,3.6vw,21px)] leading-[1.25] font-[460] tracking-[-0.02em]">
              <RichText text={t('diagramQuestion')} />
            </p>
          </div>

          <div
            data-motion="diagram-node"
            className="absolute top-[43.8%] left-1/2 grid -translate-1/2 place-items-center text-center"
          >
            <span className="font-mono text-[13px] tracking-wide text-pollen-soft">MCP</span>
          </div>
          <span className="absolute top-[54%] left-1/2 -translate-x-1/2 text-[11px] whitespace-nowrap text-terminal-ink/50">
            {t('diagramHub')}
          </span>

          {sources.map(({ label, icon: Icon, x }) => (
            <div
              key={label}
              data-motion="diagram-node"
              className="glass-dark absolute top-[62%] flex -translate-x-1/2 items-center gap-2 rounded-full px-3 py-2 text-[12px] sm:px-4 sm:text-[13px]"
              style={{ left: `${x}%` }}
            >
              <Icon size={14} aria-hidden="true" className="text-pollen" />
              {label}
            </div>
          ))}

          <div
            data-motion="diagram-node"
            className="absolute bottom-0 left-1/2 w-[86%] -translate-x-1/2 rounded-[22px] border border-pollen/30 bg-[linear-gradient(160deg,#f4c3621f,#f4c36208)] px-5 py-4 text-center shadow-[0_0_60px_-20px_#f4c36288]"
          >
            <p className="text-[13px] leading-[1.5] sm:text-[15px] sm:leading-[1.55]">
              <RichText text={t('diagramAnswer')} />
            </p>
            <span className="mt-2 hidden text-[11.5px] text-terminal-ink/55 sm:block">
              {t('diagramCaption')}
            </span>
          </div>
        </div>
      </Container>
      <span
        data-butterfly-anchor="agents"
        data-scale="0.4"
        data-scale-mobile="0.5"
        data-side="-1"
        aria-hidden="true"
        className="absolute top-[18%] left-[44%] size-px max-md:top-[70px] max-md:left-[84%]"
      />
    </section>
  );
}

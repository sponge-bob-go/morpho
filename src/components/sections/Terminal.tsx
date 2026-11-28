import { useRef, useState } from 'react';
import { BarChart3, Clock3, Command, MessageSquare, Search } from 'lucide-react';
import { useLanguage } from '../../app/LanguageProvider';
import { getToken, getTokenExample, tokens } from '../../data/tokens';
import type { TokenId } from '../../data/tokens';
import { useTilt } from '../../hooks/useTilt';
import { cn } from '../../lib/cn';
import { Container } from '../ui/Container';
import { plainText } from '../ui/RichText';
import { RevealLines } from '../ui/Reveal';
import { TokenTable } from '../terminal/TokenTable';
import { MarketChart } from '../terminal/MarketChart';
import { AgentPanel } from '../terminal/AgentPanel';

export function Terminal() {
  const { t, language } = useLanguage();
  const [selected, setSelected] = useState<TokenId>('FERN');
  const example = getTokenExample(selected, language);
  const token = getToken(selected);
  const ref = useRef<HTMLDivElement>(null);
  useTilt(ref, 1.2);
  const sidebar = [
    { label: 'Discovery', icon: Search },
    { label: 'Analytics', icon: BarChart3 },
    { label: 'Agent workspace', icon: MessageSquare },
    { label: 'Thesis monitor', icon: Clock3 },
  ];
  const kpis = [
    { label: t('volume'), value: token.volume },
    { label: t('liquidity'), value: token.liquidity },
    { label: t('change24'), value: token.change, accent: true },
  ];

  return (
    <section
      id="workspace"
      data-atmosphere="dark"
      aria-labelledby="workspace-title"
      className="relative bg-forest pt-10 pb-20 sm:pb-28"
    >
      <Container>
        <div className="grid items-end gap-6 pb-12 text-terminal-ink md:grid-cols-[1.2fr_1fr] md:pb-16">
          <h2
            id="workspace-title"
            data-reveal-group
            className="t-heading"
            aria-label={plainText(t('workspaceTitle'))}
          >
            <RevealLines text={t('workspaceTitle')} />
          </h2>
          <p className="max-w-[440px] text-[16px] leading-[1.65] text-terminal-ink/70 md:justify-self-end">
            {t('workspaceIntro')}
          </p>
        </div>
      </Container>
      <Container className="relative [perspective:2200px]">
        <div
          aria-hidden="true"
          data-motion="terminal-halo"
          className="terminal-halo pointer-events-none absolute -inset-x-10 -inset-y-24"
        />
        <span
          data-butterfly-anchor="terminal"
          data-scale="0.42"
          data-scale-mobile="0.55"
          data-focus="0.32"
          data-side="1"
          aria-hidden="true"
          className="absolute -top-6 right-[calc(var(--spacing-gutter)+40px)] size-px md:right-[calc(var(--spacing-gutter)+90px)]"
        />
        <div data-motion="terminal" className="relative origin-[50%_0%] transform-3d">
          <div ref={ref} aria-label={t('terminalLabel')} className="terminal-frame panel-glint">
            <div className="relative overflow-hidden rounded-[23px] bg-terminal text-terminal-ink">
              {/* Window chrome */}
              <div className="flex h-[54px] items-center gap-4 border-b border-terminal-line bg-terminal-2 px-4 sm:px-5">
                <div className="hidden gap-2 sm:flex" aria-hidden="true">
                  {['#ff5f5799', '#febc2e99', '#28c84099'].map((color) => (
                    <span
                      key={color}
                      className="size-3 rounded-full"
                      style={{ background: color }}
                    />
                  ))}
                </div>
                <span className="text-[17px] font-[550] tracking-[-0.04em]">
                  morpho
                  <span className="ml-3 hidden text-[12px] font-normal tracking-normal text-terminal-muted lg:inline">
                    Intelligence workspace
                  </span>
                </span>
                <div className="mx-auto hidden h-8 w-full max-w-[380px] items-center gap-2.5 rounded-lg border border-terminal-line bg-white/[0.03] px-3 text-[12.5px] text-terminal-muted md:flex">
                  <Search size={14} aria-hidden="true" />
                  <span className="truncate">{t('commandHint')}</span>
                  <kbd className="ml-auto flex items-center gap-0.5 rounded border border-terminal-line px-1.5 py-px font-mono text-[10px]">
                    <Command size={10} aria-hidden="true" />K
                  </kbd>
                </div>
                <span className="ml-auto flex items-center gap-2 rounded-full border border-pollen/25 bg-pollen/10 px-3 py-1 text-[11px] text-pollen-soft md:ml-0">
                  <span className="pollen-dot" aria-hidden="true" />
                  {t('demoData')}
                </span>
              </div>

              <div className="grid sm:grid-cols-[minmax(0,1fr)_300px] lg:grid-cols-[190px_minmax(0,1fr)_350px]">
                <aside className="relative hidden border-r border-terminal-line bg-terminal-2/60 px-3 py-5 lg:block">
                  <div className="mx-2 mb-3 text-[11px] text-terminal-muted">
                    {t('yourWorkspace')}
                  </div>
                  {sidebar.map(({ label, icon: Icon }, index) => (
                    <div
                      key={label}
                      className={cn(
                        'flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[12.5px]',
                        index === 0
                          ? 'bg-white/[0.06] text-terminal-ink shadow-[inset_0_1px_0_#ffffff10]'
                          : 'text-terminal-muted',
                      )}
                    >
                      <Icon size={15} aria-hidden="true" />
                      {label}
                    </div>
                  ))}
                  <div className="mx-2 mt-7 mb-2 text-[11px] text-terminal-muted">Watchlist</div>
                  {tokens.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-2.5 px-2.5 py-1.5 text-[12px] text-terminal-ink/80"
                    >
                      <span
                        className="size-2 rounded-full"
                        style={{ background: item.hue, boxShadow: `0 0 8px ${item.hue}` }}
                        aria-hidden="true"
                      />
                      {item.id}
                      <span className="ml-auto font-mono text-[10.5px] text-terminal-muted">
                        {item.change}
                      </span>
                    </div>
                  ))}
                  <div className="absolute right-3 bottom-5 left-5 flex items-center gap-2 text-[11px] text-terminal-muted">
                    <span className="size-1.5 rounded-full bg-[#7fd08a] shadow-[0_0_8px_#7fd08a]" />
                    {t('engineReady')}
                  </div>
                </aside>

                <div className="min-w-0 p-4 sm:p-5 lg:p-6">
                  <div className="flex items-center justify-between">
                    <span className="text-[14px] font-medium">Market discovery</span>
                    <span className="rounded-md border border-terminal-line px-2 py-0.5 font-mono text-[10.5px] text-terminal-muted">
                      Solana
                    </span>
                  </div>
                  <dl className="mt-4 grid grid-cols-3 gap-2">
                    {kpis.map((kpi) => (
                      <div
                        key={kpi.label}
                        className="rounded-xl border border-terminal-line bg-white/[0.025] px-3 py-2.5"
                      >
                        <dt className="truncate text-[10.5px] text-terminal-muted">{kpi.label}</dt>
                        <dd
                          className={cn(
                            'mt-1 font-mono text-[14px] tracking-[-0.02em] sm:text-[16px]',
                            kpi.accent && 'text-pollen',
                          )}
                        >
                          {kpi.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                  <div className="mt-5 flex gap-5 border-b border-terminal-line text-[12px] text-terminal-muted">
                    <span className="border-b border-pollen pb-2.5 text-terminal-ink">
                      {t('marketActivity')}
                    </span>
                    <span className="pb-2.5">{t('newPairs')}</span>
                    <span className="hidden pb-2.5 sm:inline">{t('wallets')}</span>
                  </div>
                  <TokenTable selected={selected} onSelect={setSelected} />
                  <MarketChart token={selected} points={example.points} />
                </div>
                <AgentPanel
                  token={selected}
                  question={`${selected} / ${example.question}`}
                  answer={example.answer}
                />
              </div>

              <div className="flex justify-between border-t border-terminal-line bg-terminal-2 px-4 py-2.5 font-mono text-[10px] text-terminal-muted sm:px-5">
                <span>{t('terminalStatus')}</span>
                <span className="hidden sm:block">{t('researchOnly')}</span>
              </div>
            </div>
          </div>
        </div>
        <p className="mt-6 flex justify-between gap-6 text-[12px] text-terminal-ink/55">
          <span>{t('figureCaption')}</span>
          <a
            href="/app.html"
            className="link-underline relative hidden text-terminal-ink/80 sm:inline"
          >
            {t('openApp')}
          </a>
        </p>
      </Container>
    </section>
  );
}

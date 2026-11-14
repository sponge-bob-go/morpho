import { useRef, useState } from 'react';
import { BarChart3, Clock3, MessageSquare, Search } from 'lucide-react';
import { useLanguage } from '../../app/LanguageProvider';
import { getTokenExample } from '../../data/tokens';
import type { TokenId } from '../../data/tokens';
import { useTilt } from '../../hooks/useTilt';
import { Container } from '../ui/Container';
import { StatusDot } from '../ui/StatusDot';
import { TokenTable } from '../terminal/TokenTable';
import { MarketChart } from '../terminal/MarketChart';
import { AgentPanel } from '../terminal/AgentPanel';

export function Terminal() {
  const { t, language } = useLanguage();
  const [selected, setSelected] = useState<TokenId>('FERN');
  const example = getTokenExample(selected, language);
  const ref = useRef<HTMLDivElement>(null);
  useTilt(ref, 1.5);
  const sidebar = [
    { label: 'Discovery', icon: Search },
    { label: 'Analytics', icon: BarChart3 },
    { label: 'Agent workspace', icon: MessageSquare },
    { label: 'Thesis monitor', icon: Clock3 },
  ];

  return (
    <section id="workspace" aria-labelledby="workspace-title" className="relative">
      <Container className="pt-[18px] pb-12 [perspective:1800px] sm:pb-[75px]">
        <h2 id="workspace-title" className="sr-only">
          {t('workspaceTitle').replace(/<br\s*\/?\s*>/gi, ' ')}
        </h2>
        <div data-motion="terminal">
          <div
            ref={ref}
            aria-label={t('terminalLabel')}
            className="panel-glint relative overflow-hidden rounded-xl bg-terminal text-terminal-ink shadow-[0_25px_70px_-20px_#06110e88] outline-1 -outline-offset-1 outline-[#ebf4e52b] md:overflow-visible md:transform-3d"
          >
            <div className="flex min-h-[58px] items-center gap-3 rounded-t-xl border-b border-terminal-line bg-[#1a2623] px-4 py-4 sm:min-h-[62px] sm:gap-[25px] sm:px-[23px]">
              <span className="text-[22px] font-medium tracking-[-.04em] sm:text-2xl">
                morpho{' '}
                <span className="ml-[17px] hidden text-[11px] font-normal tracking-normal text-terminal-muted lg:inline">
                  / Intelligence workspace
                </span>
              </span>
              <span className="ml-auto flex items-center gap-1.5 text-[9px] text-terminal-muted sm:text-[10px]">
                <StatusDot className="bg-[#a8c7a5]" />
                {t('demoData')}
              </span>
            </div>
            <div className="grid bg-terminal sm:grid-cols-[minmax(0,1fr)_290px] lg:grid-cols-[170px_minmax(0,1fr)_340px] lg:transform-3d">
              <aside className="relative hidden border-r border-terminal-line bg-[#18231f] px-3 py-6 lg:block">
                <div className="mx-2.5 mb-[18px] text-[10px] text-terminal-muted">
                  {t('yourWorkspace')}
                </div>
                {sidebar.map(({ label, icon: Icon }, index) => (
                  <div
                    key={label}
                    className={`flex items-center gap-[9px] rounded px-2.5 py-3 text-[11px] ${index === 0 ? 'bg-[#2f4035] text-[#d9e7cf]' : 'text-terminal-muted'}`}
                  >
                    <Icon size={16} aria-hidden="true" />
                    {label}
                  </div>
                ))}
                <div className="absolute right-3 bottom-[22px] left-[22px] flex items-center gap-1.5 text-[9px] text-terminal-muted">
                  <StatusDot className="bg-[#a8c7a5]" />
                  {t('engineReady')}
                </div>
              </aside>
              <div className="min-w-0 px-4 py-[22px] sm:p-[21px] lg:p-[25px]">
                <div className="flex items-center justify-between text-[13px] font-medium">
                  <span>Market discovery</span>
                  <span className="rounded border border-[#52614f] px-[7px] py-0.5 text-[10px] font-normal text-[#bac9b5]">
                    Solana
                  </span>
                </div>
                <div className="mt-[22px] flex gap-[17px] border-b border-terminal-line text-[11px] text-terminal-muted sm:gap-[13px] sm:text-[9px] lg:gap-5 lg:text-[10px]">
                  <span className="border-b border-[#c2d9b7] pb-3 text-[#c2d9b7]">
                    {t('marketActivity')}
                  </span>
                  <span className="pb-3">{t('newPairs')}</span>
                  <span className="pb-3">{t('wallets')}</span>
                </div>
                <TokenTable selected={selected} onSelect={setSelected} />
                <MarketChart token={selected} points={example.points} />
              </div>
              <AgentPanel question={`${selected} / ${example.question}`} answer={example.answer} />
            </div>
            <div className="flex justify-between rounded-b-xl border-t border-terminal-line bg-[#1a2623] px-4 py-2.5 text-[8px] text-terminal-muted sm:px-[23px] sm:text-[10px]">
              <span>{t('terminalStatus')}</span>
              <span className="hidden sm:block">{t('researchOnly')}</span>
            </div>
          </div>
        </div>
        <p className="mt-[22px] flex justify-between gap-[25px] text-[9px] text-[#bdcdbb] sm:text-[10px]">
          <span>{t('figureCaption')}</span>
          <span className="hidden sm:block">Morpho / Solana</span>
        </p>
      </Container>
    </section>
  );
}

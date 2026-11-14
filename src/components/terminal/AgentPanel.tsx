import { ArrowUpRight, ChartNoAxesCombined, Check, List, Sparkles } from 'lucide-react';
import { useLanguage } from '../../app/LanguageProvider';
import { StatusDot } from '../ui/StatusDot';

export function AgentPanel({ question, answer }: { question: string; answer: string }) {
  const { t } = useLanguage();
  const sources = [
    { icon: ArrowUpRight, text: t('engineSource') },
    { icon: List, text: t('newsSource') },
    { icon: ChartNoAxesCombined, text: t('chartSource') },
  ];
  return (
    <aside className="border-t border-terminal-line bg-[#22322c] p-[23px] sm:border-t-0 sm:border-l sm:p-[21px] lg:p-[25px] md:translate-z-2.5">
      <div className="flex items-center justify-between text-[13px] font-medium">
        <span>Agent analysis</span>
        <Sparkles aria-hidden="true" size={22} className="text-[#b6d8a9]" />
      </div>
      <div
        className="mt-5 mb-[17px] rounded-md bg-[#30483c] p-3.5 text-sm leading-[1.7] sm:min-h-[72px] sm:text-[13px]"
        data-testid="agent-question"
      >
        {question}
      </div>
      <div className="flex items-center gap-1.5 font-mono text-[10px] text-[#bad4af]">
        <StatusDot className="bg-[#a8c7a5]" />
        <span>morpho.analyze_token</span>
        <Check aria-hidden="true" size={13} className="ml-auto" />
      </div>
      <p
        aria-live="polite"
        className="mt-4 mb-[19px] text-sm leading-[1.85] text-[#c8d5c7] sm:min-h-[140px] sm:text-xs sm:leading-[1.9] lg:min-h-[110px]"
        data-testid="agent-answer"
      >
        {answer}
      </p>
      <div className="flex justify-between border-t border-terminal-line pt-3 text-[11px] text-terminal-muted sm:text-[10px]">
        <span>{t('evidence')}</span>
        <span>3</span>
      </div>
      {sources.map(({ icon: Icon, text }) => (
        <div
          key={text}
          className="flex items-center gap-2 pt-[7px] text-[11px] text-[#c8d5c7] sm:text-[10px]"
        >
          <Icon aria-hidden="true" size={14} className="shrink-0 text-[#b5ceaa]" />
          <span>{text}</span>
        </div>
      ))}
      <div className="mt-[18px] flex flex-wrap items-center gap-[7px] border-t border-terminal-line pt-[13px] text-[11px] sm:text-[10px]">
        <StatusDot className="bg-[#a8c7a5]" />
        <span>Thesis monitor</span>
        <small className="w-full pl-[13px] text-[10px] text-terminal-muted sm:text-[9px]">
          {t('fourSignals')}
        </small>
      </div>
    </aside>
  );
}

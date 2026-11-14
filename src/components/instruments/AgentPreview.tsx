import { useId } from 'react';
import { Check } from 'lucide-react';
import { useLanguage } from '../../app/LanguageProvider';
import { PreviewWindow } from '../ui/PreviewWindow';
import { StatusDot } from '../ui/StatusDot';

export function AgentPreview() {
  const { t, language } = useLanguage();
  const tooltipId = useId();
  return (
    <PreviewWindow
      title="Morpho / Agent"
      hint={t('sceneDemo')}
      className="-rotate-1 bg-[#f8fbf7] md:max-w-[490px]"
    >
      <p className="m-4 mt-[21px] font-serif text-lg leading-[1.55] text-[#2c4942] sm:m-[25px] sm:text-xl">
        {t('sceneAgentPrompt')}
      </p>
      <div
        tabIndex={0}
        aria-describedby={tooltipId}
        className="group/tool relative flex items-center gap-2 border-y border-[#d8e2d7] px-4 py-[14px] text-[#466a5c] outline-offset-[-3px] sm:px-6"
      >
        <StatusDot className="bg-[#6e9380]" />
        <code className="font-mono text-[9px] leading-relaxed sm:text-[10px]">
          morpho.wallet_activity
        </code>
        <Check size={16} aria-hidden="true" className="ml-auto" />
        <span
          id={tooltipId}
          role="tooltip"
          className="pointer-events-none invisible absolute inset-x-[15px] top-[calc(100%+6px)] z-20 translate-y-1 rounded-md bg-[#27473a] px-3.5 py-[11px] text-[11px] leading-[1.7] text-[#f6faf0] opacity-0 shadow-lg transition-[opacity,transform,visibility] duration-200 group-focus/tool:visible group-focus/tool:translate-y-0 group-focus/tool:opacity-100 group-hover/tool:visible group-hover/tool:translate-y-0 group-hover/tool:opacity-100"
        >
          {language === 'ru'
            ? 'Инструмент сопоставляет активность кошельков. Показан условный результат проверки.'
            : 'This tool compares wallet activity. The result shown is illustrative.'}
        </span>
      </div>
      <div className="px-4 py-5 sm:px-6 sm:py-[22px]">
        <span className="text-[10px] text-[#577460]">{t('sceneEvidence')}</span>
        <p className="mt-2 text-[13px] leading-[1.85] text-[#415b49]">{t('sceneAgentEvidence')}</p>
        <div
          data-motion="agent-caveat"
          className="mt-4 border-t border-[#d8e2d7] pt-3.5 sm:mt-[18px] sm:pt-4"
        >
          <span className="text-[10px] text-[#577460]">{t('sceneNextCheck')}</span>
          <p className="mt-[5px] text-[13px] leading-[1.8] text-[#4c6654] sm:text-xs">
            {t('sceneAgentCheck')}
          </p>
        </div>
      </div>
    </PreviewWindow>
  );
}

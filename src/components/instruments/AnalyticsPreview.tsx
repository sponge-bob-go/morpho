import { useLanguage } from '../../app/LanguageProvider';
import { PreviewWindow } from '../ui/PreviewWindow';

export function AnalyticsPreview() {
  const { t } = useLanguage();
  return (
    <PreviewWindow title="FERN / Analytics" hint="24h" className="rotate-2 bg-[#fffaf3] md:-mr-5">
      <div className="flex flex-wrap gap-3 px-4 pt-[18px] text-[9px] text-[#726255] sm:gap-[15px] sm:px-6 sm:pt-[22px] sm:text-[10px]">
        <span className="flex items-center gap-1.5">
          <i className="h-0.5 w-[13px] bg-[#52749c]" />
          {t('sceneVolumeIndex')}
        </span>
        <span className="flex items-center gap-1.5">
          <i className="h-0.5 w-[13px] bg-[#a47c64]" />
          {t('sceneLiquidityIndex')}
        </span>
      </div>
      <svg
        viewBox="0 0 420 180"
        role="img"
        aria-label={t('sceneChartLabel')}
        className="mx-4 mt-[15px] mb-[5px] h-[130px] w-[calc(100%_-_32px)] overflow-visible sm:mx-6 sm:h-[155px] sm:w-[calc(100%_-_48px)]"
      >
        <path d="M0 35H420M0 90H420M0 145H420" fill="none" stroke="#e8dfd4" strokeDasharray="3 5" />
        <path
          d="M0 148 45 142 90 144 135 135 180 130 225 132 270 117 315 114 360 107 420 103"
          fill="none"
          stroke="#a47c64"
          strokeWidth={2}
          strokeDasharray="5 5"
        />
        <path
          data-motion="analysis-line"
          d="M0 150 45 143 90 135 135 140 180 100 225 109 270 67 315 80 360 32 420 20"
          fill="none"
          stroke="#52749c"
          strokeWidth={2.2}
          strokeLinejoin="round"
        />
      </svg>
      <div className="grid grid-cols-2 gap-3 border-y border-[#e5d9cd] px-4 py-[15px] sm:gap-5 sm:px-6 sm:py-[17px]">
        <div className="flex flex-col gap-[5px]">
          <span className="text-[9px] text-[#786653] sm:text-[10px]">{t('sceneVolumeDelta')}</span>
          <strong className="font-mono text-[21px] leading-normal font-normal tracking-[-.04em] text-[#3d6083] sm:text-2xl">
            +86.4%
          </strong>
        </div>
        <div className="flex flex-col gap-[5px]">
          <span className="text-[9px] text-[#786653] sm:text-[10px]">
            {t('sceneLiquidityDelta')}
          </span>
          <strong className="font-mono text-[21px] leading-normal font-normal tracking-[-.04em] text-[#906c54] sm:text-2xl">
            +12.1%
          </strong>
        </div>
      </div>
      <p className="mt-3.5 px-4 pb-[18px] text-xs leading-[1.8] text-[#756252] sm:mt-4 sm:px-6 sm:pb-[22px]">
        {t('sceneAnalysisNote')}
      </p>
    </PreviewWindow>
  );
}

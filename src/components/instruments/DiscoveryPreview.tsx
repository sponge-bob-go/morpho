import { TrendingUp } from 'lucide-react';
import { useLanguage } from '../../app/LanguageProvider';
import { PreviewWindow } from '../ui/PreviewWindow';
import { StatusDot } from '../ui/StatusDot';
import { cn } from '../../lib/cn';

export function DiscoveryPreview() {
  const { t } = useLanguage();
  const rows = [
    ['MOSS', '$842.5K', '+12.8%'],
    ['FERN', '$1.28M', '+86.4%'],
    ['GROVE', '$624.8K', '+8.2%'],
  ];
  return (
    <PreviewWindow title="Discovery" hint={t('sceneDemo')} className="-rotate-2 md:-ml-[35px]">
      <div className="grid grid-cols-[1fr_1fr_.8fr] gap-2 px-4 pt-6 pb-3 text-[10px] text-[#65715f] sm:gap-[15px] sm:px-[23px]">
        <span>{t('asset')}</span>
        <span className="text-right">{t('volume')}</span>
        <span className="text-right">{t('sceneChange')}</span>
      </div>
      {rows.map(([id, volume, change]) => (
        <div
          key={id}
          className={cn(
            'mx-2 grid grid-cols-[1fr_1fr_.8fr] items-center gap-2 border-b border-[#e0e6d8] px-2 py-[17px] text-xs tabular-nums sm:mx-3 sm:gap-[15px] sm:px-3',
            id === 'FERN' && 'rounded-[5px] border-transparent bg-[#e3ebd9]',
          )}
        >
          <b className="flex items-center gap-1 font-medium sm:text-[13px]">
            {id === 'FERN' && <StatusDot className="bg-[#6d8359]" />}
            {id}
          </b>
          <span className="text-right">{volume}</span>
          <span className="text-right">{change}</span>
        </div>
      ))}
      <div className="mx-4 mt-[18px] mb-[25px] flex items-start gap-2.5 border-t border-[#d8dfd2] pt-[18px] sm:mx-6 sm:mt-[22px] sm:gap-[13px]">
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#e7efdd] text-[#4f6e3c]">
          <TrendingUp size={17} aria-hidden="true" />
        </span>
        <div>
          <strong className="block text-[11px] font-medium sm:text-xs">{t('sceneSignal')}</strong>
          <p className="mt-1.5 text-xs leading-[1.7] text-[#5c6c55]">{t('sceneSignalNote')}</p>
        </div>
      </div>
    </PreviewWindow>
  );
}

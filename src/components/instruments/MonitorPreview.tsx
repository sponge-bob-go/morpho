import { useLanguage } from '../../app/LanguageProvider';
import { PreviewWindow } from '../ui/PreviewWindow';
import { StatusDot } from '../ui/StatusDot';

export function MonitorPreview() {
  const { t } = useLanguage();
  const events = [
    { time: '10:24', title: t('sceneThesisStart'), text: t('sceneThesisBody') },
    { time: '11:08', title: t('sceneThesisEvidence'), text: t('sceneThesisEvidenceBody') },
    { time: '11:42', title: t('sceneThesisReview'), text: t('sceneThesisReviewBody') },
  ];
  return (
    <PreviewWindow
      title="FERN / Thesis"
      hint={t('sceneHistory')}
      className="sm:grid sm:max-w-[620px] sm:grid-cols-3 sm:[&>div:first-child]:col-span-full"
    >
      {events.map((event, index) => (
        <div
          key={event.time}
          className="grid grid-cols-[38px_1fr] gap-4 px-[18px] pt-4 pb-1 sm:block sm:px-5 sm:pt-7 sm:pb-6"
        >
          <time className="font-mono text-[10px] leading-normal text-[#786d56]">{event.time}</time>
          <div className="relative border-l border-[#c9c1ac] pb-3 pl-4 sm:mt-5 sm:border-t sm:border-l-0 sm:pt-[22px] sm:pb-0 sm:pl-0">
            <span
              aria-hidden="true"
              className={`absolute top-[5px] -left-1 size-[7px] rounded-full sm:-top-1 sm:left-0 ${index === 2 ? 'bg-pollen outline-4 outline-pollen/25 shadow-[0_0_12px_#f4c362]' : 'bg-[#9b9479]'}`}
            />
            <strong
              className={`block text-xs leading-relaxed font-medium ${index === 2 ? 'text-[#8a6418]' : ''}`}
            >
              {event.title}
            </strong>
            <p className="mt-[5px] text-xs leading-[1.8] text-[#6c624f] sm:mt-2">{event.text}</p>
          </div>
        </div>
      ))}
      <div className="flex items-start gap-[9px] border-t border-[#e2dac9] px-[18px] py-4 text-[10px] leading-[1.8] text-[#76694f] sm:col-span-full sm:px-[22px] sm:py-[17px]">
        <StatusDot className="mt-[5px] bg-[#85916d]" />
        <span>{t('sceneThesisFoot')}</span>
      </div>
    </PreviewWindow>
  );
}

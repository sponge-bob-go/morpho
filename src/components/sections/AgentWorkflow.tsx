import { ArrowDown } from 'lucide-react';
import { useLanguage } from '../../app/LanguageProvider';
import { Container } from '../ui/Container';
import { Multiline } from '../ui/Multiline';
import { TextLink } from '../ui/TextLink';

export function AgentWorkflow() {
  const { t } = useLanguage();
  return (
    <section id="agents">
      <Container className="grid grid-cols-1 gap-[35px] pt-5 pb-[60px] sm:grid-cols-2 sm:gap-[30px] sm:py-[65px] md:gap-[90px] md:pb-[100px]">
        <div>
          <h2 className="section-heading">
            <Multiline text={t('agentsTitle')} />
          </h2>
          <p className="mt-[25px] max-w-[480px] text-base leading-[1.85] text-muted">
            {t('agentsIntro')}
          </p>
          <p className="mt-[26px] font-serif text-[22px] leading-[1.6] italic sm:text-[23px]">
            <Multiline text={t('agentsConclusion')} />
          </p>
          <TextLink href="#research" className="mt-[22px] text-blue">
            {t('agentsLink')}
          </TextLink>
        </div>
        <div
          data-scene="agent-diagram"
          className="relative self-center overflow-hidden rounded-[10px] bg-[#e2e7db] px-[23px] py-7 sm:p-[26px] md:p-[35px]"
        >
          <span className="text-[11px] text-[#5f7155]">{t('diagramTask')}</span>
          <p className="mt-4 font-serif text-[25px] leading-[1.4] text-[#2a412e] sm:text-[23px] md:text-[26px]">
            <Multiline text={t('diagramQuestion')} />
          </p>
          <div data-motion="diagram-connection" className="flex items-center gap-4 py-7">
            <span
              data-motion="diagram-line"
              className="relay-line relative h-px flex-1 origin-left bg-[#94a28c]"
            />
            <i className="font-mono text-[11px] not-italic text-[#4f7056]">MCP</i>
            <span
              data-motion="diagram-line"
              className="relay-line relative h-px flex-1 origin-left bg-[#94a28c]"
            />
          </div>
          <div className="flex gap-2.5">
            {[t('diagramAnalytics'), t('diagramNews'), t('diagramCharts')].map((label) => (
              <div
                key={label}
                className="flex-1 rounded bg-[#f6f7ee] px-[5px] py-3 text-center text-xs sm:text-[10px] md:text-xs"
              >
                {label}
              </div>
            ))}
          </div>
          <div className="mt-[25px] flex items-center gap-5">
            <ArrowDown aria-hidden="true" size={23} className="shrink-0 text-olive" />
            <p className="text-[15px] leading-[1.8]">
              <Multiline text={t('diagramAnswer')} />
            </p>
          </div>
          <span className="mt-[23px] block text-[11px] leading-[1.8] text-[#617056]">
            {t('diagramCaption')}
          </span>
        </div>
      </Container>
    </section>
  );
}

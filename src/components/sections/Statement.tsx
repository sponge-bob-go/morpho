import { ArrowUpRight } from 'lucide-react';
import { useLanguage } from '../../app/LanguageProvider';
import { Container } from '../ui/Container';
import { RichText } from '../ui/RichText';
import { RevealWords } from '../ui/Reveal';

/** A single large statement set like a page of a book, then the small print beneath it. */
export function Statement() {
  const { t } = useLanguage();
  return (
    <section
      id="about"
      data-scene="statement"
      data-atmosphere="dark"
      className="relative bg-forest pt-28 pb-24 text-terminal-ink sm:pt-40 sm:pb-32"
    >
      <Container>
        <p
          data-reveal-group
          className="max-w-[1240px] indent-[10vw] text-[clamp(26px,3.4vw,52px)] leading-[1.1] font-[440] tracking-[-0.032em]"
        >
          <RevealWords text={t('statement')} />
        </p>
        <div className="mt-20 grid gap-8 border-t border-terminal-line pt-6 text-[15px] leading-[1.5] sm:mt-28 sm:grid-cols-[1fr_1fr_1fr]">
          <p className="text-terminal-ink/80">
            <RichText text={t('statementLead')} />
          </p>
          <div className="sm:col-span-2 sm:grid sm:grid-cols-2 sm:gap-8">
            <p className="max-w-[380px] text-terminal-ink/65">{t('statementBody')}</p>
            <div className="mt-6 flex flex-col items-start gap-1 sm:mt-0">
              <a
                href="#research"
                className="link-underline relative inline-flex min-h-11 items-center gap-1.5 text-terminal-ink"
              >
                {t('learnMore')}
                <ArrowUpRight size={15} aria-hidden="true" />
              </a>
              <a
                href="#access"
                className="link-underline relative inline-flex min-h-11 items-center gap-1.5 text-terminal-ink/70"
              >
                {t('navAccess')}
                <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </Container>
      <span
        data-butterfly-anchor="statement"
        data-scale="0.42"
        data-scale-mobile="0.5"
        data-focus="0.4"
        data-side="1"
        aria-hidden="true"
        className="absolute top-[70px] right-[9%] size-px"
      />
    </section>
  );
}

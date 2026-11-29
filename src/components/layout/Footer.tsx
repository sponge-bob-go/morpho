import { useLanguage } from '../../app/LanguageProvider';
import { Container } from '../ui/Container';
import { RichText } from '../ui/RichText';

/**
 * The footer waits underneath the page: it is sticky at the bottom and the last
 * section lifts away like a curtain to reveal it and the name set across the width.
 */
export function Footer() {
  const { t } = useLanguage();
  const links = [
    { href: '#features', label: t('navFeatures') },
    { href: '#research', label: t('navHow') },
    { href: '#agents', label: t('navAgents') },
    { href: './app.html', label: t('openApp') },
  ];
  return (
    <footer
      data-atmosphere="dark"
      className="sticky bottom-0 z-0 overflow-clip bg-forest text-terminal-ink"
    >
      <Container className="pt-16 pb-6">
        <div className="grid gap-10 sm:grid-cols-[1.4fr_1fr_1fr]">
          <p className="text-[clamp(24px,2.4vw,34px)] leading-[1.1] font-[460] tracking-[-0.03em]">
            <RichText text={t('footerLead')} />
          </p>
          <nav aria-label={t('footerProduct')} className="flex flex-col gap-1 text-[14px]">
            {links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="w-fit py-1 opacity-80 transition-opacity hover:opacity-100"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <div className="text-[13px] leading-[1.6] opacity-60 sm:text-right">
            <p>{t('footerNote')}</p>
            <a
              href="#main"
              data-cursor={t('cursorTop')}
              className="mt-4 inline-block py-2 opacity-100"
            >
              {t('backTop')}
            </a>
          </div>
        </div>
      </Container>
      <div
        aria-hidden="true"
        className="px-gutter text-[26vw] leading-[0.78] font-[520] tracking-[-0.075em] whitespace-nowrap select-none"
      >
        morpho
        <span className="ml-[0.02em] inline-block size-[0.13em] rounded-full bg-pollen" />
      </div>
      <Container className="flex flex-wrap justify-between gap-3 py-5 text-[12px] opacity-50">
        <span>© {new Date().getFullYear()} Morpho</span>
        <span>{t('footerMade')}</span>
      </Container>
    </footer>
  );
}

import { useLanguage } from '../../app/LanguageProvider';
import { Container } from '../ui/Container';
import { Wordmark } from '../ui/Wordmark';

export function Footer() {
  const { t } = useLanguage();
  const links = [
    { href: '#features', label: t('navFeatures') },
    { href: '#research', label: t('navHow') },
    { href: '#agents', label: t('navAgents') },
    { href: '/app.html', label: t('openApp') },
  ];
  return (
    <footer data-atmosphere="dark" className="relative overflow-clip bg-forest text-terminal-ink">
      <Container className="border-t border-terminal-line pt-14 pb-8">
        <div className="grid gap-10 sm:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Wordmark className="text-[34px]" />
            <p className="mt-4 max-w-[320px] text-[14px] leading-[1.6] text-terminal-ink/60">
              {t('footerTagline')}
            </p>
          </div>
          <nav aria-label={t('footerProduct')} className="flex flex-col gap-1 text-[14px]">
            <span className="mb-2 text-[12px] text-terminal-ink/45">{t('footerProduct')}</span>
            {links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="w-fit py-1 text-terminal-ink/80 transition-colors hover:text-pollen-soft"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <div className="text-[13px] leading-[1.6] text-terminal-ink/55 sm:text-right">
            <p>{t('footerNote')}</p>
            <a
              href="#main"
              className="mt-4 inline-block py-2 text-terminal-ink/80 hover:text-pollen-soft"
            >
              {t('backTop')}
            </a>
          </div>
        </div>
      </Container>
      <div
        aria-hidden="true"
        className="wordmark-giant pointer-events-none -mb-[0.2em] text-center text-[25vw] leading-[0.8] font-[550] tracking-[-0.07em] select-none"
      >
        morpho
      </div>
      <Container className="relative flex flex-wrap justify-between gap-3 pb-6 text-[11.5px] text-terminal-ink/45">
        <span>© {new Date().getFullYear()} Morpho</span>
        <span>{t('footerMade')}</span>
      </Container>
    </footer>
  );
}

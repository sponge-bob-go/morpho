import { useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useLanguage } from '../../app/LanguageProvider';
import { cn } from '../../lib/cn';
import { Container } from '../ui/Container';
import { Wordmark } from '../ui/Wordmark';

export function Header() {
  const { t, language, toggleLanguage } = useLanguage();
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const media = window.matchMedia('(min-width: 851px)');
    const resize = () => {
      if (media.matches) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && open) {
        setOpen(false);
        menu.current?.focus();
      }
    };
    media.addEventListener('change', resize);
    document.addEventListener('keydown', escape);
    return () => {
      media.removeEventListener('change', resize);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);

  const links = [
    { href: '#features', label: t('navFeatures') },
    { href: '#research', label: t('navHow') },
    { href: '#agents', label: t('navAgents') },
  ];
  return (
    <header className="absolute inset-x-0 top-0 z-30">
      <Container className="relative flex h-[82px] items-center gap-6 md:h-[100px] lg:gap-10">
        <div className="pointer-events-none absolute inset-x-gutter bottom-0 h-px bg-[#293c3426]" />
        <Wordmark className="text-[32px] md:text-[39px]" />
        <nav
          data-mobile-nav
          id="main-navigation"
          aria-label={t('navigation')}
          className={cn(
            'absolute inset-x-gutter top-20 flex-col gap-0 rounded-lg border border-line bg-paper px-[22px] py-3.5 text-[13px] md:static md:ml-auto md:flex md:flex-row md:gap-5 md:border-0 md:bg-transparent md:p-0 lg:gap-7',
            open ? 'flex' : 'hidden',
          )}
        >
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="nav-link relative flex min-h-11 items-center py-3"
            >
              {link.label}
            </a>
          ))}
          <a
            href="#access"
            onClick={() => setOpen(false)}
            className="flex min-h-11 items-center py-3 md:hidden"
          >
            {t('navAccess')}
          </a>
        </nav>
        <div className="ml-auto flex items-center gap-4 md:ml-0 lg:gap-[23px]">
          <button
            ref={menu}
            data-menu-control
            id="menu-toggle"
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-controls="main-navigation"
            aria-expanded={open}
            aria-label={
              language === 'ru'
                ? open
                  ? 'Закрыть меню'
                  : 'Открыть меню'
                : open
                  ? 'Close menu'
                  : 'Open menu'
            }
            className="grid size-11 place-items-center md:hidden"
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
          <button
            data-language-control
            id="language"
            type="button"
            onClick={toggleLanguage}
            aria-label={language === 'ru' ? 'Switch to English' : 'Переключить на русский'}
            className="min-h-11 text-xs"
          >
            {language.toUpperCase()}{' '}
            <span className="opacity-65">/ {language === 'ru' ? 'EN' : 'RU'}</span>
          </button>
          <a
            href="#access"
            className="hidden min-h-[42px] items-center rounded-md bg-ink px-[17px] py-3 text-xs font-medium text-[#fbfcf6] transition-colors hover:bg-[#3c5848] md:inline-flex"
          >
            {t('navAccess')}
          </a>
        </div>
      </Container>
    </header>
  );
}

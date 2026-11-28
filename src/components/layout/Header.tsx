import { useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useLanguage } from '../../app/LanguageProvider';
import { cn } from '../../lib/cn';
import { Wordmark } from '../ui/Wordmark';

export function Header() {
  const { t, language, toggleLanguage } = useLanguage();
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [solid, setSolid] = useState(false);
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

  // Step aside while reading downwards, return as soon as the reader scrolls back up.
  useEffect(() => {
    let last = window.scrollY;
    const scroll = () => {
      const y = window.scrollY;
      setSolid(y > 40);
      if (Math.abs(y - last) < 6) return;
      setHidden(y > last && y > 480);
      last = y;
    };
    scroll();
    window.addEventListener('scroll', scroll, { passive: true });
    return () => window.removeEventListener('scroll', scroll);
  }, []);

  const links = [
    { href: '#features', label: t('navFeatures') },
    { href: '#research', label: t('navHow') },
    { href: '#agents', label: t('navAgents') },
  ];
  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-50 px-3 pt-3 transition-transform duration-500 ease-(--ease-morpho) sm:px-5 sm:pt-4',
        hidden && !open && '-translate-y-[120%]',
      )}
    >
      <div
        className={cn(
          'relative mx-auto flex h-[60px] max-w-[1320px] items-center gap-4 rounded-full pr-2 pl-5 transition-[background,box-shadow,border-color] duration-500 sm:pl-6 lg:gap-8',
          solid || open ? 'glass' : 'border border-transparent',
        )}
      >
        <Wordmark className="text-[27px]" />
        <nav
          data-mobile-nav
          id="main-navigation"
          aria-label={t('navigation')}
          className={cn(
            'absolute inset-x-0 top-[calc(100%+8px)] flex-col rounded-[24px] px-5 py-3 text-[15px] md:static md:mx-auto md:flex md:flex-row md:gap-1 md:bg-transparent md:p-0 md:text-[14px] md:shadow-none md:backdrop-blur-none',
            open ? 'glass flex' : 'hidden',
          )}
        >
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="relative flex min-h-11 items-center py-3 md:px-3.5"
            >
              <span className="roll">
                <span data-text={link.label}>{link.label}</span>
              </span>
            </a>
          ))}
          <a
            href="/app.html"
            onClick={() => setOpen(false)}
            className="relative flex min-h-11 items-center py-3 md:px-3.5"
          >
            <span className="roll">
              <span data-text={language === 'ru' ? 'Приложение ↗' : 'App ↗'}>
                {language === 'ru' ? 'Приложение ↗' : 'App ↗'}
              </span>
            </span>
          </a>
          <a
            href="#access"
            onClick={() => setOpen(false)}
            className="flex min-h-11 items-center py-3 md:hidden"
          >
            {t('navAccess')}
          </a>
        </nav>
        <div className="ml-auto flex items-center gap-1.5 md:ml-0">
          <button
            data-language-control
            id="language"
            type="button"
            onClick={toggleLanguage}
            aria-label={language === 'ru' ? 'Switch to English' : 'Переключить на русский'}
            className="flex min-h-11 items-center rounded-full px-3 font-mono text-[12px] tracking-wide transition-colors hover:bg-white/40"
          >
            {language.toUpperCase()}
            <span className="ml-1 opacity-45">/ {language === 'ru' ? 'EN' : 'RU'}</span>
          </button>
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
            className="grid size-11 place-items-center rounded-full md:hidden"
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
          <a
            href="#access"
            className="hidden min-h-[44px] items-center gap-2.5 rounded-full bg-ink px-5 text-[13.5px] font-medium text-cream shadow-[inset_0_1px_0_#ffffff1f] transition-shadow duration-300 hover:shadow-[inset_0_1px_0_#ffffff2a,0_10px_30px_-10px_#f4c36288] md:inline-flex"
          >
            <span className="pollen-dot" aria-hidden="true" />
            {t('navAccess')}
          </a>
        </div>
        <span
          aria-hidden="true"
          className="scroll-progress pointer-events-none absolute inset-x-8 -bottom-px h-px bg-gradient-to-r from-transparent via-pollen to-transparent"
        />
      </div>
    </header>
  );
}

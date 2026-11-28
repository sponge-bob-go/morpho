import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { useLanguage } from '../../app/LanguageProvider';
import { cn } from '../../lib/cn';
import type { Theme } from '../../lib/theme';
import { readTheme, saveTheme, themes } from '../../lib/theme';
import { Wordmark } from '../ui/Wordmark';

/** Which kind of section sits under the header right now: light paper or a dark scene. */
function useTone() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const update = () => {
      if (document.documentElement.dataset.theme === 'black') return setDark(true);
      const regions = document.querySelectorAll<HTMLElement>('[data-atmosphere]');
      for (const region of regions) {
        const rect = region.getBoundingClientRect();
        if (rect.top <= 32 && rect.bottom > 32)
          return setDark(region.dataset.atmosphere !== 'light');
      }
      setDark(false);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('morpho:theme', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('morpho:theme', update);
    };
  }, []);
  return dark;
}

export function ThemeSwitch({ className }: { className?: string }) {
  const { t } = useLanguage();
  const [theme, setTheme] = useState<Theme>('beige');
  useEffect(() => setTheme(readTheme('beige')), []);
  const choose = (next: Theme) => {
    setTheme(next);
    saveTheme(next);
    if (next === 'beige') delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = next;
    window.dispatchEvent(new Event('morpho:theme'));
  };
  const names: Record<Theme, string> = {
    beige: t('themeBeige'),
    white: t('themeWhite'),
    black: t('themeBlack'),
  };
  return (
    <div
      role="radiogroup"
      aria-label={t('themeLabel')}
      className={cn('flex items-center', className)}
    >
      {themes.map((entry) => (
        <button
          key={entry.id}
          type="button"
          role="radio"
          aria-checked={theme === entry.id}
          aria-label={names[entry.id]}
          title={names[entry.id]}
          onClick={() => choose(entry.id)}
          className="grid size-7 place-items-center rounded-full"
        >
          <span
            className={cn(
              'size-3 rounded-full ring-1 ring-current/40 transition-transform duration-300',
              theme === entry.id && 'scale-125 ring-2 ring-current',
            )}
            style={{ background: entry.swatch }}
          />
        </button>
      ))}
    </div>
  );
}

export function Header() {
  const { t, language, toggleLanguage } = useLanguage();
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const menu = useRef<HTMLButtonElement>(null);
  const dark = useTone();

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

  useEffect(() => {
    let last = window.scrollY;
    const scroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) < 6) return;
      setHidden(y > last && y > 600);
      last = y;
    };
    window.addEventListener('scroll', scroll, { passive: true });
    return () => window.removeEventListener('scroll', scroll);
  }, []);

  const links = [
    { href: '#features', label: t('navFeatures') },
    { href: '#research', label: t('navHow') },
    { href: '#agents', label: t('navAgents') },
    { href: './app.html', label: language === 'ru' ? 'Приложение' : 'App' },
  ];
  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-50 transition-[transform,color] duration-500 ease-(--ease-morpho)',
        dark ? 'text-terminal-ink' : 'text-ink',
        hidden && !open && '-translate-y-full',
      )}
    >
      <div className="relative flex h-[64px] items-center gap-6 px-gutter text-[13.5px]">
        <Wordmark className="text-[22px]" />
        <nav
          data-mobile-nav
          id="main-navigation"
          aria-label={t('navigation')}
          className={cn(
            'absolute inset-x-3 top-[calc(100%+4px)] flex-col rounded-[22px] bg-ink px-5 py-3 text-[17px] text-paper md:static md:mx-auto md:flex md:flex-row md:gap-6 md:bg-transparent md:p-0 md:text-[13.5px] md:text-current lg:absolute lg:top-1/2 lg:left-1/2 lg:-translate-x-1/2 lg:-translate-y-1/2',
            open ? 'flex' : 'hidden',
          )}
        >
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="relative flex min-h-11 items-center md:min-h-0"
            >
              <span className="roll">
                <span data-text={link.label}>{link.label}</span>
              </span>
            </a>
          ))}
          <a
            href="#access"
            onClick={() => setOpen(false)}
            className="flex min-h-11 items-center md:hidden"
          >
            {t('navAccess')}
          </a>
          <ThemeSwitch className="mt-2 -ml-1.5 md:hidden" />
        </nav>
        <div className="ml-auto flex items-center gap-1 md:ml-0 lg:ml-auto">
          <ThemeSwitch className="mr-2 hidden md:flex" />
          <button
            data-language-control
            id="language"
            type="button"
            onClick={toggleLanguage}
            aria-label={language === 'ru' ? 'Switch to English' : 'Переключить на русский'}
            className="flex min-h-11 items-center px-2 font-mono text-[12px]"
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
            className="grid size-11 place-items-center md:hidden"
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
          <a
            href="#access"
            className="link-underline relative hidden min-h-11 items-center gap-1 pl-3 md:inline-flex"
          >
            {t('navAccess')}
            <ArrowUpRight size={14} aria-hidden="true" />
          </a>
        </div>
      </div>
    </header>
  );
}

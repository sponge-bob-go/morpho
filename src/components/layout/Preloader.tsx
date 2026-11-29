import { useLanguage } from '../../app/LanguageProvider';

/**
 * Shown only while `html.intro` is set (first plain visit, motion allowed): a quiet line
 * on paper with a counter, then a forest-night curtain rises and lifts the page into view.
 * The sequence itself lives in useHeroIntro.
 */
export function Preloader() {
  const { t } = useLanguage();
  return (
    <div aria-hidden="true" className="preloader pointer-events-none fixed inset-0 z-[90]">
      <div data-pre-paper className="absolute inset-0 grid place-items-center bg-paper text-ink">
        <p data-pre-line className="text-[14px] tracking-[-0.01em]">
          {t('preloaderLine')}
        </p>
        <span
          data-pre-count
          className="absolute right-[var(--spacing-gutter)] bottom-6 font-mono text-[12px] text-ink/60 tabular-nums"
        >
          0
        </span>
      </div>
      <div data-pre-ink className="absolute inset-0 translate-y-full bg-forest" />
    </div>
  );
}

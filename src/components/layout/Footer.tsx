import { useLanguage } from '../../app/LanguageProvider';
import { Container } from '../ui/Container';
import { Wordmark } from '../ui/Wordmark';

export function Footer() {
  const { t } = useLanguage();
  return (
    <footer className="pt-[35px] pb-[25px]">
      <Container>
        <div className="flex flex-wrap items-center gap-5 pb-[30px] sm:gap-[35px]">
          <Wordmark className="text-[35px]" />
          <p className="order-3 w-full text-xs text-muted sm:order-0 sm:w-auto sm:text-[13px]">
            {t('footerTagline')}
          </p>
          <a href="#main" className="ml-auto py-3 text-xs">
            {t('backTop')}
          </a>
        </div>
        <div className="flex flex-wrap justify-between gap-3.5 border-t border-line pt-5 text-[10px] text-muted sm:gap-[25px]">
          <span>© {new Date().getFullYear()} Morpho</span>
          <p className="order-3 w-full sm:order-0 sm:w-auto sm:max-w-[470px]">{t('footerNote')}</p>
          <span>Made for curious minds.</span>
        </div>
      </Container>
    </footer>
  );
}

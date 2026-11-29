import { useEffect, useState } from 'react';
import type { CSSProperties, FormEvent } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { useLanguage } from '../../app/LanguageProvider';
import { artwork } from '../../lib/assets';
import { Container } from '../ui/Container';
import { RevealLines } from '../ui/Reveal';

export function EarlyAccess() {
  const { t } = useLanguage();
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
  };

  return (
    <section
      id="access"
      data-atmosphere="dark"
      className="relative isolate overflow-clip rounded-b-[28px] bg-forest text-terminal-ink shadow-[0_40px_80px_-30px_#000000aa] sm:rounded-b-[40px]"
    >
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <img
          data-motion="access-landscape"
          src={artwork.valley}
          alt=""
          width={1672}
          height={941}
          loading="lazy"
          className="size-full max-w-none scale-110 object-cover object-[50%_30%] opacity-45 brightness-[.55] saturate-[.8]"
        />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,#0c1512_0%,#0c151299_35%,#0c1512cc_75%,#0c1512_100%)]" />
        <div
          data-motion="access-glow"
          className="glow-orb absolute top-[18%] left-1/2 size-[min(900px,120vw)] -translate-x-1/2"
          style={{ '--orb': '#f4c36238' } as CSSProperties}
        />
      </div>
      <span
        data-butterfly-anchor="access"
        data-scale="0.55"
        data-scale-mobile="0.6"
        data-focus="0.45"
        data-side="1"
        aria-hidden="true"
        className="absolute top-[90px] left-[80%] size-px sm:top-[170px] sm:left-[72%]"
      />
      <Container className="flex min-h-[90svh] flex-col items-center justify-center py-32 text-center">
        <p className="label text-terminal-ink/70">
          <span className="pollen-dot live" aria-hidden="true" />
          {t('sectionAccess')}
        </p>
        <h2
          data-reveal-group
          className="t-display mt-8 text-[clamp(40px,10.5vw,58px)] sm:text-[clamp(58px,8vw,112px)]"
        >
          <RevealLines text={t('accessTitle')} />
        </h2>
        <p className="mt-8 max-w-[460px] text-[17px] leading-[1.6] text-terminal-ink/70">
          {t('accessDescription')}
        </p>
        <form onSubmit={submit} aria-label={t('emailLabel')} className="mt-12 w-full max-w-[520px]">
          <label htmlFor="email" className="sr-only">
            {t('emailLabel')}
          </label>
          <div className="email-field glass-dark flex items-center rounded-full p-1.5 pl-6 transition-[border-color,box-shadow] duration-300">
            <input
              id="email"
              type="email"
              name="email"
              autoComplete="email"
              required
              disabled={!ready}
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setSubmitted(false);
              }}
              placeholder={t('emailPlaceholder')}
              aria-describedby="form-note"
              className="min-w-0 flex-1 border-0 bg-transparent py-3 text-[16px] text-terminal-ink outline-none placeholder:text-terminal-ink/45 disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={!ready}
              aria-label={t('submitAccess')}
              className="group flex min-h-12 items-center gap-2 rounded-full bg-pollen px-5 text-[14px] font-medium text-ink shadow-[0_0_30px_-6px_#f4c362aa] transition-shadow hover:shadow-[0_0_40px_-4px_#f4c362] disabled:opacity-60"
            >
              <span className="hidden sm:inline">{t('navAccess')}</span>
              <ArrowUpRight
                size={18}
                aria-hidden="true"
                className="transition-transform duration-500 ease-(--ease-morpho) group-hover:rotate-45"
              />
            </button>
          </div>
          <p
            id="form-note"
            role="status"
            className="mx-auto mt-4 min-h-10 max-w-[380px] text-[12.5px] leading-[1.6] text-terminal-ink/55"
          >
            {t(submitted ? 'formSubmitted' : 'formNote')}
          </p>
        </form>
      </Container>
    </section>
  );
}

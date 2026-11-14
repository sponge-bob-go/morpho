import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import { useLanguage } from '../../app/LanguageProvider';
import { Container } from '../ui/Container';
import { Multiline } from '../ui/Multiline';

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
    <section id="access" className="bg-forest text-[#f2f5e9]">
      <Container className="grid grid-cols-1 items-center gap-[35px] py-[55px] sm:grid-cols-[1.15fr_1fr] sm:gap-[30px] sm:pt-[75px] sm:pb-20 md:gap-[90px]">
        <div>
          <h2 className="text-[35px] leading-[1.15] font-normal tracking-[-.035em] md:text-[clamp(35px,3.4vw,49px)]">
            <Multiline text={t('accessTitle')} />
          </h2>
          <p className="mt-[23px] max-w-[460px] text-[15px] text-[#c3cfb8] sm:text-base">
            {t('accessDescription')}
          </p>
        </div>
        <form onSubmit={submit} aria-label={t('emailLabel')}>
          <label htmlFor="email" className="mb-3 block text-sm">
            {t('emailLabel')}
          </label>
          <div className="email-field relative flex border-b border-[#8da387]">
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
              className="min-w-0 flex-1 rounded-none border-0 bg-transparent py-4 text-[17px] text-[#f3f7ee] placeholder:text-[#c1d1b6] disabled:opacity-65"
            />
            <button
              type="submit"
              disabled={!ready}
              aria-label={t('submitAccess')}
              className="group grid w-[55px] place-items-center text-[#edf5e5] disabled:opacity-65"
            >
              <ArrowRight
                size={22}
                aria-hidden="true"
                className="transition-transform duration-300 group-hover:translate-x-1"
              />
            </button>
          </div>
          <p
            id="form-note"
            role="status"
            className="mt-[15px] min-h-10 max-w-[370px] text-[11px] leading-[1.8] text-[#bacdaf]"
          >
            {t(submitted ? 'formSubmitted' : 'formNote')}
          </p>
        </form>
      </Container>
    </section>
  );
}

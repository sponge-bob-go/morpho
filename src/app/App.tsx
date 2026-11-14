import { useRef, useState } from 'react';
import { useLanguage } from './LanguageProvider';
import { artwork } from '../lib/assets';
import { useSceneMotion } from '../hooks/useSceneMotion';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { Hero } from '../components/sections/Hero';
import { Terminal } from '../components/sections/Terminal';
import { Instruments } from '../components/sections/Instruments';
import { Research } from '../components/sections/Research';
import { AgentWorkflow } from '../components/sections/AgentWorkflow';
import { EarlyAccess } from '../components/sections/EarlyAccess';

export function App() {
  const { t, language } = useLanguage();
  const main = useRef<HTMLElement>(null);
  const research = useRef<HTMLElement>(null);
  const [step, setStep] = useState(0);
  useSceneMotion(main, language);

  const explore = (next: number) => {
    setStep(next);
    requestAnimationFrame(() => {
      research.current?.scrollIntoView({
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
          ? 'instant'
          : 'smooth',
      });
      research.current
        ?.querySelector<HTMLButtonElement>(`[data-step="${next}"]`)
        ?.focus({ preventScroll: true });
    });
  };

  return (
    <>
      <a
        href="#main"
        className="fixed top-[-100px] left-5 z-50 bg-ink px-5 py-3 text-white focus:top-3"
      >
        {t('skip')}
      </a>
      <Header />
      <main id="main" ref={main} className="overflow-x-clip">
        <div data-scene="opening" className="relative isolate bg-forest">
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 -z-20 h-[1300px] overflow-hidden sm:h-[1250px] md:h-[1120px]"
          >
            <img
              data-motion="opening-landscape"
              src={artwork.valley}
              alt=""
              width={1672}
              height={941}
              fetchPriority="high"
              className="h-[calc(100%_+_80px)] w-full max-w-none object-cover object-[45%_0] md:object-[50%_0]"
            />
            <div className="sky-veil absolute inset-0" />
          </div>
          <Hero />
          <Terminal />
        </div>
        <Instruments onExplore={explore} />
        <Research selected={step} onSelect={setStep} sectionRef={research} />
        <AgentWorkflow />
        <EarlyAccess />
      </main>
      <Footer />
    </>
  );
}

import { useRef, useState } from 'react';
import { useLanguage } from './LanguageProvider';
import { atmosphere } from '../lib/atmosphere';
import { useSceneMotion } from '../hooks/useSceneMotion';
import { useSmoothScroll } from '../hooks/useSmoothScroll';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { Preloader } from '../components/layout/Preloader';
import { Hero } from '../components/sections/Hero';
import { Reel } from '../components/sections/Reel';
import { Statement } from '../components/sections/Statement';
import { Terminal } from '../components/sections/Terminal';
import { Manifesto } from '../components/sections/Manifesto';
import { Marquee } from '../components/sections/Marquee';
import { Instruments } from '../components/sections/Instruments';
import { Glance } from '../components/sections/Glance';
import { Research } from '../components/sections/Research';
import { AgentWorkflow } from '../components/sections/AgentWorkflow';
import { EarlyAccess } from '../components/sections/EarlyAccess';
import { GuideButterfly } from '../components/atmosphere/GuideButterfly';
import { PollenField } from '../components/atmosphere/PollenField';
import { Cursor } from '../components/atmosphere/Cursor';

export function App() {
  const { t, language } = useLanguage();
  const main = useRef<HTMLElement>(null);
  const research = useRef<HTMLElement>(null);
  const [step, setStep] = useState(0);
  useSmoothScroll();
  useSceneMotion(main, language);

  const explore = (next: number) => {
    setStep(next);
    requestAnimationFrame(() => {
      const target = research.current;
      if (!target) return;
      if (atmosphere.scrollTo) atmosphere.scrollTo(target);
      else
        target.scrollIntoView({
          behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
            ? 'instant'
            : 'smooth',
        });
      target
        .querySelector<HTMLButtonElement>(`[data-step="${next}"]`)
        ?.focus({ preventScroll: true });
    });
  };

  return (
    <>
      <a
        href="#main"
        className="fixed top-[-100px] left-5 z-[95] rounded-full bg-ink px-5 py-3 text-cream focus:top-3"
      >
        {t('skip')}
      </a>
      <Preloader />
      <Header />
      <PollenField />
      <Cursor />
      <main id="main" ref={main} className="relative z-10 overflow-x-clip bg-paper">
        <GuideButterfly />
        <Hero />
        <Reel />
        <Statement />
        <Terminal />
        <Manifesto />
        <Marquee />
        <Instruments onExplore={explore} />
        <Glance />
        <Research selected={step} onSelect={setStep} sectionRef={research} />
        <AgentWorkflow />
        <EarlyAccess />
      </main>
      <Footer />
    </>
  );
}

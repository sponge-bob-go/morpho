import { useRef, useState } from 'react';
import { useLanguage } from './LanguageProvider';
import { useSceneMotion } from '../hooks/useSceneMotion';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { Hero } from '../components/sections/Hero';
import { Terminal } from '../components/sections/Terminal';
import { Manifesto } from '../components/sections/Manifesto';
import { Instruments } from '../components/sections/Instruments';
import { Research } from '../components/sections/Research';
import { AgentWorkflow } from '../components/sections/AgentWorkflow';
import { EarlyAccess } from '../components/sections/EarlyAccess';
import { GuideButterfly } from '../components/atmosphere/GuideButterfly';
import { PollenField } from '../components/atmosphere/PollenField';
import { ValleyParallax } from '../components/atmosphere/ValleyParallax';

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
        className="fixed top-[-100px] left-5 z-[60] rounded-full bg-ink px-5 py-3 text-cream focus:top-3"
      >
        {t('skip')}
      </a>
      <Header />
      <PollenField />
      <main id="main" ref={main} className="relative overflow-x-clip">
        <GuideButterfly />
        <div data-scene="opening" className="relative isolate bg-forest">
          <ValleyParallax />
          <Hero />
          <Terminal />
        </div>
        <Manifesto />
        <Instruments onExplore={explore} />
        <Research selected={step} onSelect={setStep} sectionRef={research} />
        <AgentWorkflow />
        <EarlyAccess />
      </main>
      <Footer />
    </>
  );
}

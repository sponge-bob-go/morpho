import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ChartNoAxesCombined, Check, List, Sparkles } from 'lucide-react';
import { useLanguage } from '../../app/LanguageProvider';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { cn } from '../../lib/cn';

const calls = ['morpho.analyze_token', 'morpho.wallet_activity', 'news.context'];

/** Plays the agent's work as a short sequence: tool calls resolve, then the answer is written. */
function useAgentPlayback(key: string, answer: string, reduced: boolean) {
  const [step, setStep] = useState(calls.length);
  const [typed, setTyped] = useState(answer.length);
  const initial = useRef(true);
  useEffect(() => {
    // The first render keeps the complete answer so the static page is readable.
    if (initial.current || reduced) {
      initial.current = false;
      setStep(calls.length);
      setTyped(answer.length);
      return;
    }
    setStep(0);
    setTyped(0);
    const timers: number[] = [];
    calls.forEach((_, index) =>
      timers.push(window.setTimeout(() => setStep(index + 1), 260 + index * 320)),
    );
    let position = 0;
    const start = window.setTimeout(
      () => {
        const interval = window.setInterval(() => {
          position = Math.min(answer.length, position + 3);
          setTyped(position);
          if (position >= answer.length) window.clearInterval(interval);
        }, 16);
        timers.push(interval);
      },
      260 + calls.length * 320,
    );
    timers.push(start);
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [key, reduced, answer]);
  return { step, typed };
}

export function AgentPanel({
  token,
  question,
  answer,
}: {
  token: string;
  question: string;
  answer: string;
}) {
  const { t } = useLanguage();
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)');
  const playback = useAgentPlayback(token, answer, reduced);
  const done = playback.typed >= answer.length;
  const sources = [
    { icon: ArrowUpRight, text: t('engineSource') },
    { icon: List, text: t('newsSource') },
    { icon: ChartNoAxesCombined, text: t('chartSource') },
  ];
  return (
    <aside className="flex flex-col border-t border-terminal-line bg-gradient-to-b from-terminal-3 to-terminal-2 p-4 sm:border-t-0 sm:border-l sm:p-5 lg:p-6">
      <div className="flex items-center justify-between text-[14px] font-medium">
        <span className="flex items-center gap-2">
          <Sparkles aria-hidden="true" size={16} className="text-pollen" />
          Agent analysis
        </span>
        <span
          className={cn(
            'rounded-full px-2.5 py-0.5 text-[10.5px] font-normal',
            done ? 'bg-[#7fd08a1f] text-[#a9e3b0]' : 'bg-pollen/15 text-pollen-soft',
          )}
        >
          {done ? t('agentDone') : '…'}
        </span>
      </div>
      <div
        className="mt-4 rounded-2xl rounded-tr-md border border-terminal-line bg-white/[0.045] px-3.5 py-3 text-[13.5px] leading-[1.6]"
        data-testid="agent-question"
      >
        {question}
      </div>
      <div className="mt-4 text-[10.5px] text-terminal-muted">{t('toolCalls')}</div>
      <ul className="mt-2 space-y-1.5">
        {calls.map((call, index) => {
          const finished = playback.step > index;
          return (
            <li
              key={call}
              className={cn(
                'flex items-center gap-2 font-mono text-[10.5px] transition-opacity duration-300',
                finished ? 'text-[#bfe0b8]' : 'text-terminal-muted/60',
              )}
            >
              <span
                className={cn(
                  'size-1.5 rounded-full',
                  finished ? 'bg-[#7fd08a] shadow-[0_0_6px_#7fd08a]' : 'bg-white/20',
                )}
              />
              {call}
              {finished && <Check aria-hidden="true" size={12} className="ml-auto" />}
            </li>
          );
        })}
      </ul>
      <p className="sr-only" aria-live="polite" data-testid="agent-answer">
        {answer}
      </p>
      <p
        aria-hidden="true"
        className="mt-4 text-[13px] leading-[1.7] text-terminal-ink/85 sm:min-h-[150px] lg:min-h-[132px]"
      >
        {answer.slice(0, playback.typed)}
        {!done && (
          <span className="ml-0.5 inline-block h-[1em] w-[2px] translate-y-[2px] animate-[caret_1s_steps(1)_infinite] bg-pollen" />
        )}
      </p>
      <div className="mt-4 flex justify-between border-t border-terminal-line pt-3 text-[10.5px] text-terminal-muted">
        <span>{t('evidence')}</span>
        <span className="font-mono">3</span>
      </div>
      {sources.map(({ icon: Icon, text }) => (
        <div key={text} className="flex items-center gap-2 pt-2 text-[11.5px] text-terminal-ink/75">
          <Icon aria-hidden="true" size={13} className="shrink-0 text-pollen/80" />
          <span>{text}</span>
        </div>
      ))}
      <div className="mt-auto pt-5">
        <div className="flex items-center justify-between text-[10.5px] text-terminal-muted">
          <span>{t('coverage')}</span>
          <span>{t('coveragePartial')}</span>
        </div>
        <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/[0.07]">
          <div className="h-full w-[58%] rounded-full bg-gradient-to-r from-morpho to-pollen" />
        </div>
      </div>
    </aside>
  );
}

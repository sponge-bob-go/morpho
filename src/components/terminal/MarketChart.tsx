import { useId, useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import { useLanguage } from '../../app/LanguageProvider';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { gsap, useGSAP } from '../../lib/animation';

type Probe = { x: number; y: number; left: number; top: number; label: string };

export function MarketChart({ token, points }: { token: string; points: string }) {
  const { language } = useLanguage();
  const id = useId().replace(/:/g, '');
  const root = useRef<HTMLDivElement>(null);
  const line = useRef<SVGPathElement>(null);
  const area = useRef<SVGPathElement>(null);
  const previous = useRef(points);
  const [probe, setProbe] = useState<Probe | null>(null);
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)');

  useGSAP(
    () => {
      const from = previous.current;
      previous.current = points;
      if (reduced || from === points) {
        gsap.set(line.current, { attr: { d: points } });
        gsap.set(area.current, { attr: { d: `${points}V140H0Z` } });
        return;
      }
      gsap.fromTo(
        line.current,
        { attr: { d: from } },
        { attr: { d: points }, duration: 0.7, ease: 'expo.out' },
      );
      gsap.fromTo(
        area.current,
        { attr: { d: `${from}V140H0Z` } },
        { attr: { d: `${points}V140H0Z` }, duration: 0.7, ease: 'expo.out' },
      );
    },
    { scope: root, dependencies: [points, reduced], revertOnUpdate: true },
  );

  const inspect = (event: PointerEvent<SVGSVGElement>) => {
    const path = line.current;
    if (!path) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
    let low = 0,
      high = path.getTotalLength();
    for (let index = 0; index < 15; index++) {
      const mid = (low + high) / 2;
      if (path.getPointAtLength(mid).x < ratio * 640) low = mid;
      else high = mid;
    }
    const point = path.getPointAtLength((low + high) / 2);
    const x = (point.x / 640) * rect.width,
      y = (point.y / 140) * rect.height;
    setProbe({
      x,
      y,
      left: Math.max(0, Math.min(rect.width - 118, x - 48)),
      top: Math.max(-6, y - 40),
      label: `${String(8 + Math.round(ratio * 12)).padStart(2, '0')}:00 · $${Math.max(0, ((130 - point.y) / 110) * 1.2).toFixed(2)}M`,
    });
  };

  return (
    <div ref={root}>
      <div className="mt-6 flex justify-between text-[11.5px] text-terminal-muted">
        <span>
          {language === 'ru' ? 'Динамика объёма' : 'Volume dynamics'} · {token}
        </span>
        <span className="font-mono">24h</span>
      </div>
      <div data-pollen-attractor className="relative mt-4 flex h-[130px] gap-3">
        <div className="flex w-9 shrink-0 flex-col justify-between font-mono text-[9.5px] leading-snug text-terminal-muted">
          <span>1.2M</span>
          <span>600K</span>
          <span>0</span>
        </div>
        <svg
          viewBox="0 0 640 140"
          preserveAspectRatio="none"
          role="img"
          aria-label={
            language === 'ru'
              ? `Демонстрационная динамика объёма ${token}`
              : `Illustrative volume dynamics for ${token}`
          }
          className="h-full min-w-0 flex-1 overflow-visible"
          onPointerMove={inspect}
          onPointerLeave={() => setProbe(null)}
        >
          <defs>
            <linearGradient id={`${id}-area`} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#f4c362" stopOpacity="0.28" />
              <stop offset="1" stopColor="#f4c362" stopOpacity="0" />
            </linearGradient>
            <linearGradient id={`${id}-line`} x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" stopColor="#8cc0ff" />
              <stop offset="0.6" stopColor="#f4c362" />
              <stop offset="1" stopColor="#ffe6ad" />
            </linearGradient>
          </defs>
          <path
            d="M0 20H640M0 75H640M0 130H640"
            fill="none"
            stroke="#ffffff14"
            strokeDasharray="2 6"
            vectorEffect="non-scaling-stroke"
          />
          <path ref={area} d={`${points}V140H0Z`} fill={`url(#${id}-area)`} />
          <path
            ref={line}
            data-testid="chart-line"
            d={points}
            fill="none"
            stroke={`url(#${id}-line)`}
            strokeWidth={2}
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
            className="drop-shadow-[0_0_6px_#f4c36299]"
          />
          {!reduced &&
            [0, 1.3, 2.6].map((delay) => (
              <path
                key={delay}
                d="M0 0h.01"
                stroke="#fff3d1"
                strokeWidth={5}
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
                className="drop-shadow-[0_0_6px_#f4c362]"
              >
                <animateMotion
                  dur="3.9s"
                  begin={`${delay}s`}
                  repeatCount="indefinite"
                  path={points}
                />
              </path>
            ))}
        </svg>
        {probe && (
          <div
            aria-hidden="true"
            data-testid="chart-probe"
            className="pointer-events-none absolute inset-y-0 right-0 left-12"
          >
            <span className="absolute inset-y-0 w-px bg-pollen/40" style={{ left: probe.x }} />
            <span
              className="absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-terminal bg-pollen shadow-[0_0_12px_#f4c362]"
              style={{ left: probe.x, top: probe.y }}
            />
            <span
              className="glass-dark absolute rounded-lg px-2.5 py-1.5 font-mono text-[10.5px] whitespace-nowrap text-terminal-ink"
              style={{ left: probe.left, top: probe.top }}
            >
              {probe.label}
            </span>
          </div>
        )}
      </div>
      <div className="mt-2.5 flex justify-between pl-12 font-mono text-[9.5px] leading-snug text-terminal-muted">
        {['08:00', '12:00', '16:00', '20:00'].map((time) => (
          <span key={time}>{time}</span>
        ))}
      </div>
    </div>
  );
}

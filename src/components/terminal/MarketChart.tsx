import { useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import { useLanguage } from '../../app/LanguageProvider';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { gsap, useGSAP } from '../../lib/animation';

type Probe = { x: number; y: number; left: number; top: number; label: string };

export function MarketChart({ token, points }: { token: string; points: string }) {
  const { language } = useLanguage();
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
        { attr: { d: points }, duration: 0.5, ease: 'power3.out' },
      );
      gsap.fromTo(
        area.current,
        { attr: { d: `${from}V140H0Z` } },
        { attr: { d: `${points}V140H0Z` }, duration: 0.5, ease: 'power3.out' },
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
      left: Math.max(0, Math.min(rect.width - 112, x - 45)),
      top: Math.max(0, y - 35),
      label: `${String(8 + Math.round(ratio * 12)).padStart(2, '0')}:00 / $${Math.max(0, ((130 - point.y) / 110) * 1.2).toFixed(2)}M`,
    });
  };

  return (
    <div ref={root}>
      <div className="mt-6 flex justify-between text-[11px] text-terminal-muted">
        <span>
          {language === 'ru' ? 'Динамика объёма' : 'Volume dynamics'} · {token}
        </span>
        <span>24h</span>
      </div>
      <div className="relative mt-[18px] flex h-[125px] gap-3 sm:h-[120px]">
        <div className="flex w-8 shrink-0 flex-col justify-between font-mono text-[9px] leading-snug text-terminal-muted">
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
          <path
            d="M0 20H640M0 75H640M0 130H640"
            fill="none"
            stroke="#3b4b3e"
            strokeDasharray="3 5"
          />
          <path ref={area} d={`${points}V140H0Z`} fill="#b6d8a909" />
          <path
            ref={line}
            data-testid="chart-line"
            d={points}
            fill="none"
            stroke="#b6d8a9"
            strokeWidth={2}
            strokeLinejoin="round"
          />
        </svg>
        {probe && (
          <div
            aria-hidden="true"
            data-testid="chart-probe"
            className="pointer-events-none absolute inset-y-0 right-0 left-11"
          >
            <span className="absolute inset-y-0 w-px bg-[#a8c79a77]" style={{ left: probe.x }} />
            <span
              className="absolute size-2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#203326] bg-[#c3dfb3]"
              style={{ left: probe.x, top: probe.y }}
            />
            <span
              className="absolute rounded bg-[#cee3be] px-2.5 py-[7px] font-mono text-[10px] leading-normal whitespace-nowrap text-[#203226]"
              style={{ left: probe.left, top: probe.top }}
            >
              {probe.label}
            </span>
          </div>
        )}
      </div>
      <div className="mt-2.5 flex justify-between pl-11 font-mono text-[9px] leading-snug text-terminal-muted">
        {['08:00', '12:00', '16:00', '20:00'].map((time) => (
          <span key={time}>{time}</span>
        ))}
      </div>
    </div>
  );
}

import { useMemo, useRef, useState } from 'react';
import type { Item } from '../data';
import { growVine, leafPath } from '../botany';
import { gsap, useGSAP } from '../../lib/animation';
import { cn } from '../../lib/cn';
import { VerdictIcon } from './ui';

const leafFill = {
  supports: 'var(--plant-leaf)',
  contradicts: 'var(--plant-dry)',
  open: 'var(--ws-new)',
} as const;

/**
 * A thesis grows as a vine over time. Evidence for it unfurls above the stem, evidence
 * against hangs below as dry leaves, open questions are buds. The growing tip curls up
 * or down with the balance of evidence.
 */
export function ThesisVine({ item }: { item: Item & { timeline: NonNullable<Item['timeline']> } }) {
  const root = useRef<HTMLDivElement>(null);
  const vine = useMemo(() => growVine(item.id, item.timeline), [item.id, item.timeline]);
  const [active, setActive] = useState<number>(item.timeline.length - 1);
  const entry = item.timeline[active];

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add('(prefers-reduced-motion: no-preference)', () => {
        const timeline = gsap.timeline({ defaults: { ease: 'power2.out' } });
        timeline.fromTo(
          '[data-vine-stem]',
          { strokeDasharray: 1, strokeDashoffset: 1 },
          { strokeDashoffset: 0, duration: 1.6, ease: 'power1.inOut' },
        );
        root.current
          ?.querySelectorAll<SVGGElement>('[data-vine-leaf]')
          .forEach((leaf, index, all) => {
            timeline.fromTo(
              leaf,
              { scale: 0, svgOrigin: '0 0' },
              { scale: 1, svgOrigin: '0 0', duration: 0.6, ease: 'back.out(1.8)' },
              0.15 + (index / Math.max(1, all.length - 1)) * 1.35,
            );
          });
        timeline.fromTo(
          '[data-vine-tendril]',
          { strokeDasharray: 1, strokeDashoffset: 1 },
          { strokeDashoffset: 0, duration: 0.8 },
          1.5,
        );
      });
      return () => media.revert();
    },
    { scope: root, dependencies: [item.id], revertOnUpdate: true },
  );

  const verdictText =
    vine.balance > 0.4
      ? 'склоняются в пользу гипотезы'
      : vine.balance < -0.4
        ? 'склоняются против гипотезы'
        : 'пока уравновешены';

  return (
    <section ref={root} className="mt-9" aria-label="Рост гипотезы">
      <h3 className="flex items-baseline gap-3 text-[14px] font-semibold">
        Рост гипотезы
        <span className="text-[12.5px] font-normal text-ws-ink-3">аргументы {verdictText}</span>
      </h3>
      <div className="relative mt-3 -mx-2">
        <svg
          viewBox={`0 0 ${vine.width} ${vine.height}`}
          className="block h-auto w-full overflow-visible"
          role="img"
          aria-label={`Лоза гипотезы: ${item.timeline.length} событий, аргументы ${verdictText}`}
        >
          <path
            data-vine-stem
            d={vine.stem}
            pathLength={1}
            fill="none"
            stroke="var(--plant-stem)"
            strokeWidth={2}
            strokeLinecap="round"
          />
          <path
            data-vine-tendril
            d={vine.tendril}
            pathLength={1}
            fill="none"
            stroke="var(--plant-stem)"
            strokeWidth={1.4}
            strokeLinecap="round"
          />
          {vine.leaves.map((leaf) => {
            const selected = active === leaf.index;
            return (
              <g
                key={leaf.index}
                transform={`translate(${leaf.x} ${leaf.y})`}
                className="cursor-pointer"
                onPointerEnter={() => setActive(leaf.index)}
                onClick={() => setActive(leaf.index)}
              >
                <g data-vine-leaf>
                  {leaf.verdict === 'open' ? (
                    <path
                      d="M0 0C-6 -5 -6 -15 0 -22C6 -15 6 -5 0 0Z"
                      fill={leafFill.open}
                      fillOpacity={selected ? 1 : 0.85}
                      stroke={selected ? 'var(--ws-ink)' : 'none'}
                      strokeWidth={0.8}
                    />
                  ) : (
                    <g transform={`rotate(${leaf.angle})`}>
                      <path
                        d={leafPath(leaf.length, leaf.width)}
                        fill={leafFill[leaf.verdict]}
                        fillOpacity={selected ? 1 : 0.82}
                        stroke={selected ? 'var(--ws-ink)' : 'none'}
                        strokeWidth={0.8}
                      />
                      <path
                        d={`M1 0L${leaf.length * 0.86} 0`}
                        stroke="var(--ws-sheet)"
                        strokeOpacity={0.5}
                        strokeWidth={0.7}
                      />
                    </g>
                  )}
                </g>
                <circle r={selected ? 3.2 : 2.2} fill="var(--plant-stem)" />
              </g>
            );
          })}
          {vine.ticks.map((tick, index) => (
            <text
              key={tick.label + index}
              x={tick.x}
              y={vine.height - 4}
              textAnchor="middle"
              className={cn('fill-ws-ink-3 text-[10.5px]', active === index && 'fill-ws-ink')}
            >
              {tick.label}
            </text>
          ))}
          <text x={14} y={16} className="fill-ws-ink-3 text-[11px]">
            за
          </text>
          <text x={14} y={vine.height - 30} className="fill-ws-ink-3 text-[11px]">
            против
          </text>
        </svg>
      </div>
      <div
        className="mt-2 flex items-start gap-3 rounded-xl bg-ws-sunken px-3.5 py-3 text-[13.5px]"
        aria-live="polite"
      >
        <VerdictIcon verdict={entry.verdict} />
        <div className="min-w-0 flex-1">
          <p>{entry.text}</p>
          <p className="mt-0.5 text-[12px] text-ws-ink-3">
            {entry.day}, {entry.source}
          </p>
        </div>
      </div>
      <ol className="sr-only">
        {item.timeline.map((event) => (
          <li key={event.day + event.text}>
            {event.day}: {event.text}
          </li>
        ))}
      </ol>
    </section>
  );
}

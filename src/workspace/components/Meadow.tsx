import { useMemo, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import type { Item, Vitals } from '../data';
import { statusMeta } from '../data';
import { growPlant, leafPath } from '../botany';
import type { Plant } from '../botany';
import { artwork } from '../../lib/assets';
import { gsap, useGSAP } from '../../lib/animation';
import { cn } from '../../lib/cn';

type Grown = Item & { vitals: Vitals };

function Flower({ plant, hue }: { plant: Plant; hue: string }) {
  const { tip, petals, stage } = plant;
  if (stage === 'new')
    return (
      <g data-bloom transform={`translate(${tip.x} ${tip.y}) rotate(${tip.angle + 90})`}>
        <path d="M0 0C-7 -5 -7 -17 0 -25C7 -17 7 -5 0 0Z" fill={hue} />
        <path
          d="M0 0C-4 -2 -6 -6 -5 -9M0 0C4 -2 6 -6 5 -9"
          fill="none"
          stroke="var(--plant-stem)"
          strokeWidth={1.2}
        />
      </g>
    );
  return (
    <g data-bloom transform={`translate(${tip.x} ${tip.y})`}>
      {petals.map((petal, index) => (
        <path
          key={index}
          d={leafPath(petal.length, petal.width)}
          transform={`rotate(${petal.angle})`}
          fill={hue}
          fillOpacity={0.92}
          stroke="var(--ws-sheet)"
          strokeOpacity={0.6}
          strokeWidth={0.6}
        />
      ))}
      <circle r={4.2} fill="var(--plant-pollen)" />
    </g>
  );
}

export function PlantSvg({
  item,
  plant,
  perched,
}: {
  item: Grown;
  plant: Plant;
  perched: boolean;
}) {
  const leafColor = `color-mix(in oklab, var(--plant-leaf) ${Math.round((1 - plant.dryness) * 100)}%, var(--plant-dry))`;
  return (
    <svg
      viewBox={`0 0 ${plant.width} ${plant.height}`}
      className="block h-auto w-full overflow-visible"
      aria-hidden="true"
    >
      {/* Soil and the ground line are part of every plant so neighbours join up. */}
      <rect
        x={-1}
        y={plant.ground}
        width={plant.width + 2}
        height={plant.height - plant.ground}
        fill="url(#meadow-soil)"
      />
      <line
        x1={-1}
        x2={plant.width + 1}
        y1={plant.ground}
        y2={plant.ground}
        stroke="var(--ws-line-strong)"
      />
      <g data-roots>
        {plant.roots.map((root, index) => (
          <path
            key={index}
            d={root.d}
            pathLength={1}
            fill="none"
            stroke="var(--plant-root)"
            strokeWidth={root.width}
            strokeLinecap="round"
          />
        ))}
      </g>
      <g
        className="plant-sway"
        style={
          {
            '--sway': `${plant.sway.amplitude}deg`,
            animationDuration: `${plant.sway.duration}s`,
            animationDelay: `${plant.sway.delay}s`,
            transformOrigin: `${plant.width / 2}px ${plant.ground}px`,
          } as CSSProperties
        }
      >
        <path
          data-stem
          d={plant.stem}
          pathLength={1}
          fill="none"
          stroke="var(--plant-stem)"
          strokeWidth={plant.stemWidth}
          strokeLinecap="round"
        />
        {plant.leaves.map((leaf, index) => (
          <g key={index} transform={`translate(${leaf.x} ${leaf.y}) rotate(${leaf.angle})`}>
            <g data-leaf data-delay={leaf.delay}>
              <path d={leafPath(leaf.length, leaf.width)} fill={leafColor} />
              <path
                d={`M1 0L${leaf.length * 0.86} 0`}
                stroke="var(--ws-sheet)"
                strokeOpacity={0.45}
                strokeWidth={0.7}
              />
            </g>
          </g>
        ))}
        <Flower plant={plant} hue={item.hue} />
        {perched && (
          <g transform={`translate(${plant.tip.x} ${plant.tip.y - 12})`} className="perched">
            <image
              href={artwork.wingLeft}
              x={-14}
              y={-12}
              width={14}
              height={24}
              className="wing-l"
            />
            <image
              href={artwork.wingRight}
              x={0}
              y={-12}
              width={14}
              height={24}
              className="wing-r"
            />
          </g>
        )}
      </g>
    </svg>
  );
}

const legend: { label: string; glyph: string }[] = [
  { label: 'Высота стебля — рост объёма', glyph: 'M8 18V4' },
  { label: 'Глубина корней — ликвидность', glyph: 'M8 6v6M8 12l-4 5M8 12l4 5' },
  {
    label: 'Листья — новые кошельки',
    glyph: 'M8 16V4M8 9c-3-1-5-3-5-5 3 0 5 2 5 5zM8 12c3-1 5-3 5-5-3 0-5 2-5 5z',
  },
  {
    label: 'Поникшие листья — концентрация у крупных держателей',
    glyph: 'M8 16V4M8 8c-2 2-5 4-5 7 2-1 5-3 5-7z',
  },
  { label: 'Цветок — стадия исследования', glyph: 'M8 18V9M8 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6z' },
  { label: 'Наклон — объём без глубины', glyph: 'M5 18c1-5 4-9 8-13' },
];

/**
 * The meadow: every signal grows as a plant from its own numbers. Healthy demand reads
 * as a sturdy, rooted plant; a pump reads as a tall stem with no roots, leaning over.
 */
export function Meadow({
  list,
  selected,
  perchedToken,
  onSelect,
  onOpen,
}: {
  list: Item[];
  selected: string | null;
  perchedToken: string | null;
  onSelect: (id: string) => void;
  onOpen: () => void;
}) {
  const root = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const grown = useMemo(
    () =>
      list
        .filter((item): item is Grown => Boolean(item.vitals))
        .map((item) => ({ item, plant: growPlant(item) })),
    [list],
  );
  const key = grown.map(({ item }) => item.id).join();

  // Growth: roots and stems draw in, then leaves unfurl from their stems and flowers open.
  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add('(prefers-reduced-motion: no-preference)', () => {
        const timeline = gsap.timeline({ defaults: { ease: 'power3.out' } });
        timeline
          .fromTo(
            '[data-roots] path',
            { strokeDasharray: 1, strokeDashoffset: 1 },
            { strokeDashoffset: 0, duration: 0.9, stagger: 0.004 },
          )
          .fromTo(
            '[data-stem]',
            { strokeDasharray: 1, strokeDashoffset: 1 },
            { strokeDashoffset: 0, duration: 1.1, stagger: 0.08 },
            0.15,
          );
        root.current?.querySelectorAll<SVGGElement>('[data-leaf]').forEach((leaf) => {
          timeline.fromTo(
            leaf,
            { scale: 0, svgOrigin: '0 0' },
            { scale: 1, svgOrigin: '0 0', duration: 0.7, ease: 'back.out(1.6)' },
            0.45 + Number(leaf.dataset.delay) * 0.8,
          );
        });
        timeline.fromTo(
          '[data-bloom]',
          { scale: 0, opacity: 0, transformOrigin: '50% 100%' },
          { scale: 1, opacity: 1, duration: 0.8, stagger: 0.08, ease: 'back.out(1.4)' },
          1.1,
        );
      });
      return () => media.revert();
    },
    { scope: root, dependencies: [key], revertOnUpdate: true },
  );

  if (grown.length === 0)
    return (
      <div className="grid h-full place-items-center px-8 text-center text-[13px] text-ws-ink-3">
        На лугу растут только сигналы. Откройте «Сигналы» или «Входящие».
      </div>
    );

  return (
    <div ref={root} className="@container flex h-full flex-col overflow-y-auto px-5 pt-6 pb-6">
      <svg width={0} height={0} className="absolute" aria-hidden="true">
        <defs>
          <linearGradient id="meadow-soil" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="var(--plant-soil)" />
            <stop offset="1" stopColor="var(--plant-soil)" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>
      <div
        role="listbox"
        aria-label="Луг сигналов"
        aria-activedescendant={selected ? `plant-${selected}` : undefined}
        tabIndex={0}
        className="grid outline-none"
        style={{ gridTemplateColumns: `repeat(${grown.length}, minmax(0, 1fr))` }}
      >
        {grown.map(({ item, plant }) => {
          const active = selected === item.id;
          const dim = hovered !== null && hovered !== item.id;
          const delta = item.metrics[0]?.delta;
          return (
            <div
              key={item.id}
              id={`plant-${item.id}`}
              role="option"
              aria-selected={active}
              aria-label={`${item.token}: ${item.title}`}
              data-row={item.id}
              onClick={() => onSelect(item.id)}
              onDoubleClick={onOpen}
              onPointerEnter={() => setHovered(item.id)}
              onPointerLeave={() => setHovered(null)}
              className={cn(
                'group relative cursor-pointer transition-opacity duration-300',
                dim && 'opacity-45',
              )}
            >
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0.5 -top-2 -bottom-2 rounded-2xl bg-ws-selected opacity-70"
                />
              )}
              <div className="relative">
                <PlantSvg item={item} plant={plant} perched={perchedToken === item.token} />
              </div>
              <div className="relative mt-2 text-center">
                <div className={cn('text-[13px] font-semibold', active && 'text-ws-accent')}>
                  {item.token}
                </div>
                <div
                  className={cn(
                    'ws-num text-[12px]',
                    delta?.startsWith('−') ? 'text-ws-down' : 'text-ws-up',
                  )}
                >
                  {delta}
                </div>
                <div className="mt-0.5 truncate text-[11.5px] text-ws-ink-3">
                  {statusMeta[item.status].label}
                </div>
              </div>
              {hovered === item.id && (
                <div className="ws-pop ws-palette pointer-events-none absolute top-2 left-1/2 z-10 w-[188px] -translate-x-1/2 rounded-xl p-3 text-[12px]">
                  <div className="mb-1.5 font-semibold">{item.token}</div>
                  {item.metrics.map((metric) => (
                    <div key={metric.label} className="flex justify-between gap-3 py-0.5">
                      <span className="text-ws-ink-3">{metric.label}</span>
                      <span className="ws-num">{metric.value}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <section aria-label="Как читать луг" className="mt-10 border-t border-ws-line pt-4">
        <h3 className="text-[12.5px] font-semibold text-ws-ink-2">Как читать луг</h3>
        <ul className="mt-2.5 grid gap-x-6 gap-y-2 @md:grid-cols-2">
          {legend.map((entry) => (
            <li key={entry.label} className="flex items-center gap-2.5 text-[12.5px] text-ws-ink-2">
              <svg
                width={16}
                height={20}
                viewBox="0 0 16 20"
                aria-hidden="true"
                className="shrink-0"
              >
                <path
                  d={entry.glyph}
                  fill="none"
                  stroke="var(--plant-stem)"
                  strokeWidth={1.4}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              {entry.label}
            </li>
          ))}
        </ul>
        {perchedToken && (
          <p className="mt-3 flex items-center gap-2 text-[12.5px] text-ws-ink-3">
            <span className="inline-flex" aria-hidden="true">
              <img src={artwork.wingLeft} alt="" className="h-3.5" />
              <img src={artwork.wingRight} alt="" className="h-3.5" />
            </span>
            Бабочка сидит на растении, которое сейчас изучает агент: {perchedToken}.
          </p>
        )}
        <p className="mt-2 text-[12px] text-ws-ink-3">
          Растения выращены из демонстрационных данных.
        </p>
      </section>
    </div>
  );
}

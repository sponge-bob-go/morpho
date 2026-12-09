import { useEffect, useMemo, useRef, useState } from 'react';
import type { PointerEvent, WheelEvent } from 'react';
import { Minus, Plus, Sparkles, X } from 'lucide-react';
import type { Item, Status, Vitals } from '../workspace/data';
import { items, statusMeta } from '../workspace/data';
import { growPlant, seeded } from '../workspace/botany';
import { PlantSvg } from '../workspace/components/Meadow';
import { ButterflyMark } from '../workspace/components/ui';
import { cn } from '../lib/cn';

/*
 * Prototype: the field as the home of the app. Every signal grows on one horizon;
 * you pan and zoom like a canvas, open a plant in place, ask the agent and watch it
 * fly to the plants it checks, and drag time to see the field change by day.
 * All tokens and numbers are illustrative.
 */

type Seed = Item & { vitals: Vitals };

const extraTokens = [
  'RESIN',
  'PETAL',
  'BRACKEN',
  'SORREL',
  'ALDER',
  'YARROW',
  'TANSY',
  'BIRCH',
  'NETTLE',
];
const hues = [
  '#e8a87c',
  '#f0b6c8',
  '#9fc78a',
  '#d9b45a',
  '#8fb7e0',
  '#c8a6e8',
  '#e6c36a',
  '#a8d0c0',
  '#b8c98a',
];
const statuses: Status[] = ['new', 'investigating', 'validating', 'monitoring'];

function buildField(): Seed[] {
  const base = items.filter((item): item is Seed => Boolean(item.vitals));
  const extra = extraTokens.map((token, index): Seed => {
    const random = seeded(token);
    const volume = random();
    return {
      id: `SIG-${120 - index}`,
      view: 'signals',
      token,
      hue: hues[index],
      title: 'Условный сигнал для прототипа поля',
      status: statuses[index % 4],
      priority: 1,
      labels: [],
      owner: 'agent',
      updated: 'демо',
      metrics: [
        {
          label: 'Объём / 24ч',
          value: `$${(80 + volume * 900).toFixed(0)}K`,
          delta: `+${(volume * 60).toFixed(1)}%`,
          tone: 'up',
        },
        { label: 'Ликвидность', value: `$${(20 + random() * 200).toFixed(0)}K` },
      ],
      chart: [],
      evidence: [],
      activity: [],
      vitals: {
        volume,
        roots: random(),
        wallets: random(),
        concentration: random() * 0.8,
        volatility: random(),
      },
    };
  });
  return [...base, ...extra];
}

/** Plants grow and wither across seven illustrative days. */
function atDay(seed: Seed, day: number): Seed {
  const random = seeded(seed.id + 'time');
  const trend = random() * 2 - 0.6;
  const factor = Math.max(0.15, 1 + trend * ((day - 6) / 6));
  const v = seed.vitals;
  return {
    ...seed,
    vitals: {
      ...v,
      volume: Math.min(1, v.volume * factor),
      wallets: Math.min(1, v.wallets * factor),
    },
  };
}

const plantWidth = 150;
const days = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

export function FieldApp() {
  const field = useMemo(buildField, []);
  const [view, setView] = useState({ x: 60, y: 40, scale: 0.9 });
  const [open, setOpen] = useState<string | null>(null);
  const [day, setDay] = useState(6);
  const [flight, setFlight] = useState<{ path: string[]; step: number; answer: boolean } | null>(
    null,
  );
  const drag = useRef<{ x: number; y: number; vx: number; vy: number } | null>(null);

  useEffect(() => {
    document.body.dataset.theme ||= 'beige';
  }, []);

  // Layout: three rows for depth; further rows are smaller and higher.
  const placed = useMemo(
    () =>
      field.map((seed, index) => {
        const row = index % 3;
        const column = Math.floor(index / 3);
        const scale = [1, 0.82, 0.68][row];
        return {
          seed,
          x: 120 + column * 330 + row * 110,
          y: 420 - row * 90,
          scale,
          plant: growPlant(atDay(seed, day)),
        };
      }),
    [field, day],
  );
  const position = (id: string) => {
    const found = placed.find((entry) => entry.seed.id === id);
    if (!found) return { x: 0, y: 0 };
    return {
      x: found.x + found.plant.tip.x * found.scale,
      y: found.y + found.plant.tip.y * found.scale,
    };
  };

  const ask = () => {
    const path = ['SIG-142', 'SIG-141', 'SIG-139'];
    setOpen(null);
    setFlight({ path, step: 0, answer: false });
    path.forEach((_, index) =>
      window.setTimeout(
        () => setFlight((value) => value && { ...value, step: index }),
        200 + index * 1300,
      ),
    );
    window.setTimeout(
      () => setFlight((value) => value && { ...value, answer: true }),
      200 + path.length * 1300,
    );
  };

  const onWheel = (event: WheelEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const px = event.clientX - rect.left;
    const py = event.clientY - rect.top;
    setView((value) => {
      const scale = Math.min(2.4, Math.max(0.45, value.scale * (event.deltaY > 0 ? 0.9 : 1.1)));
      return {
        scale,
        x: px - ((px - value.x) * scale) / value.scale,
        y: py - ((py - value.y) * scale) / value.scale,
      };
    });
  };
  const onDown = (event: PointerEvent<HTMLDivElement>) => {
    if ((event.target as Element).closest('[data-plant], [data-ui]')) return;
    drag.current = { x: event.clientX, y: event.clientY, vx: view.x, vy: view.y };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const onMove = (event: PointerEvent<HTMLDivElement>) => {
    const start = drag.current;
    if (!start) return;
    setView((value) => ({
      ...value,
      x: start.vx + event.clientX - start.x,
      y: start.vy + event.clientY - start.y,
    }));
  };

  const butterfly = flight ? position(flight.path[flight.step]) : { x: 1500, y: 60 };
  const openPlant = placed.find((entry) => entry.seed.id === open);
  const answerAt = flight?.answer ? position(flight.path[flight.path.length - 1]) : null;

  return (
    <div className="relative h-dvh overflow-hidden bg-ws-chrome select-none">
      <div
        className="absolute inset-0 cursor-grab active:cursor-grabbing"
        onWheel={onWheel}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={() => (drag.current = null)}
      >
        {/* Sky and ground */}
        <div className="absolute inset-0 bg-[linear-gradient(180deg,var(--ws-chrome)_0%,var(--ws-sheet)_55%,var(--ws-sunken)_100%)]" />
        <div
          className="absolute top-0 left-0 origin-top-left"
          style={{
            transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})`,
            width: 3600,
            height: 900,
          }}
        >
          <div className="absolute inset-x-0 top-[700px] h-px bg-ws-line-strong" />
          {placed.map(({ seed, x, y, scale, plant }) => (
            <button
              key={seed.id}
              type="button"
              data-plant
              onClick={() => setOpen(seed.id === open ? null : seed.id)}
              className={cn(
                'absolute rounded-2xl transition-[filter,opacity] duration-300',
                flight && !flight.path.includes(seed.id) && 'opacity-40',
                open === seed.id && 'bg-ws-selected',
              )}
              style={{ left: x, top: y, width: plantWidth * scale }}
              aria-label={`${seed.token}: ${seed.title}`}
            >
              <PlantSvg item={seed} plant={plant} perched={false} />
              <span
                className="block text-center text-[13px] font-semibold"
                style={{ fontSize: 13 / scale }}
              >
                {seed.token}
              </span>
            </button>
          ))}

          {/* Lines from the answer to the plants it rests on */}
          {answerAt && flight && (
            <svg
              className="pointer-events-none absolute inset-0 overflow-visible"
              width={3600}
              height={900}
            >
              {flight.path.map((id) => {
                const point = position(id);
                return (
                  <path
                    key={id}
                    d={`M${answerAt.x + 40} ${answerAt.y - 150} Q${(point.x + answerAt.x) / 2} ${point.y - 220} ${point.x} ${point.y}`}
                    fill="none"
                    stroke="var(--ws-accent)"
                    strokeWidth={1.6}
                    strokeDasharray="4 6"
                    className="ws-enter"
                  />
                );
              })}
            </svg>
          )}

          {/* The agent: the butterfly flies to the plants it checks */}
          <div
            className="pointer-events-none absolute transition-transform duration-[1100ms] ease-[cubic-bezier(0.45,0,0.2,1)]"
            style={{ transform: `translate(${butterfly.x - 22}px, ${butterfly.y - 46}px)` }}
          >
            <span className="perched-fly block">
              <ButterflyMark size={38} />
            </span>
          </div>

          {answerAt && (
            <div
              data-ui
              className="ws-pop ws-enter absolute w-[340px] rounded-2xl p-4 text-[13.5px] leading-[1.6]"
              style={{ left: answerAt.x + 40, top: answerAt.y - 300 }}
            >
              <div className="mb-1.5 flex items-center gap-2 text-[12px] text-ws-ink-3">
                <ButterflyMark size={12} /> Аналитик · проверил 3 растения
              </div>
              Сильнее всего растёт FERN, но корни у него мельче, чем у GROVE: объём опережает
              ликвидность. MOSS держится на небольшой группе кошельков. Вывод о новом спросе пока
              преждевременный.
              <div className="mt-2 text-[11px] text-ws-ink-3">
                Демонстрационный ответ, агент не подключён.
              </div>
            </div>
          )}

          {openPlant && (
            <div
              data-ui
              className="ws-pop ws-enter absolute w-[300px] rounded-2xl p-4"
              style={{
                left: openPlant.x + plantWidth * openPlant.scale + 10,
                top: openPlant.y + 40,
              }}
            >
              <div className="flex items-center gap-2">
                <span
                  className="size-2.5 rounded-full"
                  style={{ background: openPlant.seed.hue }}
                />
                <span className="text-[15px] font-semibold">{openPlant.seed.token}</span>
                <span className="text-[12px] text-ws-ink-3">
                  {statusMeta[openPlant.seed.status].label}
                </span>
                <button
                  type="button"
                  onClick={() => setOpen(null)}
                  aria-label="Закрыть"
                  className="ml-auto text-ws-ink-3"
                >
                  <X size={15} />
                </button>
              </div>
              <p className="mt-1.5 text-[13px] text-ws-ink-2">{openPlant.seed.title}</p>
              <dl className="mt-3 grid grid-cols-2 gap-3">
                {openPlant.seed.metrics.slice(0, 4).map((metric) => (
                  <div key={metric.label}>
                    <dt className="text-[11.5px] text-ws-ink-3">{metric.label}</dt>
                    <dd className="ws-num text-[16px] font-medium">{metric.value}</dd>
                  </div>
                ))}
              </dl>
              <a href="./app.html" className="mt-3 inline-block text-[12.5px] text-ws-accent">
                Открыть в приложении ↗
              </a>
            </div>
          )}
        </div>
      </div>

      {/* Chrome */}
      <header
        data-ui
        className="pointer-events-none absolute inset-x-0 top-0 flex items-center gap-3 p-4"
      >
        <div className="ws-pop pointer-events-auto flex items-center gap-2 rounded-full px-4 py-2">
          <ButterflyMark size={16} />
          <span className="text-[14px] font-semibold">Поле</span>
          <span className="rounded bg-ws-sunken px-1.5 text-[11px] text-ws-ink-3">
            прототип · демо
          </span>
        </div>
        <span className="ws-pop pointer-events-auto hidden rounded-full px-3 py-2 text-[12.5px] text-ws-ink-3 md:block">
          Тяните поле мышью, колесо — приближение, клик по растению — карточка
        </span>
        <div className="ml-auto flex gap-1">
          {[
            ['Отдалить', Minus, 0.85],
            ['Приблизить', Plus, 1.15],
          ].map(([label, Icon, factor]) => (
            <button
              key={label as string}
              type="button"
              aria-label={label as string}
              onClick={() =>
                setView((value) => ({
                  ...value,
                  scale: Math.min(2.4, Math.max(0.45, value.scale * (factor as number))),
                }))
              }
              className="ws-pop pointer-events-auto grid size-9 place-items-center rounded-full"
            >
              {(() => {
                const I = Icon as typeof Plus;
                return <I size={15} />;
              })()}
            </button>
          ))}
        </div>
      </header>

      <footer
        data-ui
        className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-3 p-5 md:flex-row md:justify-center"
      >
        <div className="ws-pop flex items-center gap-3 rounded-full px-4 py-2.5">
          <span className="text-[12.5px] text-ws-ink-3">Время</span>
          <input
            type="range"
            min={0}
            max={6}
            value={day}
            onChange={(event) => setDay(Number(event.target.value))}
            aria-label="День недели"
            className="w-48 accent-[var(--ws-accent)]"
          />
          <span className="w-6 text-[13px] font-medium">{days[day]}</span>
        </div>
        <button
          type="button"
          onClick={ask}
          disabled={Boolean(flight && !flight.answer)}
          className="flex items-center gap-2 rounded-full bg-ws-ink px-5 py-3 text-[14px] font-medium text-ws-sheet shadow-[var(--ws-pop-shadow)] disabled:opacity-60"
        >
          <Sparkles size={15} />
          {flight && !flight.answer
            ? 'Агент облетает поле…'
            : 'Спросить агента: где здоровый спрос?'}
        </button>
      </footer>
    </div>
  );
}

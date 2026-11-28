import { useId, useMemo, useState } from 'react';
import type { PointerEvent } from 'react';
import { ArrowLeft, ArrowUp } from 'lucide-react';
import type { Item } from '../data';
import { priorityLabel, statusMeta } from '../data';
import { cn } from '../../lib/cn';
import { ThesisVine } from './ThesisVine';
import {
  ButterflyMark,
  Keycap,
  Owner,
  PriorityIcon,
  StatusIcon,
  Tag,
  TokenMark,
  VerdictIcon,
} from './ui';

const ranges = [
  { id: '6h', label: '6 ч', take: 9 },
  { id: '24h', label: '24 ч', take: 32 },
  { id: '7d', label: '7 дн', take: 0 },
] as const;

/** For the illustrative 7-day view the 24-hour series is smoothed and extended backwards. */
function series(values: number[], range: (typeof ranges)[number]) {
  if (range.take) return values.slice(-range.take);
  const base = values.map((value, index) => (values[index - 1] ?? value) * 0.5 + value * 0.5);
  return [...base.map((value) => value * 0.72), ...base];
}

/** Reads "$1.28M" or "$842.5K" so the chart speaks in the same units as the headline metric. */
function money(value: string | undefined) {
  const match = value?.match(/^\$([\d.]+)([MK])$/);
  if (!match) return null;
  return Number(match[1]) * (match[2] === 'M' ? 1 : 0.001);
}
function format(millions: number) {
  return millions >= 1 ? `$${millions.toFixed(2)}M` : `$${(millions * 1000).toFixed(1)}K`;
}

function Chart({ values, latest }: { values: number[]; latest: number | null }) {
  const id = useId().replace(/:/g, '');
  const [probe, setProbe] = useState<number | null>(null);
  const width = 640;
  const height = 150;
  const min = Math.min(...values) * 0.9;
  const max = Math.max(...values) * 1.05;
  const points = values.map((value, index) => [
    (index / (values.length - 1)) * width,
    height - ((value - min) / (max - min)) * height,
  ]);
  const line = points
    .map(([x, y], index) => `${index ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`)
    .join(' ');
  const move = (event: PointerEvent<SVGSVGElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    setProbe(Math.round(ratio * (values.length - 1)));
  };
  const point = probe === null ? null : points[probe];
  return (
    <div className="relative">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
        className="h-[150px] w-full overflow-visible"
        role="img"
        aria-label="Демонстрационная динамика объёма"
        onPointerMove={move}
        onPointerLeave={() => setProbe(null)}
      >
        <defs>
          <linearGradient id={`${id}-fill`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="var(--ws-accent)" stopOpacity="0.14" />
            <stop offset="1" stopColor="var(--ws-accent)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0, 0.5, 1].map((row) => (
          <line
            key={row}
            x1={0}
            x2={width}
            y1={height * row}
            y2={height * row}
            stroke="var(--ws-line)"
            vectorEffect="non-scaling-stroke"
          />
        ))}
        <path d={`${line} L${width} ${height} L0 ${height}Z`} fill={`url(#${id}-fill)`} />
        <path
          d={line}
          fill="none"
          stroke="var(--ws-accent)"
          strokeWidth={1.6}
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
        {point && (
          <line
            x1={point[0]}
            x2={point[0]}
            y1={0}
            y2={height}
            stroke="var(--ws-line-strong)"
            vectorEffect="non-scaling-stroke"
          />
        )}
      </svg>
      {point && probe !== null && (
        <>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute size-[9px] -translate-1/2 rounded-full border-2 border-ws-sheet bg-ws-accent"
            style={{ left: `${(point[0] / width) * 100}%`, top: point[1] }}
          />
          <span
            aria-hidden="true"
            className="ws-pop ws-num pointer-events-none absolute -translate-x-1/2 rounded-md px-2 py-1 text-[11.5px] whitespace-nowrap"
            style={{ left: `${(point[0] / width) * 100}%`, top: Math.max(-8, point[1] - 36) }}
          >
            {latest === null
              ? values[probe].toFixed(1)
              : format((values[probe] / values[values.length - 1]) * latest)}
          </span>
        </>
      )}
    </div>
  );
}

export function DetailPane({
  item,
  onBack,
  onAsk,
}: {
  item: Item | null;
  onBack?: () => void;
  onAsk: () => void;
}) {
  const [range, setRange] = useState<(typeof ranges)[number]>(ranges[1]);
  const [note, setNote] = useState('');
  const [notes, setNotes] = useState<Record<string, string[]>>({});
  const tally = useMemo(() => {
    const result = { supports: 0, contradicts: 0, open: 0 };
    item?.evidence.forEach((entry) => (result[entry.verdict] += 1));
    return result;
  }, [item]);

  if (!item)
    return (
      <div className="grid h-full place-items-center text-center">
        <div>
          <span className="mx-auto mb-4 block w-fit opacity-50">
            <ButterflyMark size={30} />
          </span>
          <p className="text-[14px] font-medium">Выберите сигнал</p>
          <p className="mt-1.5 flex items-center justify-center gap-1.5 text-[13px] text-ws-ink-3">
            <Keycap>J</Keycap>
            <Keycap>K</Keycap>
            для перехода по списку
          </p>
        </div>
      </div>
    );

  const own = notes[item.id] ?? [];
  const journal = [
    ...item.activity,
    ...own.map((text) => ({ time: 'сейчас', actor: 'Вы', text, kind: 'you' as const })),
  ];

  return (
    <article aria-label={item.title} className="@container relative flex h-full min-w-0 flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto max-w-[680px] px-6 pt-6 pb-32 @lg:px-10 @lg:pt-9">
          <div className="flex items-center gap-2 text-[13px] text-ws-ink-3">
            {onBack && (
              <button
                type="button"
                onClick={onBack}
                aria-label="Назад к списку"
                className="-ml-2 grid size-8 place-items-center rounded-lg text-ws-ink-2 hover:bg-ws-hover"
              >
                <ArrowLeft size={16} />
              </button>
            )}
            <TokenMark token={item.token} hue={item.hue} size={18} />
            <span className="font-medium text-ws-ink-2">{item.token}</span>
            <span>условный токен</span>
            <span className="ml-auto">{item.id}</span>
          </div>

          <h2 className="mt-4 text-[26px] leading-[1.2] font-semibold tracking-[-0.022em] text-balance">
            {item.title}
          </h2>

          <div className="mt-4 flex flex-wrap items-center gap-1.5 text-[13px]">
            <span className="flex h-7 items-center gap-2 rounded-lg px-2 hover:bg-ws-hover">
              <StatusIcon status={item.status} />
              {statusMeta[item.status].label}
            </span>
            <span className="flex h-7 items-center gap-2 rounded-lg px-2 hover:bg-ws-hover">
              <PriorityIcon priority={item.priority} />
              {priorityLabel[item.priority]}
            </span>
            <span className="flex h-7 items-center gap-2 rounded-lg px-2 hover:bg-ws-hover">
              <Owner owner={item.owner} />
              {item.owner === 'agent' ? 'Агент Аналитик' : 'Вы'}
            </span>
            {item.labels.map((label) => (
              <Tag key={label}>{label}</Tag>
            ))}
          </div>

          {item.timeline && (
            <ThesisVine key={item.id} item={{ ...item, timeline: item.timeline }} />
          )}

          <dl className="mt-9 grid grid-cols-2 gap-x-6 gap-y-5 @lg:grid-cols-4">
            {item.metrics.map((metric) => (
              <div key={metric.label}>
                <dt className="text-[12.5px] text-ws-ink-3">{metric.label}</dt>
                <dd className="ws-num mt-1 text-[20px] leading-none font-medium tracking-[-0.02em]">
                  {metric.value}
                </dd>
                {metric.delta && (
                  <dd
                    className={cn(
                      'ws-num mt-1.5 text-[12.5px]',
                      metric.tone === 'down' ? 'text-ws-down' : 'text-ws-up',
                    )}
                  >
                    {metric.delta}
                  </dd>
                )}
              </div>
            ))}
          </dl>

          <section className="mt-9" aria-label="Динамика">
            <div className="mb-4 flex items-center">
              <h3 className="text-[14px] font-semibold">Объём</h3>
              <div
                role="group"
                aria-label="Период"
                className="ml-auto flex rounded-lg bg-ws-hover p-0.5"
              >
                {ranges.map((entry) => (
                  <button
                    key={entry.id}
                    type="button"
                    aria-pressed={range.id === entry.id}
                    onClick={() => setRange(entry)}
                    className={cn(
                      'h-6 rounded-md px-2.5 text-[12px]',
                      range.id === entry.id
                        ? 'bg-ws-sheet font-medium shadow-[0_0_0_1px_var(--ws-line),0_1px_2px_var(--ws-line)]'
                        : 'text-ws-ink-2 hover:text-ws-ink',
                    )}
                  >
                    {entry.label}
                  </button>
                ))}
              </div>
            </div>
            <Chart values={series(item.chart, range)} latest={money(item.metrics[0]?.value)} />
            <p className="mt-2 text-[12px] text-ws-ink-3">
              Иллюстративные значения, не рыночные данные.
            </p>
          </section>

          <section className="mt-10" aria-label="Аргументы">
            <h3 className="flex items-baseline gap-3 text-[14px] font-semibold">
              Аргументы
              <span className="text-[12.5px] font-normal text-ws-ink-3">
                {tally.supports} за, {tally.contradicts} против, {tally.open} открыто
              </span>
            </h3>
            <ul className="mt-3">
              {item.evidence.map((entry) => (
                <li
                  key={entry.text}
                  className="flex items-center gap-3 border-b border-ws-line py-2.5 text-[13.5px] last:border-0"
                >
                  <VerdictIcon verdict={entry.verdict} />
                  <span className="min-w-0 flex-1">{entry.text}</span>
                  <span className="hidden text-[12px] text-ws-ink-3 @lg:inline">
                    {entry.source}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section className="mt-10" aria-label="Журнал">
            <h3 className="flex items-baseline gap-3 text-[14px] font-semibold">
              Журнал
              <span className="text-[12.5px] font-normal text-ws-ink-3">записи агента — серым</span>
            </h3>
            <ol className="mt-3 space-y-3">
              {journal.map((entry, index) => (
                <li
                  key={index}
                  className="grid grid-cols-[52px_1fr] gap-3 text-[13.5px] leading-[1.55]"
                >
                  <time className="ws-num pt-px text-[12px] text-ws-ink-3">{entry.time}</time>
                  <p className={entry.kind === 'you' ? 'text-ws-ink' : 'text-ws-ink-3'}>
                    {entry.kind !== 'agent' && entry.kind !== 'you' ? `${entry.actor} ` : ''}
                    {entry.text}
                  </p>
                </li>
              ))}
            </ol>
            <form
              className="mt-3 grid grid-cols-[52px_1fr] gap-3"
              onSubmit={(event) => {
                event.preventDefault();
                if (!note.trim()) return;
                setNotes((value) => ({
                  ...value,
                  [item.id]: [...(value[item.id] ?? []), note.trim()],
                }));
                setNote('');
              }}
            >
              <span />
              <input
                value={note}
                onChange={(event) => setNote(event.target.value)}
                placeholder="Добавить заметку и нажать Enter"
                aria-label="Заметка в журнал"
                className="h-8 rounded-lg bg-transparent px-2 -ml-2 text-[13.5px] outline-none placeholder:text-ws-ink-3 hover:bg-ws-hover focus:bg-ws-hover"
              />
            </form>
          </section>
        </div>
      </div>

      {/* Ask bar: the agent is always one sentence away from the research. */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center bg-gradient-to-t from-ws-sheet via-ws-sheet/90 to-transparent px-6 pt-10 pb-5">
        <button
          type="button"
          onClick={onAsk}
          className="ws-pop pointer-events-auto flex h-11 w-full max-w-[520px] items-center gap-3 rounded-[14px] pr-2 pl-4 text-left text-[13.5px] text-ws-ink-3 transition-transform hover:-translate-y-px"
        >
          <ButterflyMark size={14} />
          Спросить про {item.token}
          <span className="ml-auto hidden items-center gap-0.5 sm:flex">
            <Keycap>⌘</Keycap>
            <Keycap>L</Keycap>
          </span>
          <span className="ml-auto grid size-7 place-items-center rounded-lg bg-ws-ink text-ws-sheet sm:ml-0">
            <ArrowUp size={14} aria-hidden="true" />
          </span>
        </button>
      </div>
    </article>
  );
}

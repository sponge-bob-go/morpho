import { useId, useMemo, useState } from 'react';
import type { PointerEvent } from 'react';
import { ArrowLeft, MessageSquarePlus, Sparkles } from 'lucide-react';
import type { Item } from '../data';
import { priorityLabel, statusMeta } from '../data';
import { cn } from '../../lib/cn';
import { Label, Owner, PriorityIcon, StatusIcon, TokenMark, VerdictIcon } from './ui';

function Chart({ values, hue }: { values: number[]; hue: string }) {
  const id = useId().replace(/:/g, '');
  const [probe, setProbe] = useState<number | null>(null);
  const width = 640;
  const height = 160;
  const max = Math.max(...values) * 1.1;
  const points = values.map((value, index) => [
    (index / (values.length - 1)) * width,
    height - (value / max) * height,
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
        className="h-[160px] w-full overflow-visible"
        role="img"
        aria-label="Демонстрационная динамика за 32 интервала"
        onPointerMove={move}
        onPointerLeave={() => setProbe(null)}
      >
        <defs>
          <linearGradient id={`${id}-fill`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor={hue} stopOpacity="0.22" />
            <stop offset="1" stopColor={hue} stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((row) => (
          <line
            key={row}
            x1={0}
            x2={width}
            y1={height * row}
            y2={height * row}
            stroke="#ffffff0f"
            strokeDasharray="2 6"
            vectorEffect="non-scaling-stroke"
          />
        ))}
        <path d={`${line} L${width} ${height} L0 ${height}Z`} fill={`url(#${id}-fill)`} />
        <path
          d={line}
          fill="none"
          stroke={hue}
          strokeWidth={1.8}
          vectorEffect="non-scaling-stroke"
          style={{ filter: `drop-shadow(0 0 6px ${hue}88)` }}
        />
        {point && (
          <line
            x1={point[0]}
            x2={point[0]}
            y1={0}
            y2={height}
            stroke="#ffffff30"
            vectorEffect="non-scaling-stroke"
          />
        )}
      </svg>
      {point && probe !== null && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -translate-x-1/2 rounded-md border border-app-line bg-app-raised px-2 py-1 font-mono text-[10.5px] whitespace-nowrap text-app-ink shadow-lg"
          style={{
            left: `${(point[0] / width) * 100}%`,
            top: Math.max(0, (point[1] / height) * 160 - 34),
          }}
        >
          t−{values.length - 1 - probe} · {values[probe].toFixed(1)}
        </div>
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
  const [note, setNote] = useState('');
  const [notes, setNotes] = useState<Record<string, string[]>>({});
  const tally = useMemo(() => {
    const result = { supports: 0, contradicts: 0, open: 0 };
    item?.evidence.forEach((entry) => (result[entry.verdict] += 1));
    return result;
  }, [item]);

  if (!item)
    return (
      <section className="app-glow grid h-full place-items-center bg-app-panel text-center text-app-muted">
        <div>
          <p className="text-[13px] text-app-ink">Выберите сигнал</p>
          <p className="mt-1 text-[12px]">
            <kbd className="kbd">J</kbd> <kbd className="kbd">K</kbd> — перемещение по списку
          </p>
        </div>
      </section>
    );

  const own = notes[item.id] ?? [];
  return (
    <section
      aria-label={`${item.id}: ${item.title}`}
      className="app-glow flex h-full min-w-0 flex-col bg-app-panel"
    >
      <div className="flex h-[44px] shrink-0 items-center gap-2 border-b border-app-line px-4 text-[12.5px]">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            aria-label="Назад к списку"
            className="grid size-7 place-items-center rounded-md text-app-muted hover:bg-app-hover"
          >
            <ArrowLeft size={14} />
          </button>
        )}
        <span className="font-mono text-[11.5px] text-app-faint">{item.id}</span>
        <span className="text-app-faint">·</span>
        <span className="text-app-muted">{item.token}</span>
        <button
          type="button"
          onClick={onAsk}
          className="ml-auto flex h-[26px] items-center gap-1.5 rounded-md border border-app-line bg-white/[0.03] px-2.5 text-[12px] text-app-ink hover:bg-white/[0.06]"
        >
          <Sparkles size={12} className="text-pollen" aria-hidden="true" />
          Спросить агента
          <kbd className="kbd ml-1">⌘L</kbd>
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto max-w-[760px] px-6 pt-7 pb-16 lg:px-10">
          <div className="flex items-start gap-3">
            <TokenMark token={item.token} hue={item.hue} size="lg" />
            <div className="min-w-0">
              <h2 className="text-[22px] leading-[1.25] font-medium tracking-[-0.02em] text-balance">
                {item.title}
              </h2>
              <p className="mt-1 text-[12.5px] text-app-muted">
                {item.token} · условный токен · обновлено {item.updated} назад
              </p>
            </div>
          </div>

          <dl className="mt-6 grid grid-cols-[110px_1fr] gap-y-2.5 text-[12.5px]">
            <dt className="text-app-faint">Статус</dt>
            <dd className="flex items-center gap-2">
              <StatusIcon status={item.status} />
              {statusMeta[item.status].label}
            </dd>
            <dt className="text-app-faint">Приоритет</dt>
            <dd className="flex items-center gap-2">
              <PriorityIcon priority={item.priority} />
              {priorityLabel[item.priority]}
            </dd>
            <dt className="text-app-faint">Исполнитель</dt>
            <dd className="flex items-center gap-2">
              <Owner owner={item.owner} />
              {item.owner === 'agent' ? 'Агент · Аналитик' : 'Вы'}
            </dd>
            <dt className="text-app-faint">Метки</dt>
            <dd className="flex flex-wrap gap-1.5">
              {item.labels.map((label) => (
                <Label key={label}>{label}</Label>
              ))}
            </dd>
          </dl>

          <div className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-app-line bg-app-line sm:grid-cols-4">
            {item.metrics.map((metric) => (
              <div key={metric.label} className="bg-app-panel px-3.5 py-3">
                <div className="text-[11px] text-app-faint">{metric.label}</div>
                <div className="mt-1 font-mono text-[16px] tracking-[-0.02em]">{metric.value}</div>
                {metric.delta && (
                  <div
                    className={cn(
                      'mt-0.5 font-mono text-[11px]',
                      metric.tone === 'down' ? 'text-[#ef8a7a]' : 'text-[#7fd08a]',
                    )}
                  >
                    {metric.delta}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="mt-6 rounded-xl border border-app-line bg-white/[0.015] p-4">
            <div className="mb-3 flex items-center justify-between text-[12px] text-app-muted">
              <span>Динамика · 32 интервала</span>
              <span className="rounded border border-app-line px-1.5 font-mono text-[10.5px]">
                демо
              </span>
            </div>
            <Chart values={item.chart} hue={item.hue} />
          </div>

          <h3 className="mt-10 flex items-center gap-3 text-[13px] font-medium">
            Аргументы
            <span className="flex gap-2 text-[11.5px] font-normal text-app-muted">
              <span className="text-[#7fd08a]">{tally.supports} за</span>
              <span className="text-[#ef8a7a]">{tally.contradicts} против</span>
              <span className="text-pollen">{tally.open} открыто</span>
            </span>
          </h3>
          <ul className="mt-3 divide-y divide-app-line rounded-xl border border-app-line">
            {item.evidence.map((entry) => (
              <li key={entry.text} className="flex items-center gap-3 px-3.5 py-2.5 text-[13px]">
                <VerdictIcon verdict={entry.verdict} />
                <span className="min-w-0 flex-1">{entry.text}</span>
                <code className="hidden font-mono text-[10.5px] text-app-faint sm:inline">
                  {entry.source}
                </code>
              </li>
            ))}
          </ul>

          <h3 className="mt-10 text-[13px] font-medium">Активность</h3>
          <ol className="relative mt-4 space-y-4 before:absolute before:top-1 before:bottom-1 before:left-[8px] before:w-px before:bg-app-line">
            {[
              ...item.activity,
              ...own.map((text) => ({ time: 'сейчас', actor: 'Вы', text, kind: 'you' as const })),
            ].map((entry, index) => (
              <li key={index} className="relative flex gap-3 pl-0 text-[12.5px]">
                <span
                  aria-hidden="true"
                  className={cn(
                    'relative z-10 mt-[3px] grid size-[17px] shrink-0 place-items-center rounded-full border border-app-line bg-app-panel',
                  )}
                >
                  <span
                    className={cn(
                      'size-1.5 rounded-full',
                      entry.kind === 'agent'
                        ? 'bg-pollen'
                        : entry.kind === 'you'
                          ? 'bg-morpho'
                          : 'bg-app-muted',
                    )}
                  />
                </span>
                <p className="text-app-muted">
                  <span className="text-app-ink">{entry.actor}</span> {entry.text}
                  <span className="ml-2 text-app-faint">{entry.time}</span>
                </p>
              </li>
            ))}
          </ol>

          <form
            className="mt-6 flex items-center gap-2 rounded-xl border border-app-line bg-white/[0.02] p-1.5 pl-3 focus-within:border-white/20"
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
            <MessageSquarePlus size={14} className="text-app-faint" aria-hidden="true" />
            <input
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder="Оставить заметку к исследованию…"
              aria-label="Заметка к исследованию"
              className="h-7 min-w-0 flex-1 bg-transparent text-[13px] outline-none placeholder:text-app-faint"
            />
            <button
              type="submit"
              className="h-7 rounded-lg bg-white/[0.07] px-3 text-[12px] text-app-ink hover:bg-white/[0.1]"
            >
              Добавить
            </button>
          </form>
          <p className="mt-2 text-[11px] text-app-faint">Заметки хранятся только в этой вкладке.</p>
        </div>
      </div>
    </section>
  );
}

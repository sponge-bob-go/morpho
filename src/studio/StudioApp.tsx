import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { PointerEvent, ReactNode } from 'react';
import { Bell, Check, CornerDownLeft, Search, Sparkles, X } from 'lucide-react';
import type { Item } from '../workspace/data';
import { items } from '../workspace/data';
import { seeded } from '../workspace/botany';
import { ButterflyMark } from '../workspace/components/ui';
import { artwork } from '../lib/assets';
import { cn } from '../lib/cn';

/*
 * Morpho Studio — a code editor for markets, laid out as floating tiles. The watchlist
 * sits where the file tree would be, tokens open as tabs, the chart is the editor and
 * the agent works in a terminal on the right. Its findings are drawn onto the chart
 * as numbered marks in the iridescent blue of a morpho wing.
 * Every token, price and wallet here is illustrative.
 */

type Candle = { o: number; h: number; l: number; c: number; v: number };
type Mark = {
  id: number;
  kind: 'zone' | 'level' | 'point';
  from: number;
  to: number;
  price: number;
  title: string;
  detail: string;
};

const N = 120;
const basePrice: Record<string, number> = {
  FERN: 0.04213,
  MOSS: 0.01874,
  GROVE: 0.00931,
  LICHEN: 0.00312,
  SPORE: 0.01126,
};
const tokens = items.filter((item) => item.view === 'signals');
const theses = items.filter((item) => item.view === 'theses');
const tile = 'rounded-[18px] border border-[var(--s-line)] bg-[var(--s-panel)]';

/** A scripted story under the noise: quiet build-up, a pump, a pullback, a slow base. */
function makeCandles(token: string): Candle[] {
  const random = seeded(token + 'candles');
  const out: Candle[] = [];
  let price = 1;
  for (let i = 0; i < N; i++) {
    let drift = 0.002;
    if (i >= 58 && i < 72) drift = 0.011;
    if (i >= 72 && i < 86) drift = 0.027;
    if (i >= 86 && i < 100) drift = -0.017;
    if (i >= 100 && i < 112) drift = -0.002;
    if (i >= 112) drift = 0.009;
    const o = price;
    const c = o * (1 + drift + (random() - 0.5) * 0.03);
    const h = Math.max(o, c) * (1 + random() * 0.013);
    const l = Math.min(o, c) * (1 - random() * 0.013);
    const v =
      0.35 +
      random() * 0.5 +
      (i >= 72 && i < 86 ? 2 + random() * 1.6 : 0) +
      (i >= 100 && i < 112 ? 0.7 + random() * 0.5 : 0);
    out.push({ o, h, l, c, v });
    price = c;
  }
  const scale = (basePrice[token] ?? 0.01) / price;
  return out.map((d) => ({
    o: d.o * scale,
    h: d.h * scale,
    l: d.l * scale,
    c: d.c * scale,
    v: d.v,
  }));
}

function makeMarks(data: Candle[]): Mark[] {
  const support = Math.min(...data.slice(98, 118).map((d) => d.l));
  return [
    {
      id: 1,
      kind: 'zone',
      from: 72,
      to: 85,
      price: 0,
      title: 'Объём ×4 без глубины',
      detail: 'Объём вырос в четыре раза, ликвидность в пуле почти не изменилась.',
    },
    {
      id: 2,
      kind: 'point',
      from: 74,
      to: 74,
      price: data[74].l,
      title: 'Вход 7xQ…f2',
      detail: 'Один кошелёк купил на 182 SOL за 40 минут до разгона.',
    },
    {
      id: 3,
      kind: 'zone',
      from: 100,
      to: 111,
      price: 0,
      title: 'Раздача топ-10',
      detail: 'Крупные держатели продают в рост объёма, доля топ-10 упала с 44% до 38%.',
    },
    {
      id: 4,
      kind: 'level',
      from: 96,
      to: N - 1,
      price: support,
      title: `Опора ${fmt(support)}`,
      detail: 'Цена трижды отскочила от этого уровня, покупатели здесь есть.',
    },
  ];
}

function fmt(value: number) {
  return value < 0.01 ? value.toFixed(5) : value.toFixed(4);
}
const hourLabel = (index: number) =>
  `${String((((14 - (N - 1 - index)) % 24) + 24) % 24).padStart(2, '0')}:00`;
const deltaOf = (item: Item) => item.metrics[0]?.delta ?? '';
const isDown = (delta: string) => delta.startsWith('−') || delta.startsWith('-');

function movingAverage(data: Candle[], length: number) {
  return data.map((_, index) => {
    if (index < length - 1) return null;
    let sum = 0;
    for (let k = index - length + 1; k <= index; k++) sum += data[k].c;
    return sum / length;
  });
}

function niceTicks(min: number, max: number, count: number) {
  const raw = (max - min) / count;
  const power = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * power).find((s) => s >= raw) ?? raw;
  const ticks: number[] = [];
  for (let t = Math.ceil(min / step) * step; t <= max; t += step) ticks.push(t);
  return ticks;
}

function Pill({
  on,
  onClick,
  children,
}: {
  on: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={cn(
        'h-7 rounded-full px-3 text-[12px] font-medium transition-colors',
        on
          ? 'bg-[var(--s-ink)] text-[var(--s-chrome)]'
          : 'text-[var(--s-ink-2)] hover:bg-[var(--s-hover)] hover:text-[var(--s-ink)]',
      )}
    >
      {children}
    </button>
  );
}

/* ------------------------------------------------------------------ chart */

function Chart({
  data,
  marks,
  focus,
  onFocus,
}: {
  data: Candle[];
  marks: Mark[];
  focus: number | null;
  onFocus: (id: number | null) => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 900, h: 420 });
  const [cursor, setCursor] = useState<{ x: number; y: number } | null>(null);

  useLayoutEffect(() => {
    const element = box.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) =>
      setSize({ w: entry.contentRect.width, h: entry.contentRect.height }),
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const axisW = 76;
  const timeH = 26;
  const plotW = Math.max(100, size.w - axisW);
  const plotH = Math.max(120, size.h - timeH);
  const priceH = plotH * 0.8;
  const max = Math.max(...data.map((d) => d.h)) * 1.03;
  const min = Math.min(...data.map((d) => d.l)) * 0.97;
  const step = plotW / data.length;
  const x = (index: number) => (index + 0.5) * step;
  const y = (price: number) => 72 + ((max - price) / (max - min)) * (priceH - 84);
  const priceAt = (py: number) => max - ((py - 72) / (priceH - 84)) * (max - min);
  const vMax = Math.max(...data.map((d) => d.v));
  const ma7 = useMemo(() => movingAverage(data, 7), [data]);
  const ma25 = useMemo(() => movingAverage(data, 25), [data]);
  const line = (series: (number | null)[]) =>
    series
      .map((value, index) =>
        value === null
          ? ''
          : `${index && series[index - 1] !== null ? 'L' : 'M'}${x(index).toFixed(1)} ${y(value).toFixed(1)}`,
      )
      .join('');
  const last = data[data.length - 1];
  const hoverIndex = cursor
    ? Math.max(0, Math.min(data.length - 1, Math.floor(cursor.x / step)))
    : null;
  const shown = data[hoverIndex ?? data.length - 1];
  const body = Math.max(1.5, step * 0.6);
  const lastUp = last.c >= last.o;

  const move = (event: PointerEvent<SVGSVGElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const px = event.clientX - rect.left;
    const py = event.clientY - rect.top;
    setCursor(px > plotW || py > plotH ? null : { x: px, y: py });
  };

  return (
    <div className="relative min-h-0 flex-1">
      <div className="pointer-events-none absolute top-2 left-4 z-10 flex flex-wrap gap-x-3.5 text-[11.5px] text-[var(--s-ink-3)]">
        {(
          [
            ['Откр.', shown.o],
            ['Макс.', shown.h],
            ['Мин.', shown.l],
            ['Закр.', shown.c],
          ] as const
        ).map(([label, value]) => (
          <span key={label}>
            {label}{' '}
            <span className={shown.c >= shown.o ? 'text-[var(--s-up)]' : 'text-[var(--s-down)]'}>
              {fmt(value)}
            </span>
          </span>
        ))}
        <span>
          Объём <span className="text-[var(--s-ink-2)]">{(shown.v * 64).toFixed(1)}K</span>
        </span>
        <span className="text-[#d9b64a]">MA 7</span>
        <span className="text-[#9a87e6]">MA 25</span>
      </div>
      <div ref={box} className="absolute inset-0">
        <svg
          width={size.w}
          height={size.h}
          onPointerMove={move}
          onPointerLeave={() => setCursor(null)}
          className="block cursor-crosshair select-none"
          role="img"
          aria-label="Демонстрационный свечной график за 120 часов"
        >
          <defs>
            <linearGradient id="wing" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" stopColor="var(--s-wing-1)" />
              <stop offset="0.55" stopColor="var(--s-wing-2)" />
              <stop offset="1" stopColor="var(--s-wing-3)" />
            </linearGradient>
            <linearGradient id="zone" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="var(--s-wing-1)" stopOpacity="0.22" />
              <stop offset="1" stopColor="var(--s-wing-3)" stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {niceTicks(min, max, 6).map((tick) => (
            <g key={tick}>
              <line x1={0} x2={plotW} y1={y(tick)} y2={y(tick)} stroke="var(--s-line)" />
              <text x={plotW + 12} y={y(tick) + 4} fill="var(--s-ink-3)" fontSize={11}>
                {fmt(tick)}
              </text>
            </g>
          ))}
          {data.map((_, index) =>
            index % 12 === 8 ? (
              <text
                key={index}
                x={x(index)}
                y={plotH + 17}
                fill="var(--s-ink-3)"
                fontSize={11}
                textAnchor="middle"
              >
                {hourLabel(index)}
              </text>
            ) : null,
          )}

          {marks
            .filter((mark) => mark.kind === 'zone')
            .map((mark) => {
              const left = mark.from * step;
              const width = (mark.to - mark.from + 1) * step;
              const lit = focus === mark.id;
              return (
                <g
                  key={mark.id}
                  className="mark-in"
                  onPointerEnter={() => onFocus(mark.id)}
                  onPointerLeave={() => onFocus(null)}
                >
                  <rect
                    x={left}
                    y={34}
                    width={width}
                    height={plotH - 34}
                    rx={10}
                    fill="url(#zone)"
                    opacity={lit ? 1 : 0.6}
                    stroke="var(--s-wing-1)"
                    strokeOpacity={lit ? 0.7 : 0.25}
                  />
                </g>
              );
            })}

          {data.map((d, index) => {
            const h = (d.v / vMax) * (plotH - priceH - 6);
            return (
              <rect
                key={index}
                x={x(index) - body / 2}
                y={plotH - h}
                width={body}
                height={h}
                rx={1}
                fill={d.c >= d.o ? 'var(--s-up)' : 'var(--s-down)'}
                opacity={0.28}
              />
            );
          })}

          {data.map((d, index) => {
            const color = d.c >= d.o ? 'var(--s-up)' : 'var(--s-down)';
            return (
              <g key={index}>
                <line x1={x(index)} x2={x(index)} y1={y(d.h)} y2={y(d.l)} stroke={color} />
                <rect
                  x={x(index) - body / 2}
                  y={y(Math.max(d.o, d.c))}
                  width={body}
                  height={Math.max(1, Math.abs(y(d.o) - y(d.c)))}
                  rx={1}
                  fill={color}
                />
              </g>
            );
          })}
          <path d={line(ma7)} fill="none" stroke="#d9b64a" strokeWidth={1.3} opacity={0.8} />
          <path d={line(ma25)} fill="none" stroke="#9a87e6" strokeWidth={1.3} opacity={0.8} />

          {marks.map((mark) => {
            const lit = focus === mark.id;
            const handlers = {
              onPointerEnter: () => onFocus(mark.id),
              onPointerLeave: () => onFocus(null),
            };
            if (mark.kind === 'level') {
              const ly = y(mark.price);
              return (
                <g key={mark.id} className="mark-in" {...handlers}>
                  <line
                    x1={x(mark.from)}
                    x2={plotW}
                    y1={ly}
                    y2={ly}
                    stroke="url(#wing)"
                    strokeWidth={lit ? 2.2 : 1.5}
                    strokeDasharray="6 4"
                  />
                  <MarkBadge x={x(mark.from)} y={ly + 20} mark={mark} lit={lit} />
                </g>
              );
            }
            if (mark.kind === 'point') {
              const px = x(mark.from);
              const py = y(mark.price) + 10;
              return (
                <g key={mark.id} className="mark-in" {...handlers}>
                  <circle cx={px} cy={py} r={lit ? 10 : 7} fill="var(--s-wing-2)" opacity={0.18} />
                  <circle cx={px} cy={py} r={4} fill="url(#wing)" />
                  <line
                    x1={px}
                    x2={px}
                    y1={py + 5}
                    y2={py + 26}
                    stroke="var(--s-wing-2)"
                    strokeOpacity={0.6}
                  />
                  <MarkBadge x={px - 12} y={py + 38} mark={mark} lit={lit} />
                </g>
              );
            }
            return (
              <g key={`label-${mark.id}`} className="mark-in" {...handlers}>
                <MarkBadge x={mark.from * step + 8} y={50} mark={mark} lit={lit} />
              </g>
            );
          })}

          <line
            x1={0}
            x2={plotW}
            y1={y(last.c)}
            y2={y(last.c)}
            stroke={lastUp ? 'var(--s-up)' : 'var(--s-down)'}
            strokeDasharray="1 3"
          />
          <AxisTag
            x={plotW}
            y={y(last.c)}
            fill={lastUp ? 'var(--s-up)' : 'var(--s-down)'}
            ink="#04120b"
          >
            {fmt(last.c)}
          </AxisTag>

          {cursor && hoverIndex !== null && (
            <g pointerEvents="none">
              <line
                x1={x(hoverIndex)}
                x2={x(hoverIndex)}
                y1={0}
                y2={plotH}
                stroke="var(--s-ink-3)"
                strokeDasharray="3 3"
              />
              {cursor.y < priceH && (
                <>
                  <line
                    x1={0}
                    x2={plotW}
                    y1={cursor.y}
                    y2={cursor.y}
                    stroke="var(--s-ink-3)"
                    strokeDasharray="3 3"
                  />
                  <AxisTag x={plotW} y={cursor.y} fill="var(--s-ink)" ink="var(--s-chrome)">
                    {fmt(priceAt(cursor.y))}
                  </AxisTag>
                </>
              )}
              <rect
                x={x(hoverIndex) - 27}
                y={plotH + 3}
                width={54}
                height={20}
                rx={10}
                fill="var(--s-ink)"
              />
              <text
                x={x(hoverIndex)}
                y={plotH + 17}
                fill="var(--s-chrome)"
                fontSize={11}
                fontWeight={600}
                textAnchor="middle"
              >
                {hourLabel(hoverIndex)}
              </text>
            </g>
          )}
        </svg>
      </div>
    </div>
  );
}

function AxisTag({
  x,
  y,
  fill,
  ink,
  children,
}: {
  x: number;
  y: number;
  fill: string;
  ink: string;
  children: ReactNode;
}) {
  return (
    <g pointerEvents="none">
      <rect x={x + 4} y={y - 11} width={68} height={22} rx={11} fill={fill} />
      <text x={x + 38} y={y + 4} fill={ink} fontSize={11} fontWeight={650} textAnchor="middle">
        {children}
      </text>
    </g>
  );
}

function MarkBadge({ x, y, mark, lit }: { x: number; y: number; mark: Mark; lit: boolean }) {
  const width = 34 + mark.title.length * 6.5;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect
        x={0}
        y={-13}
        width={width}
        height={26}
        rx={13}
        fill={lit ? '#18233a' : 'rgb(10 14 22 / 0.92)'}
        stroke="url(#wing)"
        strokeWidth={lit ? 1.6 : 1}
      />
      <circle cx={13} cy={0} r={9} fill="url(#wing)" />
      <text x={13} y={4} fill="#061023" fontSize={11} fontWeight={750} textAnchor="middle">
        {mark.id}
      </text>
      <text x={28} y={4.2} fill="var(--s-ink)" fontSize={12} fontWeight={500}>
        {mark.title}
      </text>
    </g>
  );
}

/* ------------------------------------------------------------------ agent */

type Step =
  | { kind: 'ask'; text: string }
  | { kind: 'tool'; name: string; args: string; ms: number }
  | { kind: 'finding'; mark: number }
  | { kind: 'verdict'; text: string; confidence: number }
  | { kind: 'note'; text: string };

function plan(item: Item, question: string, marks: Mark[]): Step[] {
  return [
    { kind: 'ask', text: question },
    { kind: 'tool', name: 'market.candles', args: `${item.token} 1h ×120`, ms: 212 },
    { kind: 'tool', name: 'pool.depth', args: item.token, ms: 348 },
    { kind: 'finding', mark: marks[0].id },
    { kind: 'tool', name: 'wallets.flow', args: `${item.token} --top 10`, ms: 611 },
    { kind: 'finding', mark: marks[1].id },
    { kind: 'finding', mark: marks[2].id },
    { kind: 'tool', name: 'levels.detect', args: `${item.token} 1h`, ms: 154 },
    { kind: 'finding', mark: marks[3].id },
    {
      kind: 'verdict',
      text: 'Рост держится на одном кошельке и раздаче крупных держателей. Новый спрос не доказан: ждать закрепления над опорой и проверить, кто покупает после 7xQ…f2.',
      confidence: 38,
    },
    { kind: 'note', text: 'Демо: агент и рыночные данные не подключены.' },
  ];
}

function Agent({
  item,
  marks,
  revealed,
  focus,
  onFocus,
  onReveal,
  onBusy,
}: {
  item: Item;
  marks: Mark[];
  revealed: number;
  focus: number | null;
  onFocus: (id: number | null) => void;
  onReveal: (count: number) => void;
  onBusy: (busy: boolean) => void;
}) {
  const [steps, setSteps] = useState<Step[]>([]);
  const [busy, setBusy] = useState(false);
  const [input, setInput] = useState('');
  const scroll = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    scroll.current?.scrollTo({ top: scroll.current.scrollHeight, behavior: 'smooth' });
  }, [steps]);
  useEffect(() => {
    const list = timers.current;
    return () => list.forEach(clearTimeout);
  }, []);

  const run = (raw: string) => {
    const text = raw.trim();
    if (!text || busy) return;
    const script = plan(item, text, marks);
    let at = 0;
    let found = 0;
    setSteps((value) => [...value, script[0]]);
    setBusy(true);
    onBusy(true);
    script.slice(1).forEach((step, index) => {
      at += step.kind === 'tool' ? step.ms + 260 : 560;
      timers.current.push(
        window.setTimeout(() => {
          setSteps((value) => [...value, step]);
          if (step.kind === 'finding') onReveal(++found);
          if (index === script.length - 2) {
            setBusy(false);
            onBusy(false);
          }
        }, at),
      );
    });
  };

  const markById = (id: number) => marks.find((mark) => mark.id === id)!;

  return (
    <aside
      aria-label="Терминал агента"
      className={cn(tile, 'flex h-full min-h-0 flex-col overflow-hidden')}
    >
      <header className="flex h-14 shrink-0 items-center gap-3 px-4">
        <span className="wing-bar grid size-8 place-items-center rounded-full text-[#061023]">
          <Sparkles size={15} strokeWidth={2} />
        </span>
        <span>
          <span className="block text-[13.5px] leading-tight font-semibold">Агент</span>
          <span className="block text-[11.5px] text-[var(--s-ink-3)]">
            morpho-research, 4 инструмента
          </span>
        </span>
        <span className="ml-auto flex items-center gap-1.5 rounded-full bg-[var(--s-raised)] px-2.5 py-1 text-[11.5px] text-[var(--s-ink-2)]">
          <span
            className={cn(
              'size-1.5 rounded-full',
              busy ? 'live-dot bg-[var(--s-wing-2)]' : 'bg-[var(--s-up)]',
            )}
          />
          {busy ? 'Анализирует' : 'Готов'}
        </span>
      </header>

      <div
        ref={scroll}
        className="mono min-h-0 flex-1 overflow-y-auto border-t border-[var(--s-line)] px-4 py-4 text-[12px] leading-[1.7]"
        aria-live="polite"
      >
        {steps.length === 0 && (
          <div className="font-[Onest]">
            <p className="text-[13px] leading-relaxed text-[var(--s-ink-2)]">
              Агент читает свечи, пул и кошельки {item.token} и отмечает находки прямо на графике.
            </p>
            <div className="mt-4 grid gap-2">
              {[
                [`/analyze ${item.token}`, 'Полный разбор с пометками'],
                ['Кто стоит за ростом объёма?', 'Потоки крупных кошельков'],
                ['Где покупатели?', 'Уровни и опоры'],
              ].map(([command, hint]) => (
                <button
                  key={command}
                  type="button"
                  onClick={() => run(command)}
                  className="rounded-xl bg-[var(--s-raised)] px-3.5 py-3 text-left transition-colors hover:bg-[#182030]"
                >
                  <span className="mono block text-[12.5px] text-[var(--s-ink)]">{command}</span>
                  <span className="block text-[11.5px] text-[var(--s-ink-3)]">{hint}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {steps.map((step, index) => {
          if (step.kind === 'ask')
            return (
              <div key={index} className="line-in mb-3 flex justify-end">
                <span className="max-w-[85%] rounded-2xl rounded-br-md bg-[var(--s-ink)] px-3.5 py-2 font-[Onest] text-[12.5px] text-[var(--s-chrome)]">
                  {step.text}
                </span>
              </div>
            );
          if (step.kind === 'tool')
            return (
              <div key={index} className="line-in flex items-center gap-2 text-[var(--s-ink-3)]">
                <Check size={12} className="shrink-0 text-[var(--s-up)]" />
                <span className="text-[var(--s-ink-2)]">{step.name}</span>
                <span className="truncate">{step.args}</span>
                <span className="ml-auto shrink-0">{step.ms} мс</span>
              </div>
            );
          if (step.kind === 'finding') {
            const mark = markById(step.mark);
            const lit = focus === mark.id;
            return (
              <button
                key={index}
                type="button"
                onPointerEnter={() => onFocus(mark.id)}
                onPointerLeave={() => onFocus(null)}
                onFocus={() => onFocus(mark.id)}
                onBlur={() => onFocus(null)}
                className={cn(
                  'line-in my-2 flex w-full gap-3 rounded-xl border px-3 py-3 text-left font-[Onest] transition-colors',
                  lit
                    ? 'border-[var(--s-wing-1)] bg-[rgb(61_123_255/0.12)]'
                    : 'border-transparent bg-[var(--s-raised)]',
                )}
              >
                <span className="wing-bar grid size-6 shrink-0 place-items-center rounded-full text-[11px] font-bold text-[#061023]">
                  {mark.id}
                </span>
                <span>
                  <span className="block text-[13px] font-medium text-[var(--s-ink)]">
                    {mark.title}
                  </span>
                  <span className="mt-0.5 block text-[12px] leading-snug text-[var(--s-ink-2)]">
                    {mark.detail}
                  </span>
                </span>
              </button>
            );
          }
          if (step.kind === 'verdict')
            return (
              <div key={index} className="line-in wing-ring mt-3 rounded-2xl p-4 font-[Onest]">
                <div className="text-[12px] text-[var(--s-ink-3)]">Вывод агента</div>
                <p className="mt-1 text-[13.5px] leading-relaxed text-[var(--s-ink)]">
                  {step.text}
                </p>
                <div className="mt-3 flex items-center gap-3 text-[11.5px] text-[var(--s-ink-3)]">
                  Уверенность
                  <span className="h-1.5 flex-1 rounded-full bg-[var(--s-line-2)]">
                    <span
                      className="wing-bar block h-full rounded-full"
                      style={{ width: `${step.confidence}%` }}
                    />
                  </span>
                  <span className="font-semibold text-[var(--s-ink)]">{step.confidence}%</span>
                </div>
              </div>
            );
          return (
            <div
              key={index}
              className="line-in mt-3 font-[Onest] text-[11.5px] text-[var(--s-warn)]"
            >
              {step.text}
            </div>
          );
        })}

        {busy && (
          <div className="mt-1 flex items-center gap-2 text-[var(--s-ink-3)]">
            <span className="spin size-3 rounded-full border border-[var(--s-wing-2)] border-t-transparent" />
            работает…
          </div>
        )}
      </div>

      <form
        className="shrink-0 p-3"
        onSubmit={(event) => {
          event.preventDefault();
          run(input);
          setInput('');
        }}
      >
        <div className="flex items-center gap-2 rounded-full border border-[var(--s-line-2)] bg-[var(--s-chrome)] py-1.5 pr-1.5 pl-4 focus-within:border-[var(--s-wing-1)]">
          <input
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder={busy ? 'Агент работает' : `Спросите про ${item.token} или /analyze`}
            aria-label="Сообщение агенту"
            className="min-w-0 flex-1 bg-transparent text-[12.5px] outline-none placeholder:text-[var(--s-ink-3)]"
          />
          <button
            type="submit"
            aria-label="Отправить"
            className="wing-bar grid size-7 place-items-center rounded-full text-[#061023]"
          >
            <CornerDownLeft size={13} strokeWidth={2.2} />
          </button>
        </div>
        <div className="mt-2 px-2 text-[11px] text-[var(--s-ink-3)]">
          Пометок на графике: {revealed} из 4
        </div>
      </form>
    </aside>
  );
}

/* ------------------------------------------------------------------ panels */

function Sparkline({ token, down, width = 56 }: { token: string; down: boolean; width?: number }) {
  const points = useMemo(() => {
    const data = makeCandles(token).slice(-40);
    const lo = Math.min(...data.map((d) => d.c));
    const hi = Math.max(...data.map((d) => d.c));
    return data
      .map((d, i) => `${(i / 39) * width},${17 - ((d.c - lo) / (hi - lo)) * 15}`)
      .join(' ');
  }, [token, width]);
  return (
    <svg width={width} height={19} aria-hidden="true" className="shrink-0">
      <polyline
        points={points}
        fill="none"
        stroke={down ? 'var(--s-down)' : 'var(--s-up)'}
        strokeWidth={1.4}
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Watchlist({ active, onOpen }: { active: string; onOpen: (id: string) => void }) {
  const row = (item: Item, thesis = false) => {
    const delta = deltaOf(item);
    const on = active === item.id;
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => onOpen(item.id)}
        className={cn(
          'flex h-12 w-full items-center gap-3 rounded-xl px-3 text-left transition-colors',
          on
            ? 'bg-[var(--s-raised)] shadow-[inset_0_0_0_1px_var(--s-line-2)]'
            : 'hover:bg-[var(--s-hover)]',
        )}
      >
        <span
          className="grid size-7 shrink-0 place-items-center rounded-full text-[10.5px] font-bold text-[#0a0e16]"
          style={{ background: item.hue }}
        >
          {item.token[0]}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[12.5px] font-semibold">{item.token}</span>
          <span className="block truncate text-[11px] text-[var(--s-ink-3)]">
            {thesis ? 'гипотеза' : fmt(basePrice[item.token] ?? 0.01)}
          </span>
        </span>
        {!thesis && (
          <span className="text-right">
            <Sparkline token={item.token} down={isDown(delta)} width={44} />
            <span
              className={cn(
                'block text-[11.5px] font-medium',
                isDown(delta) ? 'text-[var(--s-down)]' : 'text-[var(--s-up)]',
              )}
            >
              {delta}
            </span>
          </span>
        )}
      </button>
    );
  };
  return (
    <aside aria-label="Список наблюдения" className={cn(tile, 'flex h-full min-h-0 flex-col')}>
      <div className="flex items-center justify-between px-4 pt-4 pb-2">
        <h2 className="text-[13.5px] font-semibold">Отслеживаю</h2>
        <span className="rounded-full bg-[var(--s-raised)] px-2 py-0.5 text-[11px] text-[var(--s-ink-2)]">
          {tokens.length}
        </span>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-2">
        {tokens.map((item) => row(item))}
        <h2 className="px-3 pt-5 pb-2 text-[13.5px] font-semibold">Гипотезы</h2>
        {theses.map((item) => row(item, true))}
      </div>
      <div className="m-2 rounded-2xl bg-[var(--s-raised)] p-3.5">
        <div className="text-[12.5px] font-semibold">Сигнал недели</div>
        <p className="mt-1 text-[11.5px] leading-snug text-[var(--s-ink-3)]">
          LICHEN: объём +240% при ликвидности $41K. Проверить до входа.
        </p>
      </div>
    </aside>
  );
}

function BottomPanel({ item, focus }: { item: Item; focus: number | null }) {
  const [tab, setTab] = useState<'trades' | 'holders' | 'signals'>('trades');
  const trades = useMemo(() => {
    const random = seeded(item.token + 'tape');
    const price = basePrice[item.token] ?? 0.01;
    return Array.from({ length: 30 }, (_, index) => {
      const buy = random() > 0.45;
      const wallet = Math.floor(random() * 0xffffff)
        .toString(16)
        .padStart(6, '0');
      return {
        time: `14:${String(59 - index * 2).padStart(2, '0')}`,
        buy,
        price: price * (1 + (random() - 0.5) * 0.02),
        sol: (random() ** 2 * 40 + 0.2).toFixed(2),
        wallet: `${wallet.slice(0, 3)}…${wallet.slice(-2)}`,
      };
    });
  }, [item.token]);
  const holders = [11.2, 6.8, 5.1, 3.9, 3.1, 2.4, 1.9, 1.6, 1.2, 0.9];

  return (
    <section
      aria-label="Детали"
      className={cn(tile, 'flex h-[230px] shrink-0 flex-col overflow-hidden')}
    >
      <div className="flex h-12 shrink-0 items-center gap-1 px-3">
        <Pill on={tab === 'trades'} onClick={() => setTab('trades')}>
          Сделки
        </Pill>
        <Pill on={tab === 'holders'} onClick={() => setTab('holders')}>
          Держатели
        </Pill>
        <Pill on={tab === 'signals'} onClick={() => setTab('signals')}>
          Аргументы
        </Pill>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-4 text-[12px]">
        {tab === 'trades' && (
          <table className="w-full">
            <thead className="sticky top-0 bg-[var(--s-panel)] text-left text-[11.5px] text-[var(--s-ink-3)]">
              <tr>
                <th className="py-1.5 font-normal">Время</th>
                <th className="font-normal">Сторона</th>
                <th className="text-right font-normal">Цена</th>
                <th className="text-right font-normal">SOL</th>
                <th className="pl-8 font-normal">Кошелёк</th>
              </tr>
            </thead>
            <tbody>
              {trades.map((trade, index) => (
                <tr key={index} className="hover:bg-[var(--s-hover)]">
                  <td className="py-1 text-[var(--s-ink-3)]">{trade.time}</td>
                  <td>
                    <span
                      className={cn(
                        'rounded-full px-2 py-px text-[11px] font-medium',
                        trade.buy
                          ? 'bg-[rgb(46_189_133/0.13)] text-[var(--s-up)]'
                          : 'bg-[rgb(246_70_93/0.13)] text-[var(--s-down)]',
                      )}
                    >
                      {trade.buy ? 'Покупка' : 'Продажа'}
                    </span>
                  </td>
                  <td className="text-right">{fmt(trade.price)}</td>
                  <td className="text-right font-medium">{trade.sol}</td>
                  <td className="mono pl-8 text-[var(--s-ink-2)]">{trade.wallet}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {tab === 'holders' && (
          <ul className="grid gap-2 py-2">
            {holders.map((share, index) => {
              const flagged = index === 0;
              return (
                <li key={index} className="flex items-center gap-3">
                  <span
                    className={cn(
                      'mono w-16',
                      flagged ? 'wing-text font-semibold' : 'text-[var(--s-ink-2)]',
                    )}
                  >
                    {flagged
                      ? '7xQ…f2'
                      : `${(index * 2741 + 4096).toString(16).slice(0, 3)}…${index}a`}
                  </span>
                  <span className="h-2 flex-1 rounded-full bg-[var(--s-raised)]">
                    <span
                      className={cn(
                        'block h-full rounded-full',
                        flagged ? 'wing-bar' : 'bg-[var(--s-ink-3)]',
                      )}
                      style={{
                        width: `${(share / 12) * 100}%`,
                        opacity: flagged && focus === 2 ? 1 : flagged ? 0.85 : 0.55,
                      }}
                    />
                  </span>
                  <span className="w-12 text-right">{share}%</span>
                </li>
              );
            })}
          </ul>
        )}
        {tab === 'signals' && (
          <ul className="py-1">
            {item.evidence.map((entry) => (
              <li key={entry.text} className="flex items-center gap-4 py-1.5">
                <span
                  className={cn(
                    'w-20 shrink-0 rounded-full px-2 py-px text-center text-[11px] font-medium',
                    entry.verdict === 'supports'
                      ? 'bg-[rgb(46_189_133/0.13)] text-[var(--s-up)]'
                      : entry.verdict === 'contradicts'
                        ? 'bg-[rgb(246_70_93/0.13)] text-[var(--s-down)]'
                        : 'bg-[rgb(240_185_11/0.13)] text-[var(--s-warn)]',
                  )}
                >
                  {entry.verdict === 'supports'
                    ? 'За'
                    : entry.verdict === 'contradicts'
                      ? 'Против'
                      : 'Открыто'}
                </span>
                <span className="flex-1">{entry.text}</span>
                <span className="mono text-[11.5px] text-[var(--s-ink-3)]">{entry.source}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ app */

export function StudioApp() {
  const [tabs, setTabs] = useState(['SIG-142', 'SIG-141', 'SIG-139']);
  const [active, setActive] = useState('SIG-142');
  const [revealed, setRevealed] = useState(0);
  const [showMarks, setShowMarks] = useState(true);
  const [focus, setFocus] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [frame, setFrame] = useState('1ч');
  const item = items.find((entry) => entry.id === active) ?? tokens[0];
  const data = useMemo(() => makeCandles(item.token), [item.token]);
  const marks = useMemo(() => makeMarks(data), [data]);
  const visible = showMarks ? marks.slice(0, revealed) : [];
  const delta = deltaOf(item);

  const open = (id: string) => {
    setTabs((value) => (value.includes(id) ? value : [...value, id]));
    setActive(id);
    setRevealed(0);
  };
  const close = (id: string) => {
    const next = tabs.filter((tab) => tab !== id);
    if (!next.length) return;
    setTabs(next);
    if (active === id) open(next[next.length - 1]);
  };

  return (
    <div className="studio flex h-dvh flex-col gap-2 overflow-hidden p-2">
      {/* top bar */}
      <header className="drag flex h-12 shrink-0 items-center gap-3 px-2">
        <span className="flex items-center gap-2.5 pr-3">
          <span className="grid size-8 place-items-center rounded-xl bg-[var(--s-raised)]">
            <ButterflyMark size={16} />
          </span>
          <span className="text-[14px] font-semibold tracking-[-0.015em]">Morpho Studio</span>
        </span>
        <nav className="no-drag hidden items-center gap-1 rounded-full border border-[var(--s-line)] bg-[var(--s-panel)] p-1 md:flex">
          <Pill on onClick={() => undefined}>
            Рынок
          </Pill>
          <Pill on={false} onClick={() => undefined}>
            Гипотезы
          </Pill>
          <Pill on={false} onClick={() => undefined}>
            Агенты
          </Pill>
        </nav>
        <label className="no-drag mx-auto hidden h-9 w-[min(380px,32vw)] items-center gap-2 rounded-full border border-[var(--s-line)] bg-[var(--s-panel)] px-4 text-[var(--s-ink-3)] lg:flex">
          <Search size={14} />
          <input
            placeholder="Токен, кошелёк или команда"
            aria-label="Поиск"
            className="min-w-0 flex-1 bg-transparent text-[12.5px] text-[var(--s-ink)] outline-none placeholder:text-[var(--s-ink-3)]"
          />
          <kbd className="rounded-md bg-[var(--s-raised)] px-1.5 text-[10.5px]">Ctrl K</kbd>
        </label>
        <span className="no-drag ml-auto flex items-center gap-2">
          <span className="flex h-9 items-center gap-2 rounded-full border border-[var(--s-line)] bg-[var(--s-panel)] px-3.5 text-[11.5px] text-[var(--s-ink-2)]">
            <span className="live-dot size-1.5 rounded-full bg-[var(--s-up)]" />
            Solana, слот 287 441 902
          </span>
          <span className="flex h-9 items-center rounded-full border border-[rgb(240_185_11/0.3)] px-3.5 text-[11.5px] text-[var(--s-warn)]">
            Демо-данные
          </span>
          <span className="grid size-9 place-items-center rounded-full border border-[var(--s-line)] bg-[var(--s-panel)] text-[var(--s-ink-2)]">
            <Bell size={15} />
          </span>
        </span>
      </header>

      <div className="grid min-h-0 flex-1 gap-2 lg:grid-cols-[256px_minmax(0,1fr)_392px]">
        <div className="hidden min-h-0 lg:block">
          <Watchlist active={active} onOpen={open} />
        </div>

        <main className="flex min-h-0 min-w-0 flex-col gap-2">
          {/* hero: the token, centred */}
          <section className={cn(tile, 'relative shrink-0 overflow-hidden')}>
            <div aria-hidden="true" className="hero-glow pointer-events-none absolute inset-0" />
            <img
              src={artwork.wingLeft}
              alt=""
              aria-hidden="true"
              className="hero-wing pointer-events-none absolute top-1/2 left-[6%] h-[150%] -translate-y-1/2 -rotate-12"
            />
            <img
              src={artwork.wingRight}
              alt=""
              aria-hidden="true"
              className="hero-wing pointer-events-none absolute top-1/2 right-[6%] h-[150%] -translate-y-1/2 rotate-12"
            />

            <div
              role="tablist"
              aria-label="Открытые токены"
              className="relative flex items-center gap-1 px-3 pt-3"
            >
              {tabs.map((id) => {
                const tab = items.find((entry) => entry.id === id)!;
                const on = active === id;
                return (
                  <div
                    key={id}
                    className={cn(
                      'group flex h-8 items-center gap-1 rounded-full pr-1 pl-3 text-[12px] transition-colors',
                      on
                        ? 'bg-[var(--s-raised)] text-[var(--s-ink)] shadow-[inset_0_0_0_1px_var(--s-line-2)]'
                        : 'text-[var(--s-ink-3)] hover:text-[var(--s-ink-2)]',
                    )}
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={on}
                      onClick={() => open(id)}
                      className="flex items-center gap-2 font-medium"
                    >
                      <span className="size-2 rounded-full" style={{ background: tab.hue }} />
                      {tab.token}
                    </button>
                    <button
                      type="button"
                      aria-label={`Закрыть ${tab.token}`}
                      onClick={() => close(id)}
                      className="grid size-6 place-items-center rounded-full opacity-0 group-hover:opacity-100 hover:bg-[var(--s-hover)] focus-visible:opacity-100"
                    >
                      <X size={11} />
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="relative px-6 pt-2 pb-5 text-center">
              <div className="text-[13px] text-[var(--s-ink-2)]">
                <span className="font-semibold text-[var(--s-ink)]">{item.token}</span> / SOL,
                условный токен
              </div>
              <div className="mt-1.5 flex items-center justify-center gap-3">
                <span className="text-[52px] leading-none font-semibold tracking-[-0.04em]">
                  {fmt(basePrice[item.token] ?? 0.01)}
                </span>
                <span
                  className={cn(
                    'rounded-full px-2.5 py-1 text-[13px] font-semibold',
                    isDown(delta)
                      ? 'bg-[rgb(246_70_93/0.16)] text-[var(--s-down)]'
                      : 'bg-[rgb(46_189_133/0.16)] text-[var(--s-up)]',
                  )}
                >
                  {delta} за 24 ч
                </span>
              </div>
              <dl className="mx-auto mt-5 grid max-w-[760px] grid-cols-2 gap-2 md:grid-cols-4">
                {item.metrics.map((metric) => (
                  <div
                    key={metric.label}
                    className="rounded-2xl border border-[var(--s-line)] bg-[rgb(17_23_35/0.75)] px-4 py-3 text-left backdrop-blur"
                  >
                    <dt className="text-[11.5px] text-[var(--s-ink-3)]">{metric.label}</dt>
                    <dd className="mt-1 flex items-baseline gap-2">
                      <span className="text-[19px] font-semibold tracking-[-0.02em]">
                        {metric.value}
                      </span>
                      {metric.delta && (
                        <span
                          className={cn(
                            'text-[11.5px] font-medium',
                            isDown(metric.delta) ? 'text-[var(--s-down)]' : 'text-[var(--s-up)]',
                          )}
                        >
                          {metric.delta}
                        </span>
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>

          {/* chart */}
          <section className={cn(tile, 'flex min-h-[320px] flex-1 flex-col overflow-hidden')}>
            <div className="flex h-12 shrink-0 items-center gap-1 px-3">
              {['15м', '1ч', '4ч', '1д'].map((value) => (
                <Pill key={value} on={frame === value} onClick={() => setFrame(value)}>
                  {value}
                </Pill>
              ))}
              <button
                type="button"
                aria-pressed={showMarks}
                onClick={() => setShowMarks(!showMarks)}
                className="ml-auto flex h-8 items-center gap-2.5 rounded-full border border-[var(--s-line)] pr-3 pl-2 text-[12px] text-[var(--s-ink-2)] hover:bg-[var(--s-hover)]"
              >
                <span
                  className={cn(
                    'relative h-4 w-7 rounded-full transition-colors',
                    showMarks ? 'wing-bar' : 'bg-[var(--s-line-2)]',
                  )}
                >
                  <span
                    className={cn(
                      'absolute top-0.5 size-3 rounded-full bg-white transition-[left]',
                      showMarks ? 'left-3.5' : 'left-0.5',
                    )}
                  />
                </span>
                Пометки агента
                <span className="rounded-full bg-[var(--s-raised)] px-1.5 text-[11px]">
                  {revealed}
                </span>
              </button>
            </div>
            <Chart data={data} marks={visible} focus={focus} onFocus={setFocus} />
          </section>

          <BottomPanel item={item} focus={focus} />
        </main>

        <div className="hidden min-h-0 lg:block">
          <Agent
            key={item.id}
            item={item}
            marks={marks}
            revealed={revealed}
            focus={focus}
            onFocus={setFocus}
            onReveal={setRevealed}
            onBusy={setBusy}
          />
        </div>
      </div>

      <footer className="flex h-5 shrink-0 items-center gap-5 px-3 text-[11px] text-[var(--s-ink-3)]">
        <span className="flex items-center gap-1.5">
          <span className="size-1.5 rounded-full bg-[var(--s-up)]" />
          Подключено
        </span>
        <span>Задержка 42 мс</span>
        <span className={busy ? 'wing-text' : ''}>
          {busy ? 'Агент анализирует' : 'Агент свободен'}
        </span>
        <span className="ml-auto">
          {item.token}/SOL, {frame}
        </span>
        <span>UTC 14:59</span>
      </footer>
    </div>
  );
}

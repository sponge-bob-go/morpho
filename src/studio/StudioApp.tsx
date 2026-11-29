import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties, PointerEvent } from 'react';
import {
  CandlestickChart,
  Check,
  ChevronRight,
  Lightbulb,
  Radar,
  Search,
  Settings,
  Sparkles,
  Wallet,
  X,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { Item } from '../workspace/data';
import { items } from '../workspace/data';
import { seeded } from '../workspace/botany';
import { ButterflyMark } from '../workspace/components/ui';
import { cn } from '../lib/cn';
import { isWindowsShell } from '../workspace/platform';

/*
 * Morpho Studio — a code editor for markets. Tokens live in the explorer like files,
 * open as tabs, and the chart is the editor. The agent works in the panel on the
 * right; when it analyses, a scan line reads the chart and leaves numbered marks in
 * the structural blue of a morpho wing. Every token, price and wallet is illustrative.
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
type Step =
  | { kind: 'ask'; text: string }
  | { kind: 'tool'; name: string; args: string; ms: number }
  | { kind: 'finding'; mark: number }
  | { kind: 'verdict'; text: string; confidence: number };

const N = 96;
const basePrice: Record<string, number> = {
  FERN: 0.04213,
  MOSS: 0.01874,
  GROVE: 0.00931,
  LICHEN: 0.00312,
  SPORE: 0.01126,
};
const tokens = items.filter((item) => item.view === 'signals');
const theses = items.filter((item) => item.view === 'theses');
const panel = 'liquid rounded-[14px]';

/* ------------------------------------------------------------------ data */

function makeCandles(token: string): Candle[] {
  const random = seeded(token + 'candles');
  const out: Candle[] = [];
  let price = 1;
  for (let i = 0; i < N; i++) {
    let drift = 0.002;
    if (i >= 44 && i < 56) drift = 0.012;
    if (i >= 56 && i < 68) drift = 0.03;
    if (i >= 68 && i < 79) drift = -0.02;
    if (i >= 79 && i < 88) drift = -0.002;
    if (i >= 88) drift = 0.01;
    const o = price;
    const c = o * (1 + drift + (random() - 0.5) * 0.028);
    const h = Math.max(o, c) * (1 + random() * 0.011);
    const l = Math.min(o, c) * (1 - random() * 0.011);
    const v =
      0.35 +
      random() * 0.5 +
      (i >= 56 && i < 68 ? 2 + random() * 1.6 : 0) +
      (i >= 79 && i < 88 ? 0.7 + random() * 0.5 : 0);
    out.push({ o, h, l, c, v });
    price = c;
  }
  // A falling token plays the same story backwards, so its chart agrees with its numbers.
  const story = isFalling(token) ? out.reverse().map((d) => ({ ...d, o: d.c, c: d.o })) : out;
  const scale = (basePrice[token] ?? 0.01) / story[story.length - 1].c;
  return story.map((d) => ({
    o: d.o * scale,
    h: d.h * scale,
    l: d.l * scale,
    c: d.c * scale,
    v: d.v,
  }));
}

function makeMarks(data: Candle[], falling: boolean): Mark[] {
  const marks = baseMarks(data);
  if (!falling) return marks;
  // Mirror the marks with the story; the wallet leaves instead of entering.
  return marks.map((mark) => {
    if (mark.kind === 'level') return mark;
    const from = N - 1 - mark.to;
    const to = N - 1 - mark.from;
    if (mark.kind !== 'point') return { ...mark, from, to };
    return {
      ...mark,
      from,
      to,
      price: data[from].l,
      title: 'Выход 7xQ…f2',
      detail: 'Один кошелёк продал 182 SOL за 40 минут до обвала.',
    };
  });
}

function baseMarks(data: Candle[]): Mark[] {
  const support = Math.min(...data.slice(76, 94).map((d) => d.l));
  return [
    {
      id: 1,
      kind: 'zone',
      from: 56,
      to: 67,
      price: 0,
      title: 'Объём ×4 без глубины',
      detail: 'Объём вырос в четыре раза, а ликвидность пула почти не изменилась.',
    },
    {
      id: 2,
      kind: 'point',
      from: 57,
      to: 57,
      price: data[57].l,
      title: 'Вход 7xQ…f2',
      detail: 'Один кошелёк купил на 182 SOL за 40 минут до разгона.',
    },
    {
      id: 3,
      kind: 'zone',
      from: 79,
      to: 87,
      price: 0,
      title: 'Раздача топ-10',
      detail: 'Крупные держатели продают в рост: их доля упала с 44% до 38%.',
    },
    {
      id: 4,
      kind: 'level',
      from: 74,
      to: N - 1,
      price: support,
      title: `Опора ${fmt(support)}`,
      detail: 'Цена трижды отскочила от этого уровня, здесь есть покупатели.',
    },
  ];
}

function plan(token: string, question: string): Step[] {
  return [
    { kind: 'ask', text: question },
    { kind: 'tool', name: 'candles', args: `${token} 1h 96`, ms: 212 },
    { kind: 'tool', name: 'pool.depth', args: token, ms: 348 },
    { kind: 'finding', mark: 1 },
    { kind: 'tool', name: 'wallets.flow', args: `${token} top 10`, ms: 611 },
    { kind: 'finding', mark: 2 },
    { kind: 'finding', mark: 3 },
    { kind: 'tool', name: 'levels', args: `${token} 1h`, ms: 154 },
    { kind: 'finding', mark: 4 },
    {
      kind: 'verdict',
      text: 'Рост держится на одном кошельке и на раздаче крупных держателей. Новый спрос пока не доказан.',
      confidence: 38,
    },
  ];
}

function fmt(value: number) {
  return value < 0.01 ? value.toFixed(5) : value.toFixed(4);
}
const hourLabel = (index: number) =>
  `${String((((14 - (N - 1 - index)) % 24) + 24) % 24).padStart(2, '0')}:00`;
const deltaOf = (item: Item) => item.metrics[0]?.delta ?? '';
const isFalling = (token: string) =>
  isDown(deltaOf(tokens.find((entry) => entry.token === token) ?? tokens[0]));
const isDown = (delta: string) => delta.startsWith('−') || delta.startsWith('-');
const byId = (id: string) => items.find((entry) => entry.id === id) ?? tokens[0];

function niceTicks(min: number, max: number, count: number) {
  const raw = (max - min) / count;
  const power = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * power).find((s) => s >= raw) ?? raw;
  const ticks: number[] = [];
  for (let t = Math.ceil(min / step) * step; t <= max; t += step) ticks.push(t);
  return ticks;
}

/* ------------------------------------------------------------------ chart */

function Chart({
  data,
  marks,
  focus,
  onFocus,
  scan,
  frame,
  onFrame,
}: {
  data: Candle[];
  marks: Mark[];
  focus: number | null;
  onFocus: (id: number | null) => void;
  scan: { key: number; ms: number } | null;
  frame: string;
  onFrame: (frame: string) => void;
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

  const axisW = 68;
  const timeH = 26;
  const top = 58;
  const plotW = Math.max(100, size.w - axisW);
  const plotH = Math.max(160, size.h - timeH);
  const volH = Math.min(70, plotH * 0.16);
  const priceBottom = plotH - volH - 10;
  const max = Math.max(...data.map((d) => d.h)) * 1.01;
  const min = Math.min(...data.map((d) => d.l)) * 0.99;
  const step = plotW / data.length;
  const x = (index: number) => (index + 0.5) * step;
  const y = (price: number) => top + ((max - price) / (max - min)) * (priceBottom - top);
  const priceAt = (py: number) => max - ((py - top) / (priceBottom - top)) * (max - min);
  const vMax = Math.max(...data.map((d) => d.v));
  const last = data[data.length - 1];
  const body = Math.max(2, step * 0.56);
  const hover = cursor ? Math.max(0, Math.min(data.length - 1, Math.floor(cursor.x / step))) : null;
  const hovered = hover === null ? null : data[hover];
  const lastUp = last.c >= last.o;

  const move = (event: PointerEvent<SVGSVGElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const px = event.clientX - rect.left;
    const py = event.clientY - rect.top;
    setCursor(px > plotW || py > plotH ? null : { x: px, y: py });
  };

  return (
    <div ref={box} className="relative min-h-0 flex-1 overflow-hidden">
      {/* floating control layer: the only glass on the page besides the tooltip */}
      <div className="glass absolute top-3 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1 rounded-full p-1 text-[12px]">
        {['15м', '1ч', '4ч', '1д'].map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={frame === value}
            onClick={() => onFrame(value)}
            className={cn(
              'h-7 rounded-full px-3 transition-colors',
              frame === value
                ? 'bg-[var(--ink)] font-medium text-[var(--canvas)]'
                : 'text-[var(--ink-2)] hover:text-[var(--ink)]',
            )}
          >
            {value}
          </button>
        ))}
        <span className="mx-1 h-4 w-px bg-[var(--line-2)]" />
        <span className="flex h-7 items-center gap-2 px-2.5 text-[var(--ink-2)]">
          <span
            className={cn(
              'size-1.5 rounded-full',
              marks.length ? 'structural' : 'bg-[var(--ink-3)]',
            )}
          />
          {marks.length ? `Меток агента: ${marks.length}` : 'Меток нет'}
        </span>
      </div>

      <svg
        width={size.w}
        height={size.h}
        onPointerMove={move}
        onPointerLeave={() => setCursor(null)}
        className="block select-none"
        role="img"
        aria-label="Демонстрационный свечной график за 96 часов"
      >
        <defs>
          <linearGradient id="structural" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#3f78ff" />
            <stop offset="0.5" stopColor="#46d2ff" />
            <stop offset="1" stopColor="#8a74ff" />
          </linearGradient>
          <linearGradient id="zone-fill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#4a86ff" stopOpacity="0.14" />
            <stop offset="1" stopColor="#4a86ff" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {/* recessive frame: solid hairlines, labels in the third ink */}
        {niceTicks(min, max, 5).map((tick) => (
          <g key={tick}>
            <line x1={0} x2={plotW} y1={y(tick)} y2={y(tick)} stroke="var(--line)" />
            <text x={plotW + 12} y={y(tick) + 4} fill="var(--ink-3)" fontSize={11}>
              {fmt(tick)}
            </text>
          </g>
        ))}
        {data.map((_, index) =>
          index % 12 === 6 ? (
            <text
              key={index}
              x={x(index)}
              y={plotH + 18}
              fill="var(--ink-3)"
              fontSize={11}
              textAnchor="middle"
            >
              {hourLabel(index)}
            </text>
          ) : null,
        )}
        <line x1={0} x2={plotW} y1={plotH} y2={plotH} stroke="var(--line-2)" />

        {/* agent zones behind the price */}
        {marks
          .filter((mark) => mark.kind === 'zone')
          .map((mark) => {
            const lit = focus === mark.id;
            return (
              <g
                key={mark.id}
                className="mark-in"
                onPointerEnter={() => onFocus(mark.id)}
                onPointerLeave={() => onFocus(null)}
              >
                <rect
                  x={mark.from * step}
                  y={top - 18}
                  width={(mark.to - mark.from + 1) * step}
                  height={plotH - top + 18}
                  fill="url(#zone-fill)"
                  opacity={lit ? 1 : 0.6}
                />
                <rect
                  x={mark.from * step}
                  y={top - 18}
                  width={(mark.to - mark.from + 1) * step}
                  height={1.5}
                  fill="url(#structural)"
                />
              </g>
            );
          })}

        {/* volume: neutral, recessive */}
        {data.map((d, index) => {
          const h = (d.v / vMax) * volH;
          return (
            <rect
              key={index}
              x={x(index) - body / 2}
              y={plotH - h}
              width={body}
              height={h}
              rx={1}
              fill="var(--ink-3)"
              opacity={hover === index ? 0.75 : 0.32}
            />
          );
        })}

        {data.map((d, index) => {
          const color = d.c >= d.o ? 'var(--up)' : 'var(--down)';
          return (
            <g key={index} opacity={hover === null || hover === index ? 1 : 0.8}>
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

        {/* agent levels, points and labels above the price */}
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
                  stroke="url(#structural)"
                  strokeWidth={lit ? 2 : 1.25}
                  strokeDasharray="5 4"
                />
                <Badge x={x(mark.from)} y={ly + 20} mark={mark} lit={lit} />
              </g>
            );
          }
          if (mark.kind === 'point') {
            const px = x(mark.from);
            const py = y(mark.price) + 12;
            return (
              <g key={mark.id} className="mark-in" {...handlers}>
                <circle
                  cx={px}
                  cy={py}
                  r={lit ? 6 : 4.5}
                  fill="var(--surface)"
                  stroke="url(#structural)"
                  strokeWidth={2}
                />
                <line
                  x1={px}
                  x2={px}
                  y1={py + 6}
                  y2={py + 22}
                  stroke="#46d2ff"
                  strokeOpacity={0.5}
                />
                <Badge x={px - 12} y={py + 35} mark={mark} lit={lit} />
              </g>
            );
          }
          return (
            <g key={`label-${mark.id}`} className="mark-in" {...handlers}>
              <Badge x={mark.from * step + 6} y={top - 2} mark={mark} lit={lit} />
            </g>
          );
        })}

        <line
          x1={0}
          x2={plotW}
          y1={y(last.c)}
          y2={y(last.c)}
          stroke={lastUp ? 'var(--up)' : 'var(--down)'}
          strokeOpacity={0.5}
        />
        <rect
          x={plotW + 4}
          y={y(last.c) - 10}
          width={60}
          height={20}
          rx={4}
          fill={lastUp ? 'var(--up)' : 'var(--down)'}
        />
        <text
          x={plotW + 34}
          y={y(last.c) + 4}
          fill="var(--canvas)"
          fontSize={11}
          fontWeight={650}
          textAnchor="middle"
        >
          {fmt(last.c)}
        </text>

        {cursor && hover !== null && (
          <g pointerEvents="none">
            <line x1={x(hover)} x2={x(hover)} y1={0} y2={plotH} stroke="var(--line-2)" />
            {cursor.y < priceBottom && cursor.y > top && (
              <>
                <line x1={0} x2={plotW} y1={cursor.y} y2={cursor.y} stroke="var(--line-2)" />
                <rect
                  x={plotW + 4}
                  y={cursor.y - 10}
                  width={60}
                  height={20}
                  rx={4}
                  fill="var(--raised)"
                  stroke="var(--line-2)"
                />
                <text
                  x={plotW + 34}
                  y={cursor.y + 4}
                  fill="var(--ink)"
                  fontSize={11}
                  textAnchor="middle"
                >
                  {fmt(priceAt(cursor.y))}
                </text>
              </>
            )}
            <rect
              x={x(hover) - 26}
              y={plotH + 4}
              width={52}
              height={19}
              rx={4}
              fill="var(--raised)"
              stroke="var(--line-2)"
            />
            <text x={x(hover)} y={plotH + 17.5} fill="var(--ink)" fontSize={11} textAnchor="middle">
              {hourLabel(hover)}
            </text>
          </g>
        )}
      </svg>

      {scan && (
        <div
          key={scan.key}
          className="scan"
          style={{ '--scan-duration': `${scan.ms}ms`, '--scan-to': `${plotW}px` } as CSSProperties}
        />
      )}

      {hovered && hover !== null && cursor && (
        <div
          className="glass pointer-events-none absolute z-10 w-[164px] rounded-[10px] p-3 text-[12px]"
          style={{
            left: x(hover) + 186 > plotW ? x(hover) - 178 : x(hover) + 14,
            top: Math.min(priceBottom - 110, Math.max(top, cursor.y - 50)),
          }}
        >
          <div className="flex justify-between text-[var(--ink-3)]">
            <span>{hourLabel(hover)}</span>
            <span className={hovered.c >= hovered.o ? 'text-[var(--up)]' : 'text-[var(--down)]'}>
              {hovered.c >= hovered.o ? '+' : ''}
              {(((hovered.c - hovered.o) / hovered.o) * 100).toFixed(2)}%
            </span>
          </div>
          <div className="mt-0.5 text-[16px] font-semibold tracking-[-0.02em]">
            {fmt(hovered.c)}
          </div>
          <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 text-[11.5px]">
            {(
              [
                ['Открытие', fmt(hovered.o)],
                ['Максимум', fmt(hovered.h)],
                ['Минимум', fmt(hovered.l)],
                ['Объём', `${(hovered.v * 64).toFixed(1)}K`],
              ] as const
            ).map(([label, value]) => (
              <div key={label} className="contents">
                <dt className="text-[var(--ink-3)]">{label}</dt>
                <dd className="text-right">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </div>
  );
}

function Badge({ x, y, mark, lit }: { x: number; y: number; mark: Mark; lit: boolean }) {
  const width = 32 + mark.title.length * 6.4;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect
        x={0}
        y={-12}
        width={width}
        height={24}
        rx={12}
        fill="var(--raised)"
        stroke={lit ? 'url(#structural)' : 'var(--line-2)'}
        strokeWidth={lit ? 1.5 : 1}
      />
      <circle cx={12} cy={0} r={8} fill="url(#structural)" />
      <text
        x={12}
        y={3.8}
        fill="var(--blue-ink)"
        fontSize={10.5}
        fontWeight={700}
        textAnchor="middle"
      >
        {mark.id}
      </text>
      <text x={26} y={4} fill="var(--ink)" fontSize={11.5} fontWeight={500}>
        {mark.title}
      </text>
    </g>
  );
}

/* ------------------------------------------------------------------ explorer */

function Sparkline({ token, down }: { token: string; down: boolean }) {
  const points = useMemo(() => {
    const random = seeded(token + 'spark');
    const trend = down ? -0.012 : 0.012;
    let value = 1;
    const data = Array.from({ length: 36 }, () => (value *= 1 + trend + (random() - 0.5) * 0.06));
    const lo = Math.min(...data);
    const hi = Math.max(...data);
    return data.map((v, i) => [(i / 35) * 40, 15 - ((v - lo) / (hi - lo)) * 12] as const);
  }, [token, down]);
  const end = points[points.length - 1];
  return (
    <svg width={44} height={18} aria-hidden="true" className="shrink-0 overflow-visible">
      <polyline
        points={points.map((p) => p.join(',')).join(' ')}
        fill="none"
        stroke="var(--ink-3)"
        strokeWidth={1.2}
        strokeLinejoin="round"
      />
      <circle cx={end[0]} cy={end[1]} r={2} fill={down ? 'var(--down)' : 'var(--up)'} />
    </svg>
  );
}

function Explorer({ active, onOpen }: { active: string; onOpen: (id: string) => void }) {
  const row = (item: Item, thesis = false) => {
    const delta = deltaOf(item);
    const on = active === item.id;
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => onOpen(item.id)}
        aria-current={on ? 'true' : undefined}
        className={cn(
          'relative flex h-[38px] w-full items-center gap-2.5 rounded-[8px] px-2.5 text-left transition-colors',
          on ? 'bg-[var(--raised)]' : 'hover:bg-[var(--hover)]',
        )}
      >
        {on && <span className="structural absolute top-2 bottom-2 -left-2 w-[3px] rounded-r" />}
        <span className="size-[7px] shrink-0 rounded-full" style={{ background: item.hue }} />
        <span className="min-w-0 flex-1">
          <span className={cn('block text-[12.5px] font-medium', !on && 'text-[var(--ink-2)]')}>
            {item.token}
            <span className="text-[var(--ink-3)]">{thesis ? '.thesis' : ''}</span>
          </span>
        </span>
        {!thesis && (
          <>
            <Sparkline token={item.token} down={isDown(delta)} />
            <span
              className={cn(
                'w-12 text-right text-[11.5px]',
                isDown(delta) ? 'text-[var(--down)]' : 'text-[var(--up)]',
              )}
            >
              {delta}
            </span>
          </>
        )}
      </button>
    );
  };
  return (
    <aside aria-label="Проводник" className={cn(panel, 'flex h-full min-h-0 flex-col')}>
      <div className="flex h-10 shrink-0 items-center px-4 text-[12px] font-medium text-[var(--ink-2)]">
        Проводник
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-2">
        <div className="px-2.5 pt-1 pb-1.5 text-[11.5px] text-[var(--ink-3)]">Отслеживаю</div>
        {tokens.map((item) => row(item))}
        <div className="px-2.5 pt-4 pb-1.5 text-[11.5px] text-[var(--ink-3)]">Гипотезы</div>
        {theses.map((item) => row(item, true))}
      </div>
    </aside>
  );
}

/* ------------------------------------------------------------------ bottom panel */

function BottomPanel({
  item,
  revealed,
  marks,
  focus,
  onFocus,
}: {
  item: Item;
  revealed: number;
  marks: Mark[];
  focus: number | null;
  onFocus: (id: number | null) => void;
}) {
  const [tab, setTab] = useState<'trades' | 'holders' | 'findings'>('trades');
  const flagged = revealed >= 2;
  const trades = useMemo(() => {
    const random = seeded(item.token + 'tape');
    const price = basePrice[item.token] ?? 0.01;
    return Array.from({ length: 24 }, (_, index) => {
      const wallet = Math.floor(random() * 0xffffff)
        .toString(16)
        .padStart(6, '0');
      return {
        time: `14:${String(58 - index * 2).padStart(2, '0')}`,
        buy: random() > 0.42,
        price: price * (1 + (random() - 0.5) * 0.02),
        sol: random() ** 2 * 40 + 0.2,
        wallet: index === 3 ? '7xQ…f2' : `${wallet.slice(0, 3)}…${wallet.slice(-2)}`,
      };
    });
  }, [item.token]);
  const maxSol = Math.max(...trades.map((t) => t.sol));
  const holders = [11.2, 6.8, 5.1, 3.9, 3.1, 2.4, 1.9, 1.6, 1.2, 0.9];

  return (
    <section
      aria-label="Нижняя панель"
      className={cn(panel, 'flex h-[232px] shrink-0 flex-col overflow-hidden')}
    >
      <div
        role="tablist"
        className="flex h-10 shrink-0 items-stretch gap-5 border-b border-[var(--line)] px-4 text-[12px]"
      >
        {(
          [
            ['trades', 'Сделки'],
            ['holders', 'Держатели'],
            ['findings', `Находки агента${revealed ? ` ${revealed}` : ''}`],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={cn(
              'relative',
              tab === id ? 'text-[var(--ink)]' : 'text-[var(--ink-3)] hover:text-[var(--ink-2)]',
            )}
          >
            {label}
            {tab === id && <span className="absolute inset-x-0 -bottom-px h-px bg-[var(--ink)]" />}
          </button>
        ))}
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-4 text-[12px]">
        {tab === 'trades' && (
          <table className="w-full">
            <thead className="sticky top-0 bg-[rgb(22_21_19/0.7)] backdrop-blur-md text-left text-[11.5px] text-[var(--ink-3)]">
              <tr>
                <th className="py-2 font-normal">Время</th>
                <th className="font-normal">Кошелёк</th>
                <th className="font-normal">Сторона</th>
                <th className="w-[34%] font-normal">Размер, SOL</th>
                <th className="text-right font-normal">Цена</th>
              </tr>
            </thead>
            <tbody>
              {trades.map((trade, index) => {
                const marked = flagged && trade.wallet === '7xQ…f2';
                return (
                  <tr
                    key={index}
                    className={cn(
                      'h-7',
                      marked ? 'bg-[rgb(74_134_255/0.08)]' : 'hover:bg-[var(--hover)]',
                    )}
                  >
                    <td className="text-[var(--ink-3)]">{trade.time}</td>
                    <td
                      className={cn(
                        'mono text-[11.5px]',
                        marked ? 'structural-text font-semibold' : 'text-[var(--ink-2)]',
                      )}
                    >
                      {trade.wallet}
                    </td>
                    <td className={trade.buy ? 'text-[var(--up)]' : 'text-[var(--down)]'}>
                      {trade.buy ? 'Покупка' : 'Продажа'}
                    </td>
                    <td>
                      <span className="flex items-center gap-2.5">
                        <span className="h-1 flex-1 rounded-full bg-[var(--line)]">
                          <span
                            className="block h-full rounded-full bg-[var(--ink-3)]"
                            style={{ width: `${(trade.sol / maxSol) * 100}%` }}
                          />
                        </span>
                        <span className="w-11 text-right">{trade.sol.toFixed(2)}</span>
                      </span>
                    </td>
                    <td className="text-right">{fmt(trade.price)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
        {tab === 'holders' && (
          <ol className="grid gap-1.5 py-3">
            {holders.map((share, index) => {
              const marked = flagged && index === 0;
              return (
                <li key={index} className="flex h-6 items-center gap-3">
                  <span className="w-5 text-right text-[var(--ink-3)]">{index + 1}</span>
                  <span
                    className={cn(
                      'mono w-16 text-[11.5px]',
                      marked ? 'structural-text font-semibold' : 'text-[var(--ink-2)]',
                    )}
                  >
                    {index === 0
                      ? '7xQ…f2'
                      : `${(index * 2741 + 4096).toString(16).slice(0, 3)}…${index}a`}
                  </span>
                  <span className="h-1 flex-1 rounded-full bg-[var(--line)]">
                    <span
                      className={cn(
                        'block h-full rounded-full',
                        marked ? 'structural' : 'bg-[var(--ink-3)]',
                      )}
                      style={{ width: `${(share / 12) * 100}%` }}
                    />
                  </span>
                  <span className="w-12 text-right">{share}%</span>
                </li>
              );
            })}
          </ol>
        )}
        {tab === 'findings' &&
          (revealed === 0 ? (
            <p className="py-6 text-center text-[var(--ink-3)]">
              Находок пока нет. Нажмите «Разобрать», и агент отметит их на графике.
            </p>
          ) : (
            <ul className="py-2">
              {marks.slice(0, revealed).map((mark) => (
                <li
                  key={mark.id}
                  onPointerEnter={() => onFocus(mark.id)}
                  onPointerLeave={() => onFocus(null)}
                  className={cn(
                    'flex h-8 items-center gap-3 rounded-md px-2',
                    focus === mark.id && 'bg-[var(--hover)]',
                  )}
                >
                  <span className="structural grid size-5 place-items-center rounded-full text-[10.5px] font-bold">
                    {mark.id}
                  </span>
                  <span className="font-medium">{mark.title}</span>
                  <span className="truncate text-[var(--ink-3)]">{mark.detail}</span>
                </li>
              ))}
            </ul>
          ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ agent */

function Agent({
  item,
  steps,
  busy,
  marks,
  focus,
  onFocus,
  onRun,
}: {
  item: Item;
  steps: Step[];
  busy: boolean;
  marks: Mark[];
  focus: number | null;
  onFocus: (id: number | null) => void;
  onRun: (text: string) => void;
}) {
  const [input, setInput] = useState('');
  const scroll = useRef<HTMLDivElement>(null);
  useEffect(() => {
    scroll.current?.scrollTo({ top: scroll.current.scrollHeight, behavior: 'smooth' });
  }, [steps]);

  return (
    <aside aria-label="Агент" className={cn(panel, 'flex h-full min-h-0 flex-col overflow-hidden')}>
      <header className="flex h-10 shrink-0 items-center gap-2 border-b border-[var(--line)] px-4 text-[12px]">
        <span className="font-medium">Агент</span>
        <span className="mono text-[11px] text-[var(--ink-3)]">morpho-research</span>
        <span className="ml-auto flex items-center gap-1.5 text-[var(--ink-3)]">
          <span
            className={cn('size-1.5 rounded-full', busy ? 'structural pulse' : 'bg-[var(--up)]')}
          />
          {busy ? 'Читает график' : 'Готов'}
        </span>
      </header>

      <div ref={scroll} className="min-h-0 flex-1 overflow-y-auto px-4 py-4" aria-live="polite">
        {steps.length === 0 && (
          <div>
            <p className="text-[13px] leading-relaxed text-[var(--ink-2)]">
              Агент проверяет свечи, пул и кошельки {item.token} и отмечает всё, что нашёл, прямо на
              графике.
            </p>
            <ul className="mt-5 border-t border-[var(--line)]">
              {[
                [`Разбери ${item.token}`, 'полный разбор'],
                ['Кто стоит за объёмом?', 'крупные кошельки'],
                ['Где покупатели?', 'уровни'],
              ].map(([command, hint]) => (
                <li key={command}>
                  <button
                    type="button"
                    onClick={() => onRun(command)}
                    className="group flex h-10 w-full items-center gap-2 border-b border-[var(--line)] text-left"
                  >
                    <ChevronRight
                      size={13}
                      className="text-[var(--ink-3)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--blue-2)]"
                    />
                    <span className="text-[13px] group-hover:text-[var(--ink)]">{command}</span>
                    <span className="ml-auto text-[11.5px] text-[var(--ink-3)]">{hint}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        {steps.map((step, index) => {
          if (step.kind === 'ask')
            return (
              <div key={index} className="line-in mb-3 text-[13px] font-medium">
                <span className="structural-text mr-1.5">›</span>
                {step.text}
              </div>
            );
          if (step.kind === 'tool')
            return (
              <div
                key={index}
                className="line-in mono flex h-6 items-center gap-2 text-[11.5px] text-[var(--ink-3)]"
              >
                <Check size={12} className="shrink-0 text-[var(--up)]" />
                <span className="text-[var(--ink-2)]">{step.name}</span>
                <span className="truncate">{step.args}</span>
                <span className="ml-auto shrink-0">{step.ms}ms</span>
              </div>
            );
          if (step.kind === 'finding') {
            const mark = marks.find((m) => m.id === step.mark)!;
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
                  'line-in my-1.5 flex w-full gap-3 rounded-[10px] border p-3 text-left transition-colors',
                  lit
                    ? 'lit border-[rgb(74_134_255/0.5)] bg-[rgb(74_134_255/0.07)]'
                    : 'border-[var(--line)] bg-[var(--raised)]',
                )}
              >
                <span className="structural grid size-5 shrink-0 place-items-center rounded-full text-[10.5px] font-bold">
                  {mark.id}
                </span>
                <span>
                  <span className="block text-[13px] font-medium">{mark.title}</span>
                  <span className="mt-0.5 block text-[12px] leading-snug text-[var(--ink-2)]">
                    {mark.detail}
                  </span>
                </span>
              </button>
            );
          }
          return (
            <div key={index} className="line-in mt-5 border-t border-[var(--line)] pt-4">
              <div className="text-[11.5px] text-[var(--ink-3)]">Вывод</div>
              <p className="serif mt-1 text-[21px] leading-[1.25] italic">{step.text}</p>
              <p className="mt-2 text-[12.5px] text-[var(--ink-2)]">
                Ждать закрепления над опорой и проверить, кто покупает после 7xQ…f2.
              </p>
              <div className="mt-4 flex items-center gap-3 text-[11.5px] text-[var(--ink-3)]">
                <span className="flex gap-[3px]" aria-hidden="true">
                  {Array.from({ length: 10 }, (_, k) => (
                    <span
                      key={k}
                      className={cn(
                        'h-3 w-[5px] rounded-[1.5px]',
                        k < Math.round(step.confidence / 10) ? 'structural' : 'bg-[var(--line-2)]',
                      )}
                    />
                  ))}
                </span>
                Уверенность {step.confidence}%
              </div>
              <p className="mt-3 text-[11.5px] text-[var(--ochre)]">
                Демо: агент и рыночные данные не подключены.
              </p>
            </div>
          );
        })}
      </div>

      <form
        className="shrink-0 border-t border-[var(--line)] p-3"
        onSubmit={(event) => {
          event.preventDefault();
          onRun(input);
          setInput('');
        }}
      >
        <label className="flex h-10 items-center gap-2 rounded-[10px] border border-[var(--line-2)] bg-[rgb(0_0_0/0.25)] px-3 focus-within:border-[rgb(74_134_255/0.6)]">
          <span className="structural-text text-[15px] font-semibold">›</span>
          <input
            value={input}
            onChange={(event) => setInput(event.target.value)}
            disabled={busy}
            placeholder={busy ? 'Агент читает график' : `Спросите про ${item.token}`}
            aria-label="Сообщение агенту"
            className="min-w-0 flex-1 bg-transparent text-[13px] outline-none placeholder:text-[var(--ink-3)]"
          />
          <kbd className="rounded border border-[var(--line-2)] px-1.5 text-[10.5px] text-[var(--ink-3)]">
            Enter
          </kbd>
        </label>
      </form>
    </aside>
  );
}

/* ------------------------------------------------------------------ app */

const activity: { icon: LucideIcon; label: string }[] = [
  { icon: CandlestickChart, label: 'Рынок' },
  { icon: Radar, label: 'Сигналы' },
  { icon: Lightbulb, label: 'Гипотезы' },
  { icon: Wallet, label: 'Кошельки' },
];

export function StudioApp() {
  const [tabs, setTabs] = useState(['SIG-142', 'SIG-141', 'SIG-139']);
  const [active, setActive] = useState('SIG-142');
  const [frame, setFrame] = useState('1ч');
  const [focus, setFocus] = useState<number | null>(null);
  const [steps, setSteps] = useState<Step[]>([]);
  const [revealed, setRevealed] = useState(0);
  const [busy, setBusy] = useState(false);
  const [scan, setScan] = useState<{ key: number; ms: number } | null>(null);
  const timers = useRef<number[]>([]);
  const item = byId(active);
  const data = useMemo(() => makeCandles(item.token), [item.token]);
  const marks = useMemo(() => makeMarks(data, isFalling(item.token)), [data, item.token]);
  const delta = deltaOf(item);

  const reset = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setSteps([]);
    setRevealed(0);
    setBusy(false);
    setScan(null);
  };
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const open = (id: string) => {
    setTabs((value) => (value.includes(id) ? value : [...value, id]));
    if (id !== active) reset();
    setActive(id);
  };
  const close = (id: string) => {
    const next = tabs.filter((tab) => tab !== id);
    if (!next.length) return;
    setTabs(next);
    if (active === id) open(next[next.length - 1]);
  };

  const run = (raw: string) => {
    const text = raw.trim();
    if (!text || busy) return;
    const script = plan(item.token, text);
    let at = 0;
    let found = 0;
    let lastFinding = 0;
    const schedule = script.slice(1).map((step) => {
      at += step.kind === 'tool' ? step.ms + 300 : 620;
      if (step.kind === 'finding') lastFinding = at;
      return { step, at };
    });
    setSteps((value) => [...value, script[0]]);
    setRevealed(0);
    setBusy(true);
    setScan({ key: Date.now(), ms: lastFinding });
    schedule.forEach(({ step, at: when }, index) =>
      timers.current.push(
        window.setTimeout(() => {
          setSteps((value) => [...value, step]);
          if (step.kind === 'finding') setRevealed(++found);
          if (index === schedule.length - 1) setBusy(false);
        }, when),
      ),
    );
  };

  return (
    <div className="studio isolate flex h-dvh flex-col overflow-hidden">
      <div aria-hidden="true" className="studio-backdrop" />
      {/* title bar */}
      <header
        className={cn(
          'drag grid h-11 shrink-0 grid-cols-[1fr_auto_1fr] items-center px-4',
          isWindowsShell && 'pr-[150px]',
        )}
      >
        <span className="flex items-center gap-2.5">
          <ButterflyMark size={15} />
          <span className="text-[13px] font-semibold tracking-[-0.01em]">Morpho Studio</span>
        </span>
        <button
          type="button"
          className="no-drag flex h-7 w-[min(440px,40vw)] items-center gap-2 rounded-[8px] border border-[var(--line)] bg-[var(--surface)] px-3 text-[12px] text-[var(--ink-3)] hover:border-[var(--line-2)]"
        >
          <Search size={13} />
          Токен, кошелёк или команда
          <kbd className="ml-auto text-[10.5px]">Ctrl K</kbd>
        </button>
        <span className="flex items-center justify-end gap-2 text-[11.5px] text-[var(--ochre)]">
          <span className="size-1.5 rounded-full bg-[var(--ochre)]" />
          Демо-данные
        </span>
      </header>

      <div className="flex min-h-0 flex-1 gap-1.5 px-1.5">
        {/* activity bar */}
        <nav
          aria-label="Разделы"
          className="hidden w-11 shrink-0 flex-col items-center gap-1 pt-1 lg:flex"
        >
          {activity.map(({ icon: Icon, label }, index) => (
            <button
              key={label}
              type="button"
              aria-label={label}
              title={label}
              aria-current={index === 0 ? 'page' : undefined}
              className={cn(
                'relative grid size-9 place-items-center rounded-[8px] transition-colors',
                index === 0 ? 'text-[var(--ink)]' : 'text-[var(--ink-3)] hover:text-[var(--ink-2)]',
              )}
            >
              {index === 0 && (
                <span className="structural absolute top-2 bottom-2 -left-1.5 w-[2px] rounded-r" />
              )}
              <Icon size={18} strokeWidth={1.6} />
            </button>
          ))}
          <button
            type="button"
            aria-label="Настройки"
            className="mt-auto mb-2 grid size-9 place-items-center text-[var(--ink-3)] hover:text-[var(--ink-2)]"
          >
            <Settings size={18} strokeWidth={1.6} />
          </button>
        </nav>

        <div className="hidden w-[232px] shrink-0 lg:block">
          <Explorer active={active} onOpen={open} />
        </div>

        <main className="flex min-h-0 min-w-0 flex-1 flex-col gap-1.5">
          <section
            className={cn(
              'editor-glass rounded-[14px]',
              'flex min-h-0 flex-1 flex-col overflow-hidden',
            )}
          >
            {/* tabs */}
            <div
              role="tablist"
              aria-label="Открытые токены"
              className="flex h-10 shrink-0 items-stretch border-b border-[var(--line)] px-1.5"
            >
              {tabs.map((id) => {
                const tab = byId(id);
                const on = active === id;
                return (
                  <div
                    key={id}
                    className={cn(
                      'group relative flex items-center gap-1 pr-1 pl-3 text-[12.5px]',
                      on ? 'text-[var(--ink)]' : 'text-[var(--ink-3)] hover:text-[var(--ink-2)]',
                    )}
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={on}
                      onClick={() => open(id)}
                      className="flex items-center gap-2"
                    >
                      <span className="size-[7px] rounded-full" style={{ background: tab.hue }} />
                      <span>
                        {tab.token}
                        <span className="text-[var(--ink-3)]">
                          {tab.view === 'theses' ? '.thesis' : '/SOL'}
                        </span>
                      </span>
                    </button>
                    <button
                      type="button"
                      aria-label={`Закрыть ${tab.token}`}
                      onClick={() => close(id)}
                      className="grid size-5 place-items-center rounded opacity-0 group-hover:opacity-100 hover:bg-[var(--hover)] focus-visible:opacity-100"
                    >
                      <X size={11} />
                    </button>
                    {on && <span className="absolute inset-x-2 -bottom-px h-px bg-[var(--ink)]" />}
                  </div>
                );
              })}
              <div className="ml-auto flex items-center gap-3 pr-2">
                <span className="hidden items-center gap-1 text-[12px] text-[var(--ink-3)] xl:flex">
                  Рынок <ChevronRight size={12} /> Отслеживаю <ChevronRight size={12} />
                  <span className="text-[var(--ink-2)]">{item.token}/SOL</span>
                </span>
                <button
                  type="button"
                  onClick={() => run(`Разбери ${item.token}`)}
                  disabled={busy}
                  className="structural flex h-7 items-center gap-1.5 rounded-full px-3 text-[12px] font-semibold disabled:opacity-60"
                >
                  <Sparkles size={13} strokeWidth={2} />
                  {busy ? 'Агент читает' : 'Разобрать'}
                </button>
              </div>
            </div>

            {/* centred headline */}
            <div className="shrink-0 px-6 pt-6 pb-2 text-center">
              <div className="text-[12.5px] text-[var(--ink-3)]">
                <span className="font-medium text-[var(--ink-2)]">{item.token}</span> к SOL,
                последние 96 часов
              </div>
              <div className="mt-1.5 flex items-baseline justify-center gap-3">
                <span className="text-[56px] leading-none font-[560] tracking-[-0.045em]">
                  {fmt(basePrice[item.token] ?? 0.01)}
                </span>
                <span
                  className={cn(
                    'text-[16px] font-medium',
                    isDown(delta) ? 'text-[var(--down)]' : 'text-[var(--up)]',
                  )}
                >
                  {delta}
                </span>
              </div>
              <dl className="mt-4 inline-flex divide-x divide-[var(--line-2)]">
                {item.metrics.map((metric) => (
                  <div key={metric.label} className="px-6">
                    <dt className="text-[11.5px] text-[var(--ink-3)]">{metric.label}</dt>
                    <dd className="mt-0.5 text-[15px] font-medium">
                      {metric.value}
                      {metric.delta && (
                        <span
                          className={cn(
                            'ml-1.5 text-[11.5px] font-normal',
                            isDown(metric.delta) ? 'text-[var(--down)]' : 'text-[var(--up)]',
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

            <Chart
              data={data}
              marks={marks.slice(0, revealed)}
              focus={focus}
              onFocus={setFocus}
              scan={scan}
              frame={frame}
              onFrame={setFrame}
            />
          </section>

          <BottomPanel
            item={item}
            revealed={revealed}
            marks={marks}
            focus={focus}
            onFocus={setFocus}
          />
        </main>

        <div className="hidden w-[360px] shrink-0 lg:block">
          <Agent
            item={item}
            steps={steps}
            busy={busy}
            marks={marks}
            focus={focus}
            onFocus={setFocus}
            onRun={run}
          />
        </div>
      </div>

      {/* status bar */}
      <footer className="flex h-7 shrink-0 items-center gap-5 px-4 text-[11.5px] text-[var(--ink-3)]">
        <span className="flex items-center gap-1.5">
          <span className="size-1.5 rounded-full bg-[var(--up)]" />
          Solana
        </span>
        <span>Слот 287 441 902</span>
        <span className={busy ? 'structural-text' : ''}>
          {busy ? 'Агент читает график' : `Находок: ${revealed}`}
        </span>
        <span className="ml-auto">
          {item.token}/SOL, {frame}
        </span>
        <span>UTC 14:59</span>
      </footer>
    </div>
  );
}

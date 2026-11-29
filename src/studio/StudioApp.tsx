import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CandlestickChart,
  Check,
  ChevronRight,
  CornerDownLeft,
  Lightbulb,
  Radar,
  Search,
  Settings,
  Wallet,
  X,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { Item, Vitals } from '../workspace/data';
import { items } from '../workspace/data';
import { growPlant, seeded } from '../workspace/botany';
import { PlantSvg } from '../workspace/components/Meadow';
import { ButterflyMark } from '../workspace/components/ui';
import { cn } from '../lib/cn';
import { isWindowsShell } from '../workspace/platform';

/*
 * Morpho Studio — a code editor for markets.
 * The market is live: price ticks, the last candle forms, trades stream in. The agent is a
 * second cursor on the chart that leaves numbered marks where it found something, and the
 * «Расчёт» panel shows every check the algorithm runs: which data came in, the formula,
 * the threshold and what the result means. The plant grows from the same numbers.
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
type Signal = Item & { vitals: Vitals };
type PlantPart = 'roots' | 'stem' | 'leaves' | 'droop' | 'sway';
type CheckRow = {
  key: PlantPart;
  name: string;
  inputs: [string, string][];
  formula: string;
  result: string;
  threshold: string;
  pass: boolean;
  weight: number;
  points: number;
  meaning: string;
};
type Entry =
  | { kind: 'note'; time: string; text: string }
  | { kind: 'ask'; text: string }
  | { kind: 'tool'; name: string; args: string; result: string; ms: number }
  | { kind: 'finding'; mark: number }
  | { kind: 'verdict'; score: number; failed: string[]; falling: boolean };
type Trade = {
  id: number;
  time: string;
  buy: boolean;
  sol: number;
  price: number;
  wallet: string;
  fresh?: boolean;
};
type Command = { id: string; group: string; label: string; hint?: string; run: () => void };

const N = 96;
const basePrice: Record<string, number> = {
  FERN: 0.04213,
  MOSS: 0.01874,
  GROVE: 0.00931,
  LICHEN: 0.00312,
  SPORE: 0.01126,
};
const signals = items.filter(
  (item): item is Signal => item.view === 'signals' && Boolean(item.vitals),
);
const theses = items.filter((item) => item.view === 'theses');
const panel = 'liquid rounded-[14px]';

/* ------------------------------------------------------------------ helpers */

function fmt(value: number) {
  return value < 0.01 ? value.toFixed(5) : value.toFixed(4);
}
function parseNumber(text = '') {
  const clean = text
    .replace(/[\s $+]/g, '')
    .replace('−', '-')
    .replace(',', '.');
  const value = parseFloat(clean);
  if (Number.isNaN(value)) return 0;
  if (/M/.test(clean)) return value * 1e6;
  if (/K/.test(clean)) return value * 1e3;
  return value;
}
const isDown = (delta: string) => delta.startsWith('−') || delta.startsWith('-');
const deltaOf = (item: Item) => item.metrics[0]?.delta ?? '';
const signalFor = (token: string) => signals.find((entry) => entry.token === token) ?? signals[0];
const isFalling = (token: string) => isDown(deltaOf(signalFor(token)));
const byId = (id: string) => items.find((entry) => entry.id === id) ?? signals[0];
const hourLabel = (index: number) =>
  `${String((((14 - (N - 1 - index)) % 24) + 24) % 24).padStart(2, '0')}:00`;
const clock = (seconds: number) => {
  const total = 14 * 3600 + 59 * 60 + Math.round(seconds);
  const h = Math.floor(total / 3600) % 24;
  const m = Math.floor(total / 60) % 60;
  const s = total % 60;
  return [h, m, s].map((v) => String(v).padStart(2, '0')).join(':');
};
const wallet = (random: () => number) => {
  const hex = Math.floor(random() * 0xffffff)
    .toString(16)
    .padStart(6, '0');
  return `${hex.slice(0, 3)}…${hex.slice(-2)}`;
};

function niceTicks(min: number, max: number, count: number) {
  const raw = (max - min) / count;
  const power = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * power).find((s) => s >= raw) ?? raw;
  const ticks: number[] = [];
  for (let t = Math.ceil(min / step) * step; t <= max; t += step) ticks.push(t);
  return ticks;
}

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
  const support = Math.min(...data.slice(76, 94).map((d) => d.l));
  const marks: Mark[] = [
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
  if (!falling) return marks;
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

/** The five checks the algorithm runs, computed from the same numbers the screen shows. */
function runChecks(signal: Signal, data: Candle[]) {
  const [vol, liq, wallets, top] = signal.metrics;
  const volume = parseNumber(vol?.value);
  const liquidity = parseNumber(liq?.value);
  const volumeGrowth = parseNumber(vol?.delta);
  const liquidityGrowth = parseNumber(liq?.delta);
  const walletGrowth = parseNumber(wallets?.delta);
  const topShare = parseNumber(top?.value);
  const returns = data.slice(-24).map((d) => (d.c - d.o) / d.o);
  const mean = returns.reduce((a, b) => a + b, 0) / returns.length;
  const sigma = Math.sqrt(returns.reduce((a, r) => a + (r - mean) ** 2, 0) / returns.length) * 100;
  const depth = liquidity / volume;
  const gap = volumeGrowth - liquidityGrowth;

  const grade = (pass: boolean, part: number) => (pass ? 1 : Math.max(0, Math.min(1, part)) * 0.5);
  const rows: CheckRow[] = [
    {
      key: 'roots',
      name: 'Глубина пула',
      inputs: [
        ['pool.reserves', liq?.value ?? '—'],
        ['swaps.24h', vol?.value ?? '—'],
      ],
      formula: 'ликвидность ÷ объём',
      result: depth.toFixed(2),
      threshold: '≥ 0.50',
      pass: depth >= 0.5,
      weight: 30,
      points: 30 * grade(depth >= 0.5, depth / 0.5),
      meaning: `На $1 объёма приходится $${depth.toFixed(2)} ликвидности. ${
        depth >= 0.5
          ? 'Пул выдержит крупные сделки.'
          : 'Пул тонкий: одна крупная сделка сильно сдвинет цену.'
      }`,
    },
    {
      key: 'stem',
      name: 'Объём против пула',
      inputs: [
        ['swaps.24h Δ', vol?.delta ?? '—'],
        ['pool.reserves Δ', liq?.delta ?? '—'],
      ],
      formula: 'рост объёма − рост ликвидности',
      result: `${gap > 0 ? '+' : ''}${gap.toFixed(1)} п.п.`,
      threshold: '≤ 40 п.п.',
      pass: gap <= 40,
      weight: 15,
      points: 15 * grade(gap <= 40, 1 - (gap - 40) / 60),
      meaning:
        gap <= 40
          ? 'Пул растёт вместе со спросом.'
          : 'Объём обгоняет пул: похоже на разгон без новых денег.',
    },
    {
      key: 'leaves',
      name: 'Приток кошельков',
      inputs: [['wallets.new 24h', wallets?.delta ?? '—']],
      formula: 'прирост держателей за сутки',
      result: `${walletGrowth > 0 ? '+' : ''}${walletGrowth}%`,
      threshold: '≥ +15%',
      pass: walletGrowth >= 15,
      weight: 20,
      points: 20 * grade(walletGrowth >= 15, walletGrowth / 15),
      meaning: walletGrowth >= 15 ? 'Приходят новые покупатели.' : 'Новых участников почти нет.',
    },
    {
      key: 'droop',
      name: 'Концентрация',
      inputs: [['holders.snapshot', `топ-10 ${top?.value ?? '—'}`]],
      formula: 'доля 10 крупнейших кошельков',
      result: `${topShare}%`,
      threshold: '≤ 35%',
      pass: topShare <= 35,
      weight: 25,
      points: 25 * grade(topShare <= 35, 1 - (topShare - 35) / 30),
      meaning:
        topShare <= 35
          ? 'Предложение распределено, один продавец цену не обвалит.'
          : 'Несколько кошельков могут обвалить цену, если начнут продавать.',
    },
    {
      key: 'sway',
      name: 'Волатильность',
      inputs: [['candles 1h', '24 свечи']],
      formula: 'σ доходности часовых свечей',
      result: `${sigma.toFixed(2)}%`,
      threshold: '≤ 2.5%',
      pass: sigma <= 2.5,
      weight: 10,
      points: 10 * grade(sigma <= 2.5, 1 - (sigma - 2.5) / 3),
      meaning:
        sigma <= 2.5 ? 'Движение ровное, сигналы читаются.' : 'Цена дёргается, сигналы шумные.',
    },
  ];
  const score = Math.round(rows.reduce((sum, row) => sum + row.points, 0));
  return { rows, score, sigma, depth, topShare, walletGrowth };
}

function seedTrades(token: string): Trade[] {
  const random = seeded(token + 'tape');
  const price = basePrice[token] ?? 0.01;
  return Array.from({ length: 30 }, (_, index) => ({
    id: -index,
    time: clock(-index * 37),
    buy: random() > (isFalling(token) ? 0.6 : 0.42),
    price: price * (1 + (random() - 0.5) * 0.02),
    sol: random() ** 2 * 40 + 0.2,
    wallet: index === 3 ? '7xQ…f2' : wallet(random),
  }));
}

function notesFor(token: string, falling: boolean) {
  return falling
    ? [
        `${token}: продажи идут третий час подряд`,
        'Кошелёк 3b6…57 вывел 41 SOL из пула',
        'Покупатели держатся у 0.0110, объём низкий',
        `Ликвидность ${token} сократилась на 2% за 10 минут`,
      ]
    : [
        `${token}: 14 новых кошельков за 5 минут`,
        'Крупная покупка: 22.4 SOL, кошелёк 3b6…57',
        'Ликвидность пула не изменилась за час',
        'Объём за 10 минут ×2.1 к среднему',
        '7xQ…f2 снова покупает: 12 SOL',
      ];
}

/* ------------------------------------------------------------------ chart */

function Chart({
  data,
  marks,
  focus,
  onFocus,
  cursorAt,
  frame,
  onFrame,
  live,
}: {
  data: Candle[];
  marks: Mark[];
  focus: number | null;
  onFocus: (id: number | null) => void;
  cursorAt: { i: number; price: number; label: string } | null;
  frame: string;
  onFrame: (frame: string) => void;
  live: boolean;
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
  const top = 64;
  const plotW = Math.max(100, size.w - axisW);
  const plotH = Math.max(160, size.h - timeH);
  const volH = Math.min(60, plotH * 0.15);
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
        <span className="flex h-7 items-center gap-2 px-2 text-[var(--ink-2)]">
          <span
            className={cn(
              'size-1.5 rounded-full',
              live ? 'pulse bg-[var(--up)]' : 'bg-[var(--ink-3)]',
            )}
          />
          Живые свечи
        </span>
        <span className="flex h-7 items-center gap-2 px-2 text-[var(--ink-2)]">
          <span
            className={cn(
              'size-1.5 rounded-full',
              marks.length ? 'structural' : 'bg-[var(--ink-3)]',
            )}
          />
          Меток: {marks.length}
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

        {marks
          .filter((mark) => mark.kind === 'zone')
          .map((mark) => (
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
                opacity={focus === mark.id ? 1 : 0.6}
              />
              <rect
                x={mark.from * step}
                y={top - 18}
                width={(mark.to - mark.from + 1) * step}
                height={1.5}
                fill="url(#structural)"
              />
            </g>
          ))}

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
          const forming = index === data.length - 1;
          return (
            <g key={index} opacity={forming ? 0.85 : 1}>
              <line x1={x(index)} x2={x(index)} y1={y(d.h)} y2={y(d.l)} stroke={color} />
              <rect
                x={x(index) - body / 2}
                y={y(Math.max(d.o, d.c))}
                width={body}
                height={Math.max(1, Math.abs(y(d.o) - y(d.c)))}
                rx={1}
                fill={forming ? 'none' : color}
                stroke={forming ? color : 'none'}
              />
            </g>
          );
        })}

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

      {/* the agent's own cursor */}
      {cursorAt && (
        <div
          className="agent-cursor"
          style={{
            transform: `translate(${Math.min(plotW - 40, x(cursorAt.i))}px, ${Math.max(top, Math.min(priceBottom, y(cursorAt.price)))}px)`,
          }}
          aria-hidden="true"
        >
          <svg
            width="20"
            height="22"
            viewBox="0 0 20 22"
            className="drop-shadow-[0_2px_6px_rgb(0_0_0/0.6)]"
          >
            <defs>
              <linearGradient id="cursor-fill" x1="0" x2="1" y1="0" y2="1">
                <stop offset="0" stopColor="#3f78ff" />
                <stop offset="0.6" stopColor="#46d2ff" />
                <stop offset="1" stopColor="#8a74ff" />
              </linearGradient>
            </defs>
            <path
              d="M2 1.5 18 9.6l-6.9 1.9-3.3 6.6L2 1.5Z"
              fill="url(#cursor-fill)"
              stroke="#050913"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
          </svg>
          <span className="tag glass absolute top-5 left-4 flex items-center gap-1.5 rounded-full py-1 pr-2.5 pl-1.5 text-[11.5px] whitespace-nowrap">
            <span className="structural rounded-full px-1.5 text-[10.5px] font-semibold">
              Morpho
            </span>
            {cursorAt.label}
          </span>
        </div>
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
            <span>{hover === data.length - 1 ? 'формируется' : hourLabel(hover)}</span>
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
        <span
          className={cn('min-w-0 flex-1 text-[12.5px] font-medium', !on && 'text-[var(--ink-2)]')}
        >
          {item.token}
          <span className="text-[var(--ink-3)]">{thesis ? '.thesis' : ''}</span>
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
        {signals.map((item) => row(item))}
        <div className="px-2.5 pt-4 pb-1.5 text-[11.5px] text-[var(--ink-3)]">Гипотезы</div>
        {theses.map((item) => row(item, true))}
      </div>
      <div className="mx-3 mb-3 border-t border-[var(--line)] pt-3 text-[11.5px] leading-relaxed text-[var(--ink-3)]">
        Источники: узел Solana, пулы Raydium и Meteora, снимки держателей раз в 5 минут.
      </div>
    </aside>
  );
}

/* ------------------------------------------------------------------ bottom: tape + analysis */

function Tape({ trades, flagged }: { trades: Trade[]; flagged: boolean }) {
  const maxSol = Math.max(...trades.map((t) => t.sol));
  return (
    <section
      aria-label="Лента сделок"
      className={cn(panel, 'flex min-h-0 flex-col overflow-hidden')}
    >
      <header className="flex h-10 shrink-0 items-center gap-2 border-b border-[var(--line)] px-4 text-[12px]">
        <span className="font-medium">Лента сделок</span>
        <span className="mono text-[11px] text-[var(--ink-3)]">swaps.stream</span>
        <span className="ml-auto flex items-center gap-1.5 text-[var(--ink-3)]">
          <span className="pulse size-1.5 rounded-full bg-[var(--up)]" />
          поток
        </span>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto px-2 py-1 text-[12px]">
        {trades.map((trade) => {
          const marked = flagged && trade.wallet === '7xQ…f2';
          return (
            <div
              key={trade.id}
              className={cn(
                'grid h-7 grid-cols-[58px_16px_1fr_52px_58px] items-center gap-2 rounded-md px-2',
                trade.fresh && 'row-new',
                marked && 'bg-[rgb(74_134_255/0.08)]',
              )}
            >
              <span className="text-[var(--ink-3)]">{trade.time}</span>
              {trade.buy ? (
                <ArrowUp size={12} className="text-[var(--up)]" />
              ) : (
                <ArrowDown size={12} className="text-[var(--down)]" />
              )}
              <span className="h-1 rounded-full bg-[var(--line)]">
                <span
                  className={cn(
                    'block h-full rounded-full',
                    trade.buy ? 'bg-[var(--up)]' : 'bg-[var(--down)]',
                  )}
                  style={{ width: `${(trade.sol / maxSol) * 100}%`, opacity: 0.55 }}
                />
              </span>
              <span className="text-right">{trade.sol.toFixed(2)}</span>
              <span
                className={cn(
                  'mono text-right text-[11px]',
                  marked ? 'structural-text font-semibold' : 'text-[var(--ink-2)]',
                )}
              >
                {trade.wallet}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}

const plantLegend: { key: PlantPart; part: string; metric: string }[] = [
  { key: 'stem', part: 'Стебель', metric: 'рост объёма' },
  { key: 'roots', part: 'Корни', metric: 'глубина пула' },
  { key: 'leaves', part: 'Листья', metric: 'новые кошельки' },
  { key: 'droop', part: 'Поникание', metric: 'концентрация' },
  { key: 'sway', part: 'Качание', metric: 'волатильность' },
];

function Analysis({
  signal,
  checks,
  score,
  tab,
  onTab,
  marks,
  revealed,
  focus,
  onFocus,
}: {
  signal: Signal;
  checks: CheckRow[];
  score: number;
  tab: 'calc' | 'holders' | 'findings';
  onTab: (tab: 'calc' | 'holders' | 'findings') => void;
  marks: Mark[];
  revealed: number;
  focus: number | null;
  onFocus: (id: number | null) => void;
}) {
  const [part, setPart] = useState<PlantPart | null>(null);
  const plant = useMemo(() => growPlant(signal), [signal]);
  const holders = [11.2, 6.8, 5.1, 3.9, 3.1, 2.4, 1.9, 1.6, 1.2, 0.9];
  const flagged = revealed >= 2;

  return (
    <section aria-label="Расчёт" className={cn(panel, 'flex min-h-0 flex-col overflow-hidden')}>
      <div
        role="tablist"
        className="flex h-10 shrink-0 items-stretch gap-5 border-b border-[var(--line)] px-4 text-[12px]"
      >
        {(
          [
            ['calc', 'Как считает алгоритм'],
            ['holders', 'Держатели'],
            ['findings', `Находки агента${revealed ? ` ${revealed}` : ''}`],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => onTab(id)}
            className={cn(
              'relative',
              tab === id ? 'text-[var(--ink)]' : 'text-[var(--ink-3)] hover:text-[var(--ink-2)]',
            )}
          >
            {label}
            {tab === id && <span className="absolute inset-x-0 -bottom-px h-px bg-[var(--ink)]" />}
          </button>
        ))}
        <span className="ml-auto flex items-center gap-2 text-[var(--ink-3)]">
          Оценка спроса
          <span
            className={cn(
              'text-[13px] font-semibold',
              score >= 70
                ? 'text-[var(--up)]'
                : score >= 45
                  ? 'text-[var(--ochre)]'
                  : 'text-[var(--down)]',
            )}
          >
            {score}
          </span>
          из 100
        </span>
      </div>

      {tab === 'calc' && (
        <div className="grid min-h-0 flex-1 grid-cols-[140px_minmax(0,1fr)]">
          {/* plant grown from the same numbers */}
          <div className="flex min-h-0 flex-col overflow-y-auto border-r border-[var(--line)] px-3 pt-2 pb-3">
            <svg width={0} height={0} className="absolute" aria-hidden="true">
              <defs>
                <linearGradient id="meadow-soil" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0" stopColor="var(--plant-soil)" />
                  <stop offset="1" stopColor="var(--plant-soil)" stopOpacity="0" />
                </linearGradient>
              </defs>
            </svg>
            <div className="mx-auto w-[52px]">
              <PlantSvg item={signal} plant={plant} perched={false} />
            </div>
            <ul className="mt-2 grid gap-0.5 text-[11px]">
              {plantLegend.map((entry) => (
                <li
                  key={entry.key}
                  className={cn(
                    'flex items-baseline gap-1.5 rounded px-1 py-px leading-tight transition-colors',
                    part === entry.key
                      ? 'bg-[rgb(74_134_255/0.14)] text-[var(--ink)]'
                      : 'text-[var(--ink-3)]',
                  )}
                >
                  <span className="font-medium">{entry.part}</span>
                  <span className="truncate opacity-75">{entry.metric}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* the checks: one row each — verdict, data in, formula, result against threshold, meaning */}
          <ul className="min-h-0 overflow-y-auto">
            {checks.map((row) => (
              <li
                key={row.key}
                onPointerEnter={() => setPart(row.key)}
                onPointerLeave={() => setPart(null)}
                className="border-b border-[var(--line)] px-4 py-2.5 text-[12px] last:border-0 hover:bg-[var(--hover)]"
              >
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      'grid size-4 shrink-0 place-items-center rounded-full text-[10px] font-bold',
                      row.pass
                        ? 'bg-[rgb(108_194_138/0.18)] text-[var(--up)]'
                        : 'bg-[rgb(229_128_106/0.18)] text-[var(--down)]',
                    )}
                    aria-label={row.pass ? 'пройдена' : 'не пройдена'}
                  >
                    {row.pass ? '✓' : '✕'}
                  </span>
                  <span className="font-medium whitespace-nowrap">{row.name}</span>
                  <span className="min-w-0 truncate text-[var(--ink-3)]">= {row.formula}</span>
                  <span className="ml-auto flex items-baseline gap-3 whitespace-nowrap">
                    <span
                      className={cn(
                        'text-[13px] font-semibold',
                        row.pass ? 'text-[var(--up)]' : 'text-[var(--down)]',
                      )}
                    >
                      {row.result}
                    </span>
                    <span className="text-[var(--ink-3)]">порог {row.threshold}</span>
                    <span className="w-14 text-right">
                      +{Math.round(row.points)}
                      <span className="text-[var(--ink-3)]"> из {row.weight}</span>
                    </span>
                  </span>
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 pl-6">
                  {row.inputs.map(([source, value]) => (
                    <span
                      key={source}
                      className="inline-flex items-center gap-1.5 rounded-md bg-[rgb(0_0_0/0.22)] px-1.5 py-0.5"
                    >
                      <span className="mono text-[10.5px] text-[var(--ink-3)]">{source}</span>
                      <span>{value}</span>
                    </span>
                  ))}
                  <span className="text-[11.5px] text-[var(--ink-2)]">{row.meaning}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {tab === 'holders' && (
        <ol className="grid min-h-0 flex-1 content-start gap-1.5 overflow-y-auto px-4 py-3 text-[12px]">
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
          <p className="px-4 py-6 text-center text-[12.5px] text-[var(--ink-3)]">
            Находок пока нет. Нажмите «Разобрать» или Ctrl K, и агент пройдёт по графику.
          </p>
        ) : (
          <ul className="min-h-0 flex-1 overflow-y-auto px-2 py-2 text-[12px]">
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
    </section>
  );
}

/* ------------------------------------------------------------------ agent */

function Agent({
  token,
  entries,
  busy,
  marks,
  focus,
  onFocus,
  onRun,
}: {
  token: string;
  entries: Entry[];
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
  }, [entries]);

  return (
    <aside aria-label="Агент" className={cn(panel, 'flex h-full min-h-0 flex-col overflow-hidden')}>
      <header className="flex h-10 shrink-0 items-center gap-2 border-b border-[var(--line)] px-4 text-[12px]">
        <span className="font-medium">Агент</span>
        <span className="mono text-[11px] text-[var(--ink-3)]">morpho-research</span>
        <span className="ml-auto flex items-center gap-1.5 text-[var(--ink-3)]">
          <span
            className={cn('size-1.5 rounded-full', busy ? 'structural pulse' : 'bg-[var(--up)]')}
          />
          {busy ? 'Ведёт разбор' : 'Наблюдает'}
        </span>
      </header>

      <div ref={scroll} className="min-h-0 flex-1 overflow-y-auto px-4 py-3" aria-live="polite">
        {entries.map((entry, index) => {
          if (entry.kind === 'note')
            return (
              <div key={index} className="line-in flex gap-2.5 py-1 text-[12px]">
                <span className="mono shrink-0 pt-px text-[10.5px] text-[var(--ink-3)]">
                  {entry.time}
                </span>
                <span className="text-[var(--ink-2)]">{entry.text}</span>
              </div>
            );
          if (entry.kind === 'ask')
            return (
              <div
                key={index}
                className="line-in mt-4 mb-2 border-t border-[var(--line)] pt-3 text-[13px] font-medium"
              >
                <span className="structural-text mr-1.5">›</span>
                {entry.text}
              </div>
            );
          if (entry.kind === 'tool')
            return (
              <div key={index} className="line-in mono py-1 text-[11.5px]">
                <div className="flex items-center gap-2 text-[var(--ink-3)]">
                  <Check size={12} className="shrink-0 text-[var(--up)]" />
                  <span className="text-[var(--ink-2)]">{entry.name}</span>
                  <span className="truncate">{entry.args}</span>
                  <span className="ml-auto shrink-0">{entry.ms}ms</span>
                </div>
                <div className="pl-5 text-[var(--ink-3)]">→ {entry.result}</div>
              </div>
            );
          if (entry.kind === 'finding') {
            const mark = marks.find((m) => m.id === entry.mark)!;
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
          const confirmed = entry.score >= 70;
          return (
            <div
              key={index}
              className="line-in mt-3 rounded-[10px] border border-[var(--line-2)] bg-[var(--raised)] p-3.5"
            >
              <div className="flex items-baseline justify-between">
                <span className="text-[13.5px] font-semibold">
                  {entry.falling
                    ? 'Падение не случайное'
                    : confirmed
                      ? 'Спрос подтверждается'
                      : 'Новый спрос не доказан'}
                </span>
                <span className="text-[12px] text-[var(--ink-3)]">
                  <span className="font-semibold text-[var(--ink)]">{entry.score}</span> из 100
                </span>
              </div>
              <div className="mt-2 flex h-1.5 overflow-hidden rounded-full bg-[var(--line-2)]">
                <span className="structural block h-full" style={{ width: `${entry.score}%` }} />
              </div>
              {entry.failed.length > 0 && (
                <p className="mt-2.5 text-[12.5px] leading-snug text-[var(--ink-2)]">
                  Не прошли проверки: {entry.failed.join(', ')}. Подробности в панели «Как считает
                  алгоритм».
                </p>
              )}
              <p className="mt-1.5 text-[12.5px] leading-snug">
                {entry.falling
                  ? 'Продаёт крупный держатель, покупатели появляются только у опоры. Ждать, пока продажи иссякнут.'
                  : 'Рост держится на одном кошельке и раздаче крупных держателей. Ждать закрепления над опорой.'}
              </p>
              <p className="mt-2 text-[11.5px] text-[var(--ochre)]">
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
            placeholder={busy ? 'Агент ведёт разбор' : `Спросите про ${token}`}
            aria-label="Сообщение агенту"
            className="min-w-0 flex-1 bg-transparent text-[13px] outline-none placeholder:text-[var(--ink-3)]"
          />
          <CornerDownLeft size={13} className="text-[var(--ink-3)]" />
        </label>
        <div className="mt-2 flex gap-3 px-1 text-[11px] text-[var(--ink-3)]">
          {['/разбор', '/кошельки', '/уровни'].map((command) => (
            <button
              key={command}
              type="button"
              disabled={busy}
              onClick={() => onRun(command)}
              className="mono hover:text-[var(--ink-2)]"
            >
              {command}
            </button>
          ))}
        </div>
      </form>
    </aside>
  );
}

/* ------------------------------------------------------------------ command palette */

function Palette({ commands, onClose }: { commands: Command[]; onClose: () => void }) {
  const [query, setQuery] = useState('');
  const [index, setIndex] = useState(0);
  const list = commands.filter((command) =>
    `${command.group} ${command.label}`.toLowerCase().includes(query.trim().toLowerCase()),
  );
  const pick = (command?: Command) => {
    if (!command) return;
    onClose();
    command.run();
  };
  let lastGroup = '';
  return (
    <div
      className="palette-backdrop fixed inset-0 z-50 flex justify-center pt-[14vh]"
      onPointerDown={onClose}
    >
      <div
        role="dialog"
        aria-label="Команды"
        onPointerDown={(event) => event.stopPropagation()}
        className="palette-panel glass h-fit max-h-[60vh] w-[min(560px,92vw)] overflow-hidden rounded-[14px]"
      >
        <div className="flex h-12 items-center gap-3 border-b border-[var(--line-2)] px-4">
          <Search size={15} className="text-[var(--ink-3)]" />
          <input
            autoFocus
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setIndex(0);
            }}
            onKeyDown={(event) => {
              if (event.key === 'ArrowDown') {
                event.preventDefault();
                setIndex((i) => Math.min(list.length - 1, i + 1));
              } else if (event.key === 'ArrowUp') {
                event.preventDefault();
                setIndex((i) => Math.max(0, i - 1));
              } else if (event.key === 'Enter') pick(list[index]);
              else if (event.key === 'Escape') onClose();
            }}
            placeholder="Токен, действие или вопрос агенту"
            aria-label="Поиск команды"
            className="min-w-0 flex-1 bg-transparent text-[14px] outline-none placeholder:text-[var(--ink-3)]"
          />
          <kbd className="rounded border border-[var(--line-2)] px-1.5 text-[10.5px] text-[var(--ink-3)]">
            Esc
          </kbd>
        </div>
        <div className="max-h-[calc(60vh-48px)] overflow-y-auto p-1.5" role="listbox">
          {list.length === 0 && (
            <button
              type="button"
              onClick={() => pick({ id: 'ask', group: '', label: query, run: () => undefined })}
              className="w-full px-3 py-3 text-left text-[13px] text-[var(--ink-2)]"
            >
              Ничего не найдено.
            </button>
          )}
          {list.map((command, i) => {
            const header = command.group !== lastGroup;
            lastGroup = command.group;
            return (
              <div key={command.id}>
                {header && (
                  <div className="px-3 pt-2.5 pb-1 text-[11px] text-[var(--ink-3)]">
                    {command.group}
                  </div>
                )}
                <button
                  type="button"
                  role="option"
                  aria-selected={i === index}
                  onPointerEnter={() => setIndex(i)}
                  onClick={() => pick(command)}
                  className={cn(
                    'flex h-9 w-full items-center gap-3 rounded-[8px] px-3 text-left text-[13px]',
                    i === index && 'bg-[rgb(255_250_240/0.08)]',
                  )}
                >
                  {command.label}
                  {command.hint && (
                    <span className="ml-auto text-[11.5px] text-[var(--ink-3)]">
                      {command.hint}
                    </span>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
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
  const [entries, setEntries] = useState<Entry[]>([]);
  const [revealed, setRevealed] = useState(0);
  const [busy, setBusy] = useState(false);
  const [agentAt, setAgentAt] = useState<{ i: number; price: number; label: string } | null>(null);
  const [tab, setTab] = useState<'calc' | 'holders' | 'findings'>('calc');
  const [palette, setPalette] = useState(false);
  const [tick, setTick] = useState(0);
  const [live, setLive] = useState<{ c: number; h: number; l: number; dir: 'up' | 'down' | null }>({
    c: 0,
    h: 0,
    l: 0,
    dir: null,
  });
  const [trades, setTrades] = useState<Trade[]>([]);
  const timers = useRef<number[]>([]);

  const item = byId(active);
  const signal = signalFor(item.token);
  const falling = isFalling(item.token);
  const base = useMemo(() => makeCandles(item.token), [item.token]);
  const marks = useMemo(() => makeMarks(base, falling), [base, falling]);
  const lastBase = base[base.length - 1];
  const data = useMemo(() => {
    if (!live.c) return base;
    const next = base.slice();
    next[next.length - 1] = {
      ...lastBase,
      c: live.c,
      h: Math.max(lastBase.h, live.h),
      l: Math.min(lastBase.l, live.l),
    };
    return next;
  }, [base, lastBase, live]);
  const {
    rows: checks,
    score,
    sigma,
    depth,
    topShare,
    walletGrowth,
  } = useMemo(() => runChecks(signal, base), [signal, base]);
  const price = live.c || lastBase.c;
  const dayChange = deltaOf(signal);

  /* reset everything that belongs to one token */
  useEffect(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setEntries([
      {
        kind: 'note',
        time: clock(0),
        text: `Слежу за ${item.token}: свечи, пул и кошельки обновляются в реальном времени.`,
      },
    ]);
    setRevealed(0);
    setBusy(false);
    setAgentAt(null);
    setTrades(seedTrades(item.token));
    setLive({ c: lastBase.c, h: lastBase.h, l: lastBase.l, dir: null });
  }, [item.token, lastBase]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  /* the live market: price ticks, the candle forms, trades stream in */
  useEffect(() => {
    const id = window.setInterval(() => setTick((t) => t + 1), 1400);
    return () => clearInterval(id);
  }, []);
  useEffect(() => {
    if (!tick) return;
    const drift = falling ? -0.0006 : 0.0006;
    setLive((prev) => {
      const anchor = lastBase.c;
      const c = Math.min(
        anchor * 1.03,
        Math.max(anchor * 0.97, prev.c * (1 + drift + (Math.random() - 0.5) * 0.006)),
      );
      return {
        c,
        h: Math.max(prev.h, c),
        l: Math.min(prev.l, c),
        dir: c >= prev.c ? 'up' : 'down',
      };
    });
    if (tick % 2 === 0 || Math.random() > 0.5) {
      setTrades((prev) => [
        {
          id: tick,
          time: clock(tick * 1.4),
          buy: Math.random() > (falling ? 0.6 : 0.42),
          price: price * (1 + (Math.random() - 0.5) * 0.004),
          sol: Math.random() ** 2 * 40 + 0.2,
          wallet: wallet(Math.random),
          fresh: true,
        },
        ...prev.slice(0, 39).map((t) => ({ ...t, fresh: false })),
      ]);
    }
    if (tick % 6 === 0 && !busy) {
      const notes = notesFor(item.token, falling);
      setEntries((prev) => {
        const count = prev.filter((e) => e.kind === 'note').length;
        if (count > notes.length) return prev;
        return [
          ...prev,
          { kind: 'note', time: clock(tick * 1.4), text: notes[(count - 1) % notes.length] },
        ];
      });
    }
  }, [tick]);

  const open = (id: string) => {
    setTabs((value) => (value.includes(id) ? value : [...value, id]));
    setActive(id);
  };
  const close = (id: string) => {
    const next = tabs.filter((t) => t !== id);
    if (!next.length) return;
    setTabs(next);
    if (active === id) open(next[next.length - 1]);
  };

  /* the agent walks the chart with its own cursor and leaves marks */
  const run = (raw: string) => {
    const text = raw.trim();
    if (!text || busy) return;
    const [m1, m2, m3, m4] = marks;
    const mid = (mark: Mark) => Math.round((mark.from + mark.to) / 2);
    const failed = checks.filter((row) => !row.pass).map((row) => row.name.toLowerCase());
    type Beat = {
      at: number;
      entry?: Entry;
      cursor?: { i: number; price: number; label: string } | null;
      reveal?: number;
    };
    const beats: Beat[] = [
      {
        at: 0,
        entry: { kind: 'ask', text },
        cursor: { i: 8, price: base[8].h, label: 'читаю свечи' },
      },
      { at: 900, cursor: { i: 40, price: base[40].h, label: 'считаю волатильность' } },
      {
        at: 1500,
        entry: {
          kind: 'tool',
          name: 'candles',
          args: `${item.token} 1h 96`,
          result: `96 свечей, σ ${sigma.toFixed(2)}% за час`,
          ms: 212,
        },
        cursor: {
          i: mid(m1),
          price: Math.max(...base.slice(m1.from, m1.to + 1).map((d) => d.h)),
          label: 'сверяю объём с пулом',
        },
      },
      {
        at: 2500,
        entry: {
          kind: 'tool',
          name: 'pool.depth',
          args: item.token,
          result: `ликвидность ${signal.metrics[1]?.value}, глубина ${depth.toFixed(2)}`,
          ms: 348,
        },
      },
      { at: 3000, entry: { kind: 'finding', mark: 1 }, reveal: 1 },
      { at: 3400, cursor: { i: m2.from, price: m2.price, label: 'смотрю, кто покупал' } },
      {
        at: 4300,
        entry: {
          kind: 'tool',
          name: 'wallets.flow',
          args: `${item.token} top 10`,
          result: `кошельки ${walletGrowth > 0 ? '+' : ''}${walletGrowth}%, топ-10 ${topShare}%`,
          ms: 611,
        },
      },
      { at: 4700, entry: { kind: 'finding', mark: 2 }, reveal: 2 },
      {
        at: 5100,
        cursor: {
          i: mid(m3),
          price: Math.max(...base.slice(m3.from, m3.to + 1).map((d) => d.h)),
          label: 'проверяю крупных держателей',
        },
      },
      { at: 6000, entry: { kind: 'finding', mark: 3 }, reveal: 3 },
      { at: 6400, cursor: { i: N - 10, price: m4.price, label: 'ищу уровни' } },
      {
        at: 7200,
        entry: {
          kind: 'tool',
          name: 'levels',
          args: `${item.token} 1h`,
          result: `опора ${fmt(m4.price)}, 3 касания`,
          ms: 154,
        },
      },
      { at: 7500, entry: { kind: 'finding', mark: 4 }, reveal: 4 },
      {
        at: 8100,
        entry: {
          kind: 'tool',
          name: 'score',
          args: '5 проверок',
          result: `оценка ${score} из 100`,
          ms: 9,
        },
      },
      { at: 8600, entry: { kind: 'verdict', score, failed, falling }, cursor: null },
    ];
    setRevealed(0);
    setBusy(true);
    beats.forEach((beat, index) =>
      timers.current.push(
        window.setTimeout(() => {
          if (beat.entry) setEntries((prev) => [...prev, beat.entry!]);
          if (beat.cursor !== undefined) setAgentAt(beat.cursor);
          if (beat.reveal) setRevealed(beat.reveal);
          if (index === beats.length - 1) setBusy(false);
        }, beat.at),
      ),
    );
  };

  const commands: Command[] = [
    ...signals.map((s) => ({
      id: `open-${s.id}`,
      group: 'Токены',
      label: `Открыть ${s.token}/SOL`,
      hint: deltaOf(s),
      run: () => open(s.id),
    })),
    {
      id: 'analyze',
      group: 'Агент',
      label: `Разобрать ${item.token}`,
      hint: 'курсор агента пройдёт по графику',
      run: () => run(`Разбери ${item.token}`),
    },
    {
      id: 'wallets',
      group: 'Агент',
      label: 'Кто стоит за объёмом?',
      run: () => run('Кто стоит за объёмом?'),
    },
    { id: 'calc', group: 'Панели', label: 'Показать расчёт алгоритма', run: () => setTab('calc') },
    { id: 'holders', group: 'Панели', label: 'Показать держателей', run: () => setTab('holders') },
    {
      id: 'findings',
      group: 'Панели',
      label: 'Показать находки агента',
      run: () => setTab('findings'),
    },
    ...['15м', '1ч', '4ч', '1д'].map((value) => ({
      id: `tf-${value}`,
      group: 'Таймфрейм',
      label: `Таймфрейм ${value}`,
      run: () => setFrame(value),
    })),
  ];

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (
        (event.ctrlKey || event.metaKey) &&
        (event.key.toLowerCase() === 'k' || event.key.toLowerCase() === 'л')
      ) {
        event.preventDefault();
        setPalette((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className="studio isolate flex h-dvh flex-col overflow-hidden">
      <div aria-hidden="true" className="studio-backdrop" />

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
          onClick={() => setPalette(true)}
          className="no-drag flex h-7 w-[min(440px,40vw)] items-center gap-2 rounded-[8px] border border-[var(--line)] bg-[rgb(255_250_240/0.04)] px-3 text-[12px] text-[var(--ink-3)] hover:border-[var(--line-2)]"
        >
          <Search size={13} />
          Токен, действие или вопрос агенту
          <kbd className="ml-auto text-[10.5px]">Ctrl K</kbd>
        </button>
        <span className="flex items-center justify-end gap-2 text-[11.5px] text-[var(--ochre)]">
          <span className="size-1.5 rounded-full bg-[var(--ochre)]" />
          Демо-данные
        </span>
      </header>

      <div className="flex min-h-0 flex-1 gap-1.5 px-1.5">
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
          <section className="editor-glass flex min-h-0 flex-1 flex-col overflow-hidden rounded-[14px]">
            {/* tabs */}
            <div
              role="tablist"
              aria-label="Открытые токены"
              className="flex h-10 shrink-0 items-stretch border-b border-[var(--line)] px-1.5"
            >
              {tabs.map((id) => {
                const t = byId(id);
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
                      <span className="size-[7px] rounded-full" style={{ background: t.hue }} />
                      <span>
                        {t.token}
                        <span className="text-[var(--ink-3)]">
                          {t.view === 'theses' ? '.thesis' : '/SOL'}
                        </span>
                      </span>
                    </button>
                    <button
                      type="button"
                      aria-label={`Закрыть ${t.token}`}
                      onClick={() => close(id)}
                      className="grid size-5 place-items-center rounded opacity-0 group-hover:opacity-100 hover:bg-[var(--hover)] focus-visible:opacity-100"
                    >
                      <X size={11} />
                    </button>
                    {on && <span className="absolute inset-x-2 -bottom-px h-px bg-[var(--ink)]" />}
                  </div>
                );
              })}
              <div className="ml-auto flex items-center gap-3 pr-2 text-[12px] text-[var(--ink-3)]">
                <span className="hidden items-center gap-1 xl:flex">
                  Рынок <ChevronRight size={12} /> Отслеживаю <ChevronRight size={12} />
                  <span className="text-[var(--ink-2)]">{item.token}/SOL</span>
                </span>
              </div>
            </div>

            {/* one dense headline row */}
            <div className="flex shrink-0 flex-wrap items-center gap-x-6 gap-y-2 border-b border-[var(--line)] px-5 py-3">
              <div className="flex items-baseline gap-2.5">
                <span className="text-[13px] font-semibold">{item.token}</span>
                <span
                  key={`${price}`}
                  className={cn(
                    'rounded px-1 text-[26px] leading-none font-[560] tracking-[-0.03em]',
                    live.dir === 'up' && 'flash-up',
                    live.dir === 'down' && 'flash-down',
                  )}
                >
                  {fmt(price)}
                </span>
                <span
                  className={cn(
                    'text-[13px] font-medium',
                    isDown(dayChange) ? 'text-[var(--down)]' : 'text-[var(--up)]',
                  )}
                >
                  {dayChange}
                </span>
                <span className="text-[11.5px] text-[var(--ink-3)]">за 24 ч</span>
              </div>
              <dl className="flex flex-wrap gap-x-6 gap-y-1 text-[12px]">
                {signal.metrics.map((metric) => (
                  <div key={metric.label} className="flex items-baseline gap-1.5">
                    <dt className="text-[var(--ink-3)]">{metric.label}</dt>
                    <dd className="font-medium">
                      {metric.value}
                      {metric.delta && (
                        <span
                          className={cn(
                            'ml-1 text-[11px] font-normal',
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
              <button
                type="button"
                onClick={() => run(`Разбери ${item.token}`)}
                disabled={busy}
                className="ml-auto flex h-8 items-center gap-2 rounded-full border border-[var(--line-2)] bg-[var(--ink)] px-3.5 text-[12.5px] font-semibold text-[var(--canvas)] transition-opacity disabled:opacity-50"
              >
                {busy ? 'Агент на графике' : 'Разобрать'}
              </button>
            </div>

            <Chart
              data={data}
              marks={marks.slice(0, revealed)}
              focus={focus}
              onFocus={setFocus}
              cursorAt={agentAt}
              frame={frame}
              onFrame={setFrame}
              live
            />
          </section>

          <div className="grid h-[300px] shrink-0 grid-cols-[minmax(0,0.72fr)_minmax(0,1.6fr)] gap-1.5">
            <Tape trades={trades} flagged={revealed >= 2} />
            <Analysis
              signal={signal}
              checks={checks}
              score={score}
              tab={tab}
              onTab={setTab}
              marks={marks}
              revealed={revealed}
              focus={focus}
              onFocus={setFocus}
            />
          </div>
        </main>

        <div className="hidden w-[360px] shrink-0 lg:block">
          <Agent
            token={item.token}
            entries={entries}
            busy={busy}
            marks={marks}
            focus={focus}
            onFocus={setFocus}
            onRun={run}
          />
        </div>
      </div>

      <footer className="flex h-7 shrink-0 items-center gap-5 px-4 text-[11.5px] text-[var(--ink-3)]">
        <span className="flex items-center gap-1.5">
          <span className="pulse size-1.5 rounded-full bg-[var(--up)]" />
          Solana
        </span>
        <span>Слот {(287441902 + tick * 3).toLocaleString('ru-RU')}</span>
        <span>Сделок в секунду {(2.6 + Math.sin(tick) * 0.7).toFixed(1)}</span>
        <span>Пул обновлён {tick % 3 ? `${tick % 3} с` : 'только что'}</span>
        <span className={busy ? 'structural-text' : ''}>
          {busy ? 'Агент ведёт разбор' : `Находок: ${revealed}`}
        </span>
        <span className="ml-auto">
          {item.token}/SOL, {frame}
        </span>
        <span>UTC {clock(Math.round(tick * 1.4))}</span>
      </footer>

      {palette && <Palette commands={commands} onClose={() => setPalette(false)} />}
    </div>
  );
}

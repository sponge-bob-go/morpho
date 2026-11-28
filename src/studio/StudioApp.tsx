import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { PointerEvent, ReactNode } from 'react';
import {
  ArrowUp,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  CandlestickChart,
  Check,
  Flame,
  HelpCircle,
  LayoutGrid,
  Lightbulb,
  MoreHorizontal,
  Radar,
  Search,
  Settings,
  Sparkles,
  Users,
  Wallet,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { Item } from '../workspace/data';
import { items } from '../workspace/data';
import { seeded } from '../workspace/botany';
import { ButterflyMark } from '../workspace/components/ui';
import { cn } from '../lib/cn';

/*
 * Morpho Studio — a research terminal for Solana tokens. Navigation on the left, the
 * token and its chart in the middle, the agent on the right. The agent's findings are
 * drawn onto the chart as numbered lime marks. Every number here is illustrative.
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

const N = 96;
const basePrice: Record<string, number> = {
  FERN: 0.04213,
  MOSS: 0.01874,
  GROVE: 0.00931,
  LICHEN: 0.00312,
  SPORE: 0.01126,
};
const tokens = items.filter((item) => item.view === 'signals');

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
    const c = o * (1 + drift + (random() - 0.5) * 0.03);
    const h = Math.max(o, c) * (1 + random() * 0.012);
    const l = Math.min(o, c) * (1 - random() * 0.012);
    const v =
      0.35 +
      random() * 0.5 +
      (i >= 56 && i < 68 ? 2 + random() * 1.6 : 0) +
      (i >= 79 && i < 88 ? 0.7 + random() * 0.5 : 0);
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
  const support = Math.min(...data.slice(76, 94).map((d) => d.l));
  return [
    {
      id: 1,
      kind: 'zone',
      from: 56,
      to: 67,
      price: 0,
      title: 'Объём ×4 без глубины',
      detail: 'Объём вырос в четыре раза, ликвидность в пуле почти не изменилась.',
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
      detail: 'Крупные держатели продают в рост, их доля упала с 44% до 38%.',
    },
    {
      id: 4,
      kind: 'level',
      from: 74,
      to: N - 1,
      price: support,
      title: `Опора ${fmt(support)}`,
      detail: 'Цена трижды отскочила от этого уровня.',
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

function niceTicks(min: number, max: number, count: number) {
  const raw = (max - min) / count;
  const power = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * power).find((s) => s >= raw) ?? raw;
  const ticks: number[] = [];
  for (let t = Math.ceil(min / step) * step; t <= max; t += step) ticks.push(t);
  return ticks;
}

/* ------------------------------------------------------------------ primitives */

function IconSquare({ icon: Icon, lime = false }: { icon: LucideIcon; lime?: boolean }) {
  return (
    <span
      className={cn(
        'grid size-8 shrink-0 place-items-center rounded-[10px]',
        lime
          ? 'bg-[var(--s-lime)] text-[var(--s-lime-ink)]'
          : 'border border-[var(--s-line-2)] text-[var(--s-ink-2)]',
      )}
    >
      <Icon size={15} strokeWidth={1.8} />
    </span>
  );
}

function RoundButton({ label, children }: { label: string; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      className="grid size-8 shrink-0 place-items-center rounded-full border border-[var(--s-line-2)] text-[var(--s-ink-2)] transition-colors hover:bg-[var(--s-hover)] hover:text-[var(--s-ink)]"
    >
      {children}
    </button>
  );
}

function Card({
  icon,
  title,
  actions,
  className,
  children,
}: {
  icon?: LucideIcon;
  title?: string;
  actions?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      className={cn(
        'flex min-h-0 flex-col rounded-2xl border border-[var(--s-line)] bg-[var(--s-panel)]',
        className,
      )}
    >
      {title && (
        <header className="flex h-14 shrink-0 items-center gap-3 px-4">
          {icon && <IconSquare icon={icon} />}
          <h2 className="text-[14px] font-semibold">{title}</h2>
          <div className="ml-auto flex items-center gap-1.5">
            {actions}
            <RoundButton label={`Меню: ${title}`}>
              <MoreHorizontal size={15} />
            </RoundButton>
          </div>
        </header>
      )}
      {children}
    </section>
  );
}

function Segmented<T extends string>({
  value,
  options,
  onChange,
  label,
}: {
  value: T;
  options: readonly T[];
  onChange: (value: T) => void;
  label: string;
}) {
  return (
    <div role="group" aria-label={label} className="flex rounded-full bg-[var(--s-chrome)] p-1">
      {options.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={value === option}
          onClick={() => onChange(option)}
          className={cn(
            'h-7 rounded-full px-3 text-[12px] font-medium transition-colors',
            value === option
              ? 'bg-[var(--s-lime)] text-[var(--s-lime-ink)]'
              : 'text-[var(--s-ink-2)] hover:text-[var(--s-ink)]',
          )}
        >
          {option}
        </button>
      ))}
    </div>
  );
}

function DeltaPill({ value }: { value: string }) {
  const down = isDown(value);
  return (
    <span
      className={cn(
        'inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[11.5px] font-semibold',
        down
          ? 'bg-[rgb(255_107_94/0.14)] text-[var(--s-down)]'
          : 'bg-[rgb(198_243_107/0.14)] text-[var(--s-lime)]',
      )}
    >
      <ArrowUp size={11} strokeWidth={2.6} className={down ? 'rotate-180' : ''} />
      {value.replace(/^[+−-]/, '')}
    </span>
  );
}

/* ------------------------------------------------------------------ sidebar */

function Sidebar() {
  const groups: {
    title: string;
    links: { icon: LucideIcon; label: string; badge?: number; on?: boolean }[];
  }[] = [
    {
      title: 'Главное',
      links: [
        { icon: LayoutGrid, label: 'Обзор токена', on: true },
        { icon: Radar, label: 'Сигналы', badge: 5 },
        { icon: Lightbulb, label: 'Гипотезы', badge: 2 },
        { icon: Wallet, label: 'Кошельки' },
      ],
    },
    {
      title: 'Агент',
      links: [
        { icon: Sparkles, label: 'Терминал' },
        { icon: BookOpen, label: 'Журнал' },
      ],
    },
    {
      title: 'Общее',
      links: [
        { icon: Settings, label: 'Настройки' },
        { icon: HelpCircle, label: 'Справка' },
      ],
    },
  ];
  return (
    <aside
      aria-label="Навигация"
      className="flex h-full min-h-0 flex-col rounded-2xl border border-[var(--s-line)] bg-[var(--s-panel)] p-3"
    >
      <div className="flex items-center gap-2.5 px-2 pt-1 pb-5">
        <span className="grid size-8 place-items-center rounded-[10px] bg-[var(--s-lime)]">
          <ButterflyMark size={17} />
        </span>
        <span className="text-[15px] font-semibold tracking-[-0.02em]">Morpho</span>
      </div>
      <label className="mb-4 flex h-9 items-center gap-2 rounded-[10px] border border-[var(--s-line)] px-3 text-[var(--s-ink-3)]">
        <Search size={14} />
        <input
          placeholder="Поиск"
          aria-label="Поиск"
          className="min-w-0 flex-1 bg-transparent text-[12.5px] text-[var(--s-ink)] outline-none placeholder:text-[var(--s-ink-3)]"
        />
        <kbd className="rounded bg-[var(--s-raised)] px-1.5 text-[10.5px]">⌘K</kbd>
      </label>
      <nav className="min-h-0 flex-1 overflow-y-auto">
        {groups.map((group) => (
          <div key={group.title} className="mb-4">
            <div className="px-2 pb-1.5 text-[11.5px] text-[var(--s-ink-3)]">{group.title}</div>
            {group.links.map(({ icon: Icon, label, badge, on }) => (
              <a
                key={label}
                href="#"
                aria-current={on ? 'page' : undefined}
                className={cn(
                  'flex h-9 items-center gap-2.5 rounded-[10px] px-2.5 text-[13px] transition-colors',
                  on
                    ? 'bg-[var(--s-raised)] font-medium text-[var(--s-ink)]'
                    : 'text-[var(--s-ink-2)] hover:bg-[var(--s-hover)] hover:text-[var(--s-ink)]',
                )}
              >
                <Icon size={16} strokeWidth={1.7} className={on ? 'text-[var(--s-lime)]' : ''} />
                {label}
                {badge !== undefined && (
                  <span className="ml-auto rounded-md bg-[var(--s-raised)] px-1.5 text-[11px] text-[var(--s-ink-2)]">
                    {badge}
                  </span>
                )}
              </a>
            ))}
          </div>
        ))}
      </nav>
      <div className="rounded-xl border border-[var(--s-line)] bg-[var(--s-raised)] p-3.5">
        <div className="text-[13px] font-semibold">Реальные данные</div>
        <p className="mt-1 text-[12px] leading-snug text-[var(--s-ink-3)]">
          Сейчас открыто демо. Подключите узел Solana, чтобы агент читал живой рынок.
        </p>
        <button
          type="button"
          className="mt-3 h-8 w-full rounded-full bg-[var(--s-ink)] text-[12.5px] font-semibold text-[var(--s-chrome)]"
        >
          Подключить узел
        </button>
      </div>
    </aside>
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
  const [hover, setHover] = useState<number | null>(null);

  useLayoutEffect(() => {
    const element = box.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) =>
      setSize({ w: entry.contentRect.width, h: entry.contentRect.height }),
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const axisW = 64;
  const timeH = 26;
  const plotW = Math.max(100, size.w - axisW);
  const plotH = Math.max(120, size.h - timeH);
  const priceH = plotH * 0.8;
  const max = Math.max(...data.map((d) => d.h)) * 1.02;
  const min = Math.min(...data.map((d) => d.l)) * 0.98;
  const step = plotW / data.length;
  const x = (index: number) => (index + 0.5) * step;
  const y = (price: number) => 44 + ((max - price) / (max - min)) * (priceH - 56);
  const vMax = Math.max(...data.map((d) => d.v));
  const last = data[data.length - 1];
  const body = Math.max(2, step * 0.56);
  const hovered = hover === null ? null : data[hover];

  const move = (event: PointerEvent<SVGSVGElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const px = event.clientX - rect.left;
    setHover(px > plotW ? null : Math.max(0, Math.min(data.length - 1, Math.floor(px / step))));
  };

  return (
    <div ref={box} className="relative min-h-0 flex-1">
      <svg
        width={size.w}
        height={size.h}
        onPointerMove={move}
        onPointerLeave={() => setHover(null)}
        className="block select-none"
        role="img"
        aria-label="Демонстрационный свечной график"
      >
        {niceTicks(min, max, 5).map((tick) => (
          <g key={tick}>
            <line
              x1={0}
              x2={plotW}
              y1={y(tick)}
              y2={y(tick)}
              stroke="var(--s-line)"
              strokeDasharray="2 4"
            />
            <text x={plotW + 12} y={y(tick) + 4} fill="var(--s-ink-3)" fontSize={11}>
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
              fill="var(--s-ink-3)"
              fontSize={11}
              textAnchor="middle"
            >
              {hourLabel(index)}
            </text>
          ) : null,
        )}

        {hover !== null && (
          <rect
            x={hover * step}
            y={0}
            width={step}
            height={plotH}
            rx={step / 2}
            fill="var(--s-hover)"
          />
        )}

        {marks
          .filter((mark) => mark.kind === 'zone')
          .map((mark) => (
            <rect
              key={mark.id}
              className="mark-in"
              x={mark.from * step}
              y={26}
              width={(mark.to - mark.from + 1) * step}
              height={plotH - 26}
              rx={12}
              fill="var(--s-lime)"
              fillOpacity={focus === mark.id ? 0.1 : 0.045}
              stroke="var(--s-lime)"
              strokeOpacity={focus === mark.id ? 0.6 : 0.22}
              strokeDasharray="4 4"
              onPointerEnter={() => onFocus(mark.id)}
              onPointerLeave={() => onFocus(null)}
            />
          ))}

        {data.map((d, index) => {
          const h = (d.v / vMax) * (plotH - priceH - 8);
          const up = d.c >= d.o;
          return (
            <rect
              key={index}
              x={x(index) - body / 2}
              y={plotH - h}
              width={body}
              height={h}
              rx={1.5}
              className={up ? '' : 'hatch'}
              fill={up ? 'var(--s-lime)' : 'var(--s-down)'}
              opacity={hover === index ? 0.7 : 0.25}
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
                height={Math.max(1.5, Math.abs(y(d.o) - y(d.c)))}
                rx={1.5}
                fill={color}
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
                  stroke="var(--s-lime)"
                  strokeWidth={lit ? 2 : 1.3}
                  strokeDasharray="6 5"
                />
                <MarkBadge x={x(mark.from)} y={ly + 22} mark={mark} lit={lit} />
              </g>
            );
          }
          if (mark.kind === 'point') {
            const px = x(mark.from);
            const py = y(mark.price) + 10;
            return (
              <g key={mark.id} className="mark-in" {...handlers}>
                <circle
                  cx={px}
                  cy={py}
                  r={lit ? 7 : 5}
                  fill="var(--s-chrome)"
                  stroke="var(--s-lime)"
                  strokeWidth={2}
                />
                <line
                  x1={px}
                  x2={px}
                  y1={py + 6}
                  y2={py + 24}
                  stroke="var(--s-lime)"
                  strokeOpacity={0.5}
                />
                <MarkBadge x={px - 13} y={py + 38} mark={mark} lit={lit} />
              </g>
            );
          }
          return (
            <g key={`label-${mark.id}`} className="mark-in" {...handlers}>
              <MarkBadge x={mark.from * step + 6} y={26} mark={mark} lit={lit} />
            </g>
          );
        })}

        <line
          x1={0}
          x2={plotW}
          y1={y(last.c)}
          y2={y(last.c)}
          stroke="var(--s-ink-3)"
          strokeDasharray="1 3"
        />
        <rect
          x={plotW + 4}
          y={y(last.c) - 11}
          width={58}
          height={22}
          rx={11}
          fill="var(--s-lime)"
        />
        <text
          x={plotW + 33}
          y={y(last.c) + 4}
          fill="var(--s-lime-ink)"
          fontSize={11}
          fontWeight={700}
          textAnchor="middle"
        >
          {fmt(last.c)}
        </text>
      </svg>

      {hovered && hover !== null && (
        <div
          className="pointer-events-none absolute z-10 w-[168px] rounded-xl border border-[var(--s-line-2)] bg-[var(--s-raised)] p-3 text-[12px] shadow-[0_12px_32px_rgb(0_0_0/0.5)]"
          style={{
            left: Math.min(plotW - 176, Math.max(8, x(hover) + 14)),
            top: Math.max(8, y(hovered.h) - 40),
          }}
        >
          <div className="flex items-center justify-between text-[var(--s-ink-3)]">
            {hourLabel(hover)}
            <span
              className={hovered.c >= hovered.o ? 'text-[var(--s-lime)]' : 'text-[var(--s-down)]'}
            >
              {(((hovered.c - hovered.o) / hovered.o) * 100).toFixed(2)}%
            </span>
          </div>
          <div className="mt-1 text-[17px] font-semibold tracking-[-0.02em]">{fmt(hovered.c)}</div>
          <dl className="mt-2 grid grid-cols-2 gap-x-3 gap-y-0.5 text-[11.5px]">
            {(
              [
                ['Откр.', fmt(hovered.o)],
                ['Макс.', fmt(hovered.h)],
                ['Мин.', fmt(hovered.l)],
                ['Объём', `${(hovered.v * 64).toFixed(1)}K`],
              ] as const
            ).map(([label, value]) => (
              <div key={label} className="contents">
                <dt className="text-[var(--s-ink-3)]">{label}</dt>
                <dd className="text-right">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </div>
  );
}

function MarkBadge({ x, y, mark, lit }: { x: number; y: number; mark: Mark; lit: boolean }) {
  const width = 34 + mark.title.length * 6.6;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect
        x={0}
        y={-13}
        width={width}
        height={26}
        rx={13}
        fill={lit ? 'var(--s-lime)' : 'var(--s-raised)'}
        stroke="var(--s-line-2)"
      />
      <circle cx={13} cy={0} r={9} fill={lit ? 'var(--s-lime-ink)' : 'var(--s-lime)'} />
      <text
        x={13}
        y={4}
        fill={lit ? 'var(--s-lime)' : 'var(--s-lime-ink)'}
        fontSize={11}
        fontWeight={750}
        textAnchor="middle"
      >
        {mark.id}
      </text>
      <text
        x={28}
        y={4.2}
        fill={lit ? 'var(--s-lime-ink)' : 'var(--s-ink)'}
        fontSize={12}
        fontWeight={600}
      >
        {mark.title}
      </text>
    </g>
  );
}

/* ------------------------------------------------------------------ bottom cards */

function Heatmap({ token }: { token: string }) {
  const days = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
  const slots = ['00', '04', '08', '12', '16', '20'];
  const cells = useMemo(() => {
    const random = seeded(token + 'heat');
    return days.map((_, d) =>
      slots.map((__, s) => Math.min(1, random() * 0.55 + (d >= 4 && s >= 3 ? 0.45 : 0))),
    );
  }, [token]);
  return (
    <div className="flex min-h-0 flex-1 flex-col px-4 pb-4">
      <div className="mb-2 flex items-center gap-3 text-[11.5px] text-[var(--s-ink-3)]">
        Покупки по часам
        <span className="ml-auto flex items-center gap-1">
          меньше
          {[0.12, 0.35, 0.6, 0.9].map((o) => (
            <span
              key={o}
              className="size-2.5 rounded-[3px] bg-[var(--s-lime)]"
              style={{ opacity: o }}
            />
          ))}
          больше
        </span>
      </div>
      <div className="grid min-h-0 flex-1 grid-cols-[40px_repeat(7,1fr)] grid-rows-[repeat(6,1fr)_auto] gap-1">
        {slots.map((slot, s) => (
          <div key={slot} className="contents">
            <span className="self-center text-[11px] text-[var(--s-ink-3)]">{slot}:00</span>
            {days.map((day, d) => (
              <span
                key={day}
                title={`${day} ${slot}:00`}
                className="rounded-[5px] bg-[var(--s-lime)]"
                style={{ opacity: 0.06 + cells[d][s] * 0.9 }}
              />
            ))}
          </div>
        ))}
        <span />
        {days.map((day) => (
          <span key={day} className="text-center text-[11px] text-[var(--s-ink-3)]">
            {day}
          </span>
        ))}
      </div>
    </div>
  );
}

function Trades({ token }: { token: string }) {
  const trades = useMemo(() => {
    const random = seeded(token + 'tape');
    const price = basePrice[token] ?? 0.01;
    return Array.from({ length: 12 }, (_, index) => {
      const wallet = Math.floor(random() * 0xffffff)
        .toString(16)
        .padStart(6, '0');
      return {
        time: `14:${String(58 - index * 3).padStart(2, '0')}`,
        buy: random() > 0.4,
        price: price * (1 + (random() - 0.5) * 0.02),
        sol: (random() ** 2 * 40 + 0.2).toFixed(2),
        wallet: index === 3 ? '7xQ…f2' : `${wallet.slice(0, 3)}…${wallet.slice(-2)}`,
        hue: `hsl(${Math.floor(random() * 360)} 55% 62%)`,
      };
    });
  }, [token]);
  return (
    <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-3">
      <table className="w-full text-[12.5px]">
        <thead className="sticky top-0 bg-[var(--s-panel)] text-left text-[11.5px] text-[var(--s-ink-3)]">
          <tr>
            <th className="pb-2 font-normal">Кошелёк</th>
            <th className="pb-2 font-normal">Время</th>
            <th className="pb-2 text-right font-normal">Цена</th>
            <th className="pb-2 text-right font-normal">SOL</th>
            <th className="pb-2 pl-4 text-right font-normal">Сторона</th>
          </tr>
        </thead>
        <tbody>
          {trades.map((trade, index) => (
            <tr key={index} className="border-t border-[var(--s-line)]">
              <td className="py-2">
                <span className="flex items-center gap-2">
                  <span className="size-5 rounded-full" style={{ background: trade.hue }} />
                  <span
                    className={cn(
                      'mono text-[12px]',
                      trade.wallet === '7xQ…f2' && 'text-[var(--s-lime)]',
                    )}
                  >
                    {trade.wallet}
                  </span>
                </span>
              </td>
              <td className="text-[var(--s-ink-3)]">{trade.time}</td>
              <td className="text-right">{fmt(trade.price)}</td>
              <td className="text-right font-medium">{trade.sol}</td>
              <td className="pl-4 text-right">
                <span
                  className={cn(
                    'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium',
                    trade.buy
                      ? 'bg-[rgb(198_243_107/0.12)] text-[var(--s-lime)]'
                      : 'bg-[rgb(255_107_94/0.12)] text-[var(--s-down)]',
                  )}
                >
                  <span className="size-1.5 rounded-full bg-current" />
                  {trade.buy ? 'Покупка' : 'Продажа'}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ------------------------------------------------------------------ agent */

type Step =
  | { kind: 'ask'; text: string }
  | { kind: 'tool'; name: string; ms: number }
  | { kind: 'finding'; mark: number }
  | { kind: 'verdict'; text: string; confidence: number };

function plan(question: string, marks: Mark[]): Step[] {
  return [
    { kind: 'ask', text: question },
    { kind: 'tool', name: 'Свечи за 96 часов', ms: 212 },
    { kind: 'tool', name: 'Глубина пула', ms: 348 },
    { kind: 'finding', mark: marks[0].id },
    { kind: 'tool', name: 'Потоки топ-10 кошельков', ms: 611 },
    { kind: 'finding', mark: marks[1].id },
    { kind: 'finding', mark: marks[2].id },
    { kind: 'tool', name: 'Уровни поддержки', ms: 154 },
    { kind: 'finding', mark: marks[3].id },
    {
      kind: 'verdict',
      text: 'Рост держится на одном кошельке и раздаче крупных держателей. Ждать закрепления над опорой и проверить, кто покупает после 7xQ…f2.',
      confidence: 38,
    },
  ];
}

function Ring({ value }: { value: number }) {
  const r = 26;
  const c = 2 * Math.PI * r;
  return (
    <svg
      width={64}
      height={64}
      viewBox="0 0 64 64"
      className="shrink-0"
      aria-label={`Уверенность ${value}%`}
    >
      <circle cx={32} cy={32} r={r} fill="none" stroke="var(--s-line-2)" strokeWidth={6} />
      <circle
        cx={32}
        cy={32}
        r={r}
        fill="none"
        stroke="var(--s-lime)"
        strokeWidth={6}
        strokeLinecap="round"
        strokeDasharray={`${(c * value) / 100} ${c}`}
        transform="rotate(-90 32 32)"
      />
      <text x={32} y={37} textAnchor="middle" fill="var(--s-ink)" fontSize={14} fontWeight={700}>
        {value}%
      </text>
    </svg>
  );
}

function Agent({
  item,
  marks,
  focus,
  onFocus,
  onReveal,
  runSignal,
}: {
  item: Item;
  marks: Mark[];
  focus: number | null;
  onFocus: (id: number | null) => void;
  onReveal: (count: number) => void;
  runSignal: number;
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
    const script = plan(text, marks);
    let at = 0;
    let found = 0;
    setSteps((value) => [...value, script[0]]);
    setBusy(true);
    script.slice(1).forEach((step, index) => {
      at += step.kind === 'tool' ? step.ms + 260 : 560;
      timers.current.push(
        window.setTimeout(() => {
          setSteps((value) => [...value, step]);
          if (step.kind === 'finding') onReveal(++found);
          if (index === script.length - 2) setBusy(false);
        }, at),
      );
    });
  };

  const runRef = useRef(run);
  runRef.current = run;
  useEffect(() => {
    if (runSignal) runRef.current(`Разбери ${item.token}`);
  }, [runSignal, item.token]);

  return (
    <Card icon={Sparkles} title="Агент Morpho" className="h-full overflow-hidden">
      <div ref={scroll} className="min-h-0 flex-1 overflow-y-auto px-4 pb-4" aria-live="polite">
        {steps.length === 0 && (
          <>
            <p className="text-[13px] leading-relaxed text-[var(--s-ink-2)]">
              Спросите про {item.token}. Агент проверит пул и кошельки и отметит находки на графике.
            </p>
            <div className="mt-4 grid gap-2">
              {[
                [Flame, `Разбери ${item.token}`, 'Полный разбор с метками'],
                [Users, 'Кто стоит за объёмом?', 'Крупные кошельки'],
                [CandlestickChart, 'Где покупатели?', 'Уровни и опоры'],
              ].map(([Icon, command, hint]) => {
                const I = Icon as LucideIcon;
                return (
                  <button
                    key={command as string}
                    type="button"
                    onClick={() => run(command as string)}
                    className="flex items-center gap-3 rounded-xl border border-[var(--s-line)] p-3 text-left transition-colors hover:bg-[var(--s-hover)]"
                  >
                    <IconSquare icon={I} />
                    <span className="min-w-0 flex-1">
                      <span className="block text-[13px] font-medium">{command as string}</span>
                      <span className="block text-[11.5px] text-[var(--s-ink-3)]">
                        {hint as string}
                      </span>
                    </span>
                    <ArrowUpRight size={15} className="text-[var(--s-ink-3)]" />
                  </button>
                );
              })}
            </div>
          </>
        )}

        {steps.map((step, index) => {
          if (step.kind === 'ask')
            return (
              <div key={index} className="line-in mb-3 flex justify-end">
                <span className="rounded-2xl rounded-br-md bg-[var(--s-ink)] px-3.5 py-2 text-[13px] font-medium text-[var(--s-chrome)]">
                  {step.text}
                </span>
              </div>
            );
          if (step.kind === 'tool')
            return (
              <div
                key={index}
                className="line-in flex items-center gap-2 py-0.5 text-[12px] text-[var(--s-ink-3)]"
              >
                <Check size={13} className="text-[var(--s-lime)]" />
                {step.name}
                <span className="ml-auto">{step.ms} мс</span>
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
                  'line-in my-2 flex w-full gap-3 rounded-xl border p-3 text-left transition-colors',
                  lit
                    ? 'border-[var(--s-lime)] bg-[rgb(198_243_107/0.07)]'
                    : 'border-[var(--s-line)] bg-[var(--s-raised)]',
                )}
              >
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-[var(--s-lime)] text-[11px] font-bold text-[var(--s-lime-ink)]">
                  {mark.id}
                </span>
                <span>
                  <span className="block text-[13px] font-semibold">{mark.title}</span>
                  <span className="mt-0.5 block text-[12px] leading-snug text-[var(--s-ink-2)]">
                    {mark.detail}
                  </span>
                </span>
              </button>
            );
          }
          return (
            <div
              key={index}
              className="line-in mt-3 rounded-xl bg-[var(--s-ink)] p-4 text-[var(--s-chrome)]"
            >
              <div className="flex items-center gap-4">
                <div className="rounded-full bg-[var(--s-chrome)]">
                  <Ring value={step.confidence} />
                </div>
                <div>
                  <div className="text-[14px] font-semibold">Новый спрос не доказан</div>
                  <div className="text-[12px] opacity-60">уверенность агента</div>
                </div>
              </div>
              <p className="mt-3 text-[12.5px] leading-relaxed">{step.text}</p>
              <p className="mt-2 text-[11.5px] opacity-50">Демо: агент и данные не подключены.</p>
            </div>
          );
        })}

        {busy && (
          <div className="mt-1 flex items-center gap-2 text-[12px] text-[var(--s-ink-3)]">
            <span className="spin size-3 rounded-full border-2 border-[var(--s-lime)] border-t-transparent" />
            Агент работает
          </div>
        )}
      </div>

      <form
        className="shrink-0 border-t border-[var(--s-line)] p-3"
        onSubmit={(event) => {
          event.preventDefault();
          run(input);
          setInput('');
        }}
      >
        <div className="flex items-center gap-2 rounded-full border border-[var(--s-line-2)] py-1.5 pr-1.5 pl-4 focus-within:border-[var(--s-lime)]">
          <input
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder={busy ? 'Агент работает' : 'Спросите агента'}
            aria-label="Сообщение агенту"
            className="min-w-0 flex-1 bg-transparent text-[13px] outline-none placeholder:text-[var(--s-ink-3)]"
          />
          <button
            type="submit"
            aria-label="Отправить"
            className="grid size-8 place-items-center rounded-full bg-[var(--s-lime)] text-[var(--s-lime-ink)]"
          >
            <ArrowUp size={15} strokeWidth={2.4} />
          </button>
        </div>
      </form>
    </Card>
  );
}

/* ------------------------------------------------------------------ app */

const frames = ['15м', '1ч', '4ч', '1д'] as const;
const tokenNames = tokens.map((item) => item.token);

export function StudioApp() {
  const [token, setToken] = useState(tokenNames[0]);
  const [frame, setFrame] = useState<(typeof frames)[number]>('1ч');
  const [revealed, setRevealed] = useState(0);
  const [focus, setFocus] = useState<number | null>(null);
  const [runSignal, setRunSignal] = useState(0);
  const item = tokens.find((entry) => entry.token === token) ?? tokens[0];
  const data = useMemo(() => makeCandles(item.token), [item.token]);
  const marks = useMemo(() => makeMarks(data), [data]);
  const delta = deltaOf(item);
  const [whole, fraction] = fmt(basePrice[item.token] ?? 0.01).split('.');

  const pick = (next: string) => {
    setToken(next);
    setRevealed(0);
    setRunSignal(0);
  };

  return (
    <div className="studio grid h-dvh gap-3 overflow-hidden p-3 lg:grid-cols-[236px_minmax(0,1fr)_372px]">
      <div className="hidden min-h-0 lg:block">
        <Sidebar />
      </div>

      <main className="flex min-h-0 min-w-0 flex-col gap-3">
        {/* page header */}
        <header className="flex shrink-0 flex-wrap items-end gap-4 px-1 pt-2 pb-1">
          <div>
            <div className="flex items-center gap-2 text-[12.5px] text-[var(--s-ink-3)]">
              <span className="size-2 rounded-full" style={{ background: item.hue }} />
              {item.token} / SOL, условный токен
            </div>
            <div className="mt-1 flex items-center gap-3">
              <h1 className="text-[40px] leading-none font-semibold tracking-[-0.04em]">
                {whole}.<span>{fraction}</span>
              </h1>
              <DeltaPill value={delta} />
            </div>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <Segmented label="Токен" value={token} options={tokenNames} onChange={pick} />
            <span className="hidden h-9 items-center gap-2 rounded-full border border-[var(--s-line-2)] px-3.5 text-[12.5px] text-[var(--s-ink-2)] xl:flex">
              <CalendarDays size={14} />
              28 ноября 2026
            </span>
            <button
              type="button"
              onClick={() => setRunSignal((n) => n + 1)}
              className="flex h-9 items-center gap-2 rounded-full bg-[var(--s-lime)] px-4 text-[12.5px] font-semibold text-[var(--s-lime-ink)]"
            >
              <Sparkles size={14} />
              Разобрать
            </button>
          </div>
        </header>

        {/* KPI cards */}
        <div className="grid shrink-0 grid-cols-2 gap-3 xl:grid-cols-4">
          {item.metrics.map((metric, index) => {
            const icons = [CandlestickChart, Wallet, Users, Flame];
            const Icon = icons[index] ?? Flame;
            const match = metric.value.match(/^(\$?)([\d\s.,]+)(.*)$/);
            return (
              <Card key={metric.label} className="p-4">
                <div className="flex items-center gap-2.5">
                  <IconSquare icon={Icon} lime={index === 0} />
                  <span className="text-[12.5px] text-[var(--s-ink-2)]">{metric.label}</span>
                  <span className="ml-auto">
                    <RoundButton label={`Подробнее: ${metric.label}`}>
                      <ArrowUpRight size={14} />
                    </RoundButton>
                  </span>
                </div>
                <div className="mt-3 flex items-end justify-between gap-2">
                  <span className="text-[26px] leading-none font-semibold tracking-[-0.03em]">
                    {match ? (
                      <>
                        {match[1] && (
                          <span className="mr-0.5 align-top text-[14px] text-[var(--s-ink-3)]">
                            $
                          </span>
                        )}
                        {match[2]}
                        <span className="text-[16px] text-[var(--s-ink-2)]">{match[3]}</span>
                      </>
                    ) : (
                      metric.value
                    )}
                  </span>
                  {metric.delta && <DeltaPill value={metric.delta} />}
                </div>
              </Card>
            );
          })}
        </div>

        {/* chart */}
        <Card
          icon={CandlestickChart}
          title="График цены"
          className="min-h-[300px] flex-1 overflow-hidden"
          actions={
            <>
              {revealed > 0 && (
                <span className="mr-1 rounded-full border border-[var(--s-line-2)] px-2.5 py-1 text-[11.5px] text-[var(--s-ink-2)]">
                  Меток агента: {revealed}
                </span>
              )}
              <Segmented label="Таймфрейм" value={frame} options={frames} onChange={setFrame} />
            </>
          }
        >
          <Chart data={data} marks={marks.slice(0, revealed)} focus={focus} onFocus={setFocus} />
        </Card>

        {/* bottom row */}
        <div className="grid h-[248px] shrink-0 grid-cols-1 gap-3 xl:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
          <Card icon={Flame} title="Активность">
            <Heatmap token={item.token} />
          </Card>
          <Card icon={Wallet} title="Последние сделки">
            <Trades token={item.token} />
          </Card>
        </div>
      </main>

      <div className="hidden min-h-0 lg:block">
        <Agent
          key={item.id}
          item={item}
          marks={marks}
          focus={focus}
          onFocus={setFocus}
          onReveal={setRevealed}
          runSignal={runSignal}
        />
      </div>
    </div>
  );
}

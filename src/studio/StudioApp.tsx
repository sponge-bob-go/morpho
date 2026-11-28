import { useEffect, useMemo, useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import {
  Bot,
  ChevronDown,
  ChevronRight,
  FileText,
  Folder,
  Lightbulb,
  Radar,
  Search,
  Settings,
  X,
} from 'lucide-react';
import type { Item } from '../workspace/data';
import { items } from '../workspace/data';
import { seeded } from '../workspace/botany';
import { ButterflyMark } from '../workspace/components/ui';
import { cn } from '../lib/cn';

/*
 * Morpho Studio — a code editor for markets. Explorer on the left like a file tree,
 * tokens open as editor tabs with a candlestick chart in the centre, the agent works in
 * a terminal on the right, signals and the log sit in the bottom panel.
 * Every token and number here is illustrative.
 */

type Candle = { o: number; h: number; l: number; c: number; v: number };

function candles(id: string, base: number): Candle[] {
  const random = seeded(id + 'candles');
  let price = base;
  return Array.from({ length: 72 }, (_, index) => {
    const drift = Math.sin(index / 9 + random()) * 0.012 + (random() - 0.46) * 0.035;
    const o = price;
    const c = Math.max(0.0001, o * (1 + drift));
    const h = Math.max(o, c) * (1 + random() * 0.018);
    const l = Math.min(o, c) * (1 - random() * 0.018);
    price = c;
    return { o, h, l, c, v: 0.3 + random() * (index > 50 ? 1.6 : 0.9) };
  });
}

const signals = items.filter((item) => item.view === 'signals');
const theses = items.filter((item) => item.view === 'theses');
const basePrice: Record<string, number> = {
  FERN: 0.0421,
  MOSS: 0.0187,
  GROVE: 0.0093,
  LICHEN: 0.0031,
  SPORE: 0.0112,
};
const fmt = (value: number) => (value < 0.01 ? value.toFixed(5) : value.toFixed(4));

function Chart({ item }: { item: Item }) {
  const data = useMemo(() => candles(item.id, basePrice[item.token] ?? 0.01), [item]);
  const [hover, setHover] = useState<number | null>(null);
  const width = 960;
  const height = 360;
  const volumeH = 70;
  const max = Math.max(...data.map((d) => d.h));
  const min = Math.min(...data.map((d) => d.l));
  const y = (value: number) => 12 + ((max - value) / (max - min)) * (height - volumeH - 30);
  const step = width / data.length;
  const vMax = Math.max(...data.map((d) => d.v));
  const last = data[data.length - 1];
  const shown = hover === null ? last : data[hover];
  const move = (event: PointerEvent<SVGSVGElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const index = Math.floor(((event.clientX - rect.left) / rect.width) * data.length);
    setHover(Math.max(0, Math.min(data.length - 1, index)));
  };
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center gap-4 px-5 pt-2 font-mono text-[11.5px] text-ws-ink-3">
        <span>
          O <b className="font-normal text-ws-ink">{fmt(shown.o)}</b>
        </span>
        <span>
          H <b className="font-normal text-ws-ink">{fmt(shown.h)}</b>
        </span>
        <span>
          L <b className="font-normal text-ws-ink">{fmt(shown.l)}</b>
        </span>
        <span>
          C{' '}
          <b className={cn('font-normal', shown.c >= shown.o ? 'text-ws-up' : 'text-ws-down')}>
            {fmt(shown.c)}
          </b>
        </span>
        <span>
          Vol <b className="font-normal text-ws-ink">{(shown.v * 120).toFixed(1)}K</b>
        </span>
        <span className="ml-auto">
          {hover === null ? 'последняя свеча' : `${71 - hover} ч назад`}
        </span>
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
        className="min-h-0 w-full flex-1"
        onPointerMove={move}
        onPointerLeave={() => setHover(null)}
        role="img"
        aria-label={`Демонстрационный график ${item.token}, свечи по часу`}
      >
        {[0.2, 0.4, 0.6, 0.8].map((row) => (
          <line
            key={row}
            x1={0}
            x2={width}
            y1={(height - volumeH) * row}
            y2={(height - volumeH) * row}
            stroke="var(--ws-line)"
            vectorEffect="non-scaling-stroke"
          />
        ))}
        {data.map((d, index) => {
          const up = d.c >= d.o;
          const color = up ? 'var(--ws-up)' : 'var(--ws-down)';
          const x = index * step + step / 2;
          return (
            <g key={index} opacity={hover === null || hover === index ? 1 : 0.55}>
              <line
                x1={x}
                x2={x}
                y1={y(d.h)}
                y2={y(d.l)}
                stroke={color}
                vectorEffect="non-scaling-stroke"
              />
              <rect
                x={x - step * 0.32}
                width={step * 0.64}
                y={y(Math.max(d.o, d.c))}
                height={Math.max(1, Math.abs(y(d.o) - y(d.c)))}
                fill={color}
                rx={1}
              />
              <rect
                x={x - step * 0.32}
                width={step * 0.64}
                y={height - (d.v / vMax) * volumeH}
                height={(d.v / vMax) * volumeH}
                fill={color}
                opacity={0.28}
              />
            </g>
          );
        })}
        <line
          x1={0}
          x2={width}
          y1={y(last.c)}
          y2={y(last.c)}
          stroke="var(--ws-accent)"
          strokeDasharray="3 4"
          vectorEffect="non-scaling-stroke"
        />
        {hover !== null && (
          <line
            x1={hover * step + step / 2}
            x2={hover * step + step / 2}
            y1={0}
            y2={height}
            stroke="var(--ws-line-strong)"
            vectorEffect="non-scaling-stroke"
          />
        )}
      </svg>
    </div>
  );
}

type Line = { kind: 'cmd' | 'ok' | 'out' | 'warn' | 'muted'; text: string };

function script(item: Item, question: string): Line[] {
  const supports = item.evidence.filter((e) => e.verdict === 'supports').length;
  const against = item.evidence.filter((e) => e.verdict === 'contradicts').length;
  return [
    { kind: 'cmd', text: question },
    { kind: 'muted', text: `→ morpho.analyze_token ${item.token} --window 24h` },
    {
      kind: 'ok',
      text: `✓ объём ${item.metrics[0]?.value ?? '—'} (${item.metrics[0]?.delta ?? '—'}), ликвидность ${item.metrics[1]?.value ?? '—'}`,
    },
    { kind: 'muted', text: `→ morpho.wallet_activity ${item.token} --top 10` },
    {
      kind: 'ok',
      text: `✓ кошельки ${item.metrics[2]?.value ?? '—'}, топ-10 держат ${item.metrics[3]?.value ?? '—'}`,
    },
    { kind: 'muted', text: '→ news.context --since 48h' },
    { kind: 'ok', text: '✓ 3 упоминания, без подтверждённых событий' },
    {
      kind: 'out',
      text: `Итог: аргументов за — ${supports}, против — ${against}. ${against >= supports ? 'Вывод о новом спросе преждевременный.' : 'Спрос выглядит устойчивее, но нужна проверка переводов.'}`,
    },
    { kind: 'warn', text: 'демо: агент и рыночные данные не подключены' },
  ];
}

function AgentTerminal({ item }: { item: Item }) {
  const [lines, setLines] = useState<Line[]>([
    { kind: 'muted', text: 'Morpho agent 0.1 · MCP: analyze_token, wallet_activity, news.context' },
    { kind: 'muted', text: 'Введите вопрос или /help' },
  ]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const scroll = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  useEffect(() => {
    scroll.current?.scrollTo({ top: 1e6 });
  }, [lines]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const run = (raw: string) => {
    const text = raw.trim();
    if (!text || busy) return;
    if (text === '/help') {
      setLines((v) => [
        ...v,
        { kind: 'cmd', text },
        {
          kind: 'out',
          text: '/analyze — разобрать открытый токен · /clear — очистить · любой вопрос — агенту',
        },
      ]);
      return;
    }
    if (text === '/clear') return setLines([]);
    const out = script(item, text === '/analyze' ? `Разбери ${item.token}` : text);
    setBusy(true);
    out.forEach((line, index) =>
      timers.current.push(
        window.setTimeout(() => {
          setLines((v) => [...v, line]);
          if (index === out.length - 1) setBusy(false);
        }, index * 380),
      ),
    );
  };

  const color: Record<Line['kind'], string> = {
    cmd: 'text-ws-ink',
    ok: 'text-ws-up',
    out: 'text-ws-ink',
    warn: 'text-ws-new',
    muted: 'text-ws-ink-3',
  };
  return (
    <aside aria-label="Терминал агента" className="flex h-full flex-col bg-ws-sunken">
      <div className="flex h-9 shrink-0 items-center gap-2 border-b border-ws-line px-3 text-[12px]">
        <ButterflyMark size={12} />
        <span className="font-medium">Агент</span>
        <span className="text-ws-ink-3">терминал</span>
        <span className="ml-auto flex items-center gap-1.5 text-ws-ink-3">
          <span
            className={cn('size-1.5 rounded-full', busy ? 'animate-pulse bg-ws-new' : 'bg-ws-up')}
          />
          {busy ? 'работает' : 'готов'}
        </span>
      </div>
      <div className="flex flex-wrap gap-1.5 border-b border-ws-line px-3 py-2">
        {['/analyze', `Кто стоит за объёмом ${item.token}?`, 'Чего не хватает для вывода?'].map(
          (q) => (
            <button
              key={q}
              type="button"
              disabled={busy}
              onClick={() => run(q)}
              className="rounded-md border border-ws-line-strong px-2 py-0.5 font-mono text-[11px] text-ws-ink-2 hover:border-ws-accent disabled:opacity-50"
            >
              {q}
            </button>
          ),
        )}
      </div>
      <div
        ref={scroll}
        className="min-h-0 flex-1 space-y-1 overflow-y-auto px-3 py-3 font-mono text-[12px] leading-[1.6]"
        aria-live="polite"
      >
        {lines.map((line, index) => (
          <div key={index} className={cn('ws-enter whitespace-pre-wrap', color[line.kind])}>
            {line.kind === 'cmd' && <span className="text-ws-accent">morpho › </span>}
            {line.text}
          </div>
        ))}
      </div>
      <form
        className="flex items-center gap-2 border-t border-ws-line px-3 py-2.5 font-mono text-[12.5px]"
        onSubmit={(event) => {
          event.preventDefault();
          run(input);
          setInput('');
        }}
      >
        <span className="text-ws-accent">morpho ›</span>
        <input
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder={busy ? 'агент работает…' : 'спросите или /help'}
          aria-label="Команда агенту"
          className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-ws-ink-3"
        />
      </form>
    </aside>
  );
}

function TreeGroup({
  title,
  list,
  active,
  onOpen,
}: {
  title: string;
  list: Item[];
  active: string;
  onOpen: (id: string) => void;
}) {
  const [open, setOpen] = useState(true);
  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex h-6 w-full items-center gap-1 px-2 text-[11.5px] font-semibold tracking-wide text-ws-ink-2"
      >
        {open ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
        <Folder size={13} className="text-ws-ink-3" />
        {title}
      </button>
      {open &&
        list.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onOpen(item.id)}
            className={cn(
              'flex h-6 w-full items-center gap-2 pr-2 pl-7 text-left text-[12.5px]',
              active === item.id ? 'bg-ws-selected text-ws-ink' : 'text-ws-ink-2 hover:bg-ws-hover',
            )}
          >
            <FileText size={13} style={{ color: item.hue }} />
            <span className="truncate">
              {item.token}
              <span className="text-ws-ink-3">.{item.view === 'theses' ? 'thesis' : 'sol'}</span>
            </span>
            <span
              className={cn(
                'ml-auto font-mono text-[10.5px]',
                item.metrics[0]?.delta?.startsWith('−') ? 'text-ws-down' : 'text-ws-up',
              )}
            >
              {item.view === 'signals' ? item.metrics[0]?.delta : ''}
            </span>
          </button>
        ))}
    </div>
  );
}

export function StudioApp() {
  const [tabs, setTabs] = useState(['SIG-142', 'SIG-141', 'SIG-139']);
  const [active, setActive] = useState('SIG-142');
  const [panel, setPanel] = useState<'signals' | 'log'>('signals');
  const item = items.find((entry) => entry.id === active) ?? items[0];
  useEffect(() => {
    if (!document.body.dataset.theme) document.body.dataset.theme = 'black';
  }, []);
  const open = (id: string) => {
    setTabs((value) => (value.includes(id) ? value : [...value, id]));
    setActive(id);
  };
  const close = (id: string) => {
    const next = tabs.filter((tab) => tab !== id);
    setTabs(next);
    if (active === id && next.length) setActive(next[next.length - 1]);
  };

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-ws-chrome text-ws-ink">
      {/* Title bar */}
      <header className="drag flex h-9 shrink-0 items-center gap-3 border-b border-ws-line px-3 text-[12px]">
        <ButterflyMark size={14} />
        <span className="font-semibold">Morpho Studio</span>
        <span className="rounded bg-ws-sunken px-1.5 text-[10.5px] text-ws-ink-3">демо</span>
        <div className="no-drag mx-auto flex h-6 w-[min(420px,40vw)] items-center gap-2 rounded-md border border-ws-line bg-ws-sheet px-2 text-ws-ink-3">
          <Search size={12} /> Поиск токена или команды
          <span className="ml-auto font-mono text-[10.5px]">Ctrl K</span>
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        {/* Activity bar */}
        <nav
          aria-label="Разделы"
          className="flex w-11 shrink-0 flex-col items-center gap-1 border-r border-ws-line py-2 text-ws-ink-3"
        >
          {[Radar, Lightbulb, Bot].map((Icon, index) => (
            <span
              key={index}
              className={cn(
                'grid size-8 place-items-center rounded-md',
                index === 0 && 'bg-ws-hover text-ws-ink',
              )}
            >
              <Icon size={17} strokeWidth={1.6} />
            </span>
          ))}
          <span className="mt-auto grid size-8 place-items-center">
            <Settings size={17} strokeWidth={1.6} />
          </span>
        </nav>

        {/* Explorer */}
        <aside
          aria-label="Проводник"
          className="w-[230px] shrink-0 overflow-y-auto border-r border-ws-line py-2"
        >
          <div className="px-3 pb-2 text-[11px] font-semibold tracking-wider text-ws-ink-3">
            ПРОВОДНИК
          </div>
          <TreeGroup title="signals" list={signals} active={active} onOpen={open} />
          <TreeGroup title="theses" list={theses} active={active} onOpen={open} />
        </aside>

        {/* Editor */}
        <main className="flex min-w-0 flex-1 flex-col bg-ws-sheet">
          <div
            role="tablist"
            className="flex h-9 shrink-0 items-stretch overflow-x-auto border-b border-ws-line bg-ws-chrome"
          >
            {tabs.map((id) => {
              const tab = items.find((entry) => entry.id === id)!;
              return (
                <div
                  key={id}
                  className={cn(
                    'group flex items-center gap-2 border-r border-ws-line pr-1.5 pl-3 text-[12.5px]',
                    active === id
                      ? 'bg-ws-sheet text-ws-ink shadow-[inset_0_1px_0_var(--ws-accent)]'
                      : 'text-ws-ink-3',
                  )}
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={active === id}
                    onClick={() => setActive(id)}
                    className="flex items-center gap-2"
                  >
                    <span className="size-2 rounded-full" style={{ background: tab.hue }} />
                    {tab.token}
                    <span className="text-ws-ink-3">
                      .{tab.view === 'theses' ? 'thesis' : 'sol'}
                    </span>
                  </button>
                  <button
                    type="button"
                    aria-label={`Закрыть ${tab.token}`}
                    onClick={() => close(id)}
                    className="grid size-5 place-items-center rounded opacity-0 group-hover:opacity-100 hover:bg-ws-hover"
                  >
                    <X size={12} />
                  </button>
                </div>
              );
            })}
          </div>

          {/* Headline numbers */}
          <div className="flex flex-wrap items-end gap-x-8 gap-y-2 px-5 pt-4 pb-2">
            <div>
              <div className="text-[12px] text-ws-ink-3">{item.token} / SOL · условный токен</div>
              <div className="mt-0.5 flex items-baseline gap-3">
                <span className="ws-num text-[30px] font-semibold tracking-[-0.03em]">
                  {fmt(basePrice[item.token] ?? 0.01)}
                </span>
                <span
                  className={cn(
                    'ws-num text-[15px] font-medium',
                    item.metrics[0]?.delta?.startsWith('−') ? 'text-ws-down' : 'text-ws-up',
                  )}
                >
                  {item.metrics[0]?.delta ?? ''}
                </span>
              </div>
            </div>
            {item.metrics.map((metric) => (
              <div key={metric.label}>
                <div className="text-[11.5px] text-ws-ink-3">{metric.label}</div>
                <div className="ws-num text-[15px] font-medium">{metric.value}</div>
              </div>
            ))}
            <div className="ml-auto flex rounded-md border border-ws-line text-[11.5px]">
              {['1ч', '4ч', '1д', '1н'].map((frame, index) => (
                <span
                  key={frame}
                  className={cn('px-2.5 py-1', index === 0 && 'bg-ws-hover text-ws-ink')}
                >
                  {frame}
                </span>
              ))}
            </div>
          </div>
          <Chart item={item} />

          {/* Bottom panel */}
          <div className="h-[190px] shrink-0 border-t border-ws-line">
            <div className="flex h-8 items-center gap-4 px-4 text-[11.5px] font-semibold tracking-wide">
              {(
                [
                  ['signals', 'СИГНАЛЫ'],
                  ['log', 'ЖУРНАЛ'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setPanel(id)}
                  className={cn(
                    'h-full border-b',
                    panel === id
                      ? 'border-ws-accent text-ws-ink'
                      : 'border-transparent text-ws-ink-3',
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="h-[158px] overflow-y-auto px-4 pb-2 font-mono text-[12px]">
              {panel === 'signals'
                ? item.evidence.map((entry) => (
                    <div key={entry.text} className="flex gap-3 py-1">
                      <span
                        className={
                          entry.verdict === 'supports'
                            ? 'text-ws-up'
                            : entry.verdict === 'contradicts'
                              ? 'text-ws-down'
                              : 'text-ws-new'
                        }
                      >
                        {entry.verdict === 'supports'
                          ? '✓ за'
                          : entry.verdict === 'contradicts'
                            ? '✕ против'
                            : '? открыто'}
                      </span>
                      <span className="text-ws-ink">{entry.text}</span>
                      <span className="ml-auto text-ws-ink-3">{entry.source}</span>
                    </div>
                  ))
                : item.activity.map((entry, index) => (
                    <div key={index} className="flex gap-3 py-1">
                      <span className="text-ws-ink-3">{entry.time}</span>
                      <span className={entry.kind === 'agent' ? 'text-ws-ink-2' : 'text-ws-ink'}>
                        {entry.actor} {entry.text}
                      </span>
                    </div>
                  ))}
            </div>
          </div>
        </main>

        {/* Agent terminal */}
        <div className="w-[380px] shrink-0 border-l border-ws-line">
          <AgentTerminal key={item.id} item={item} />
        </div>
      </div>

      {/* Status bar */}
      <footer className="flex h-6 shrink-0 items-center gap-4 bg-ws-accent px-3 font-mono text-[11px] text-ws-sheet">
        <span>● solana-mainnet (демо)</span>
        <span>engine: готов</span>
        <span>MCP: 3 инструмента</span>
        <span className="ml-auto">
          {item.token} · 1ч · {item.id}
        </span>
      </footer>
    </div>
  );
}

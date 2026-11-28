import { useState } from 'react';
import type { ReactNode } from 'react';
import {
  ChevronDown,
  Eye,
  Inbox,
  Lightbulb,
  PanelLeftClose,
  Radar,
  Search,
  SquarePen,
  Workflow,
} from 'lucide-react';
import type { ViewId } from '../data';
import { items, views, watchlist } from '../data';
import { cn } from '../../lib/cn';
import { isWindows } from '../platform';
import type { Theme } from '../../lib/theme';
import { themes } from '../../lib/theme';
import { ButterflyMark, Keycap, TokenMark, ToolButton } from './ui';

const icons: Record<ViewId, typeof Inbox> = {
  inbox: Inbox,
  signals: Radar,
  theses: Lightbulb,
  watchlist: Eye,
  agents: Workflow,
};

function Section({ title, children }: { title: string; children: ReactNode }) {
  const [open, setOpen] = useState(true);
  return (
    <div className="mt-5">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="group flex h-7 w-full items-center gap-1 rounded-md px-2.5 text-[12px] font-semibold text-ws-ink-3 hover:text-ws-ink-2"
      >
        {title}
        <ChevronDown
          size={12}
          aria-hidden="true"
          className={cn('opacity-0 transition group-hover:opacity-100', !open && '-rotate-90')}
        />
      </button>
      {open && <div className="mt-0.5 flex flex-col gap-px">{children}</div>}
    </div>
  );
}

export function Sidebar({
  view,
  theme,
  onView,
  onOpenPalette,
  onAsk,
  onHide,
  onTheme,
}: {
  view: ViewId;
  theme: Theme;
  onView: (view: ViewId) => void;
  onOpenPalette: () => void;
  onAsk: () => void;
  onHide: () => void;
  onTheme: (theme: Theme) => void;
}) {
  const count = (id: ViewId) =>
    id === 'inbox'
      ? items.filter((item) => item.unread).length
      : items.filter((item) => item.view === id).length;

  return (
    <aside
      aria-label="Навигация"
      className="flex h-full w-[244px] shrink-0 flex-col bg-ws-chrome px-2.5"
    >
      {/* Window controls live in the sidebar, as in native macOS apps. */}
      <div className="drag flex h-[52px] shrink-0 items-center gap-2 pl-2">
        <span className={cn('flex gap-2', isWindows && 'hidden')} aria-hidden="true">
          {['#ff5f57', '#febc2e', '#28c840'].map((color) => (
            <span
              key={color}
              className="size-3 rounded-full"
              style={{ background: color, boxShadow: 'inset 0 0 0 0.5px rgb(0 0 0 / 0.18)' }}
            />
          ))}
        </span>
        <ToolButton
          label="Скрыть боковую панель"
          shortcut="⌘\"
          onClick={onHide}
          className="ml-auto"
        >
          <PanelLeftClose size={16} strokeWidth={1.75} />
        </ToolButton>
      </div>

      <div className="flex items-center gap-1">
        <button
          type="button"
          className="flex min-w-0 flex-1 items-center gap-2.5 rounded-lg px-2 py-1.5 text-left hover:bg-ws-hover"
        >
          <ButterflyMark size={18} />
          <span className="truncate text-[13.5px] font-semibold tracking-[-0.01em]">Morpho</span>
          <span className="rounded bg-ws-sunken px-1.5 py-px text-[10.5px] font-medium text-ws-ink-3">
            демо
          </span>
        </button>
        <ToolButton label="Новое исследование" shortcut="C" onClick={onAsk}>
          <SquarePen size={16} strokeWidth={1.75} />
        </ToolButton>
      </div>

      <button
        type="button"
        onClick={onOpenPalette}
        className="mt-2 flex h-8 items-center gap-2.5 rounded-lg px-2.5 text-[13.5px] text-ws-ink-2 hover:bg-ws-hover"
      >
        <Search size={16} strokeWidth={1.75} aria-hidden="true" />
        Поиск
        <span className="ml-auto flex gap-0.5">
          <Keycap>⌘</Keycap>
          <Keycap>K</Keycap>
        </span>
      </button>

      <nav className="mt-2 flex flex-col gap-px" aria-label="Разделы">
        {views.map(({ id, label, shortcut }) => {
          const Icon = icons[id];
          const active = view === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onView(id)}
              aria-current={active ? 'page' : undefined}
              title={`${label} (${shortcut})`}
              className={cn(
                'flex h-8 items-center gap-2.5 rounded-lg px-2.5 text-[13.5px] transition-colors',
                active
                  ? 'bg-ws-sheet font-medium text-ws-ink shadow-[0_0_0_1px_var(--ws-line),0_1px_2px_var(--ws-line)]'
                  : 'text-ws-ink-2 hover:bg-ws-hover hover:text-ws-ink',
              )}
            >
              <Icon
                size={16}
                strokeWidth={1.75}
                aria-hidden="true"
                className={active ? 'text-ws-accent' : undefined}
              />
              {label}
              <span className="ws-num ml-auto text-[12px] text-ws-ink-3">{count(id) || ''}</span>
            </button>
          );
        })}
      </nav>

      <Section title="Watchlist">
        {watchlist.map((entry) => (
          <div
            key={entry.token}
            className="flex h-8 items-center gap-2.5 rounded-lg px-2.5 text-[13.5px] text-ws-ink-2 hover:bg-ws-hover"
          >
            <TokenMark token={entry.token} hue={entry.hue} size={16} />
            {entry.token}
            <span className="ws-num ml-auto text-[12px] text-ws-up">{entry.change}</span>
          </div>
        ))}
      </Section>

      <Section title="Агенты">
        {[
          { name: 'Аналитик', state: 'работает', live: true },
          { name: 'Наблюдатель', state: 'ждёт', live: false },
        ].map((agent) => (
          <div
            key={agent.name}
            className="flex h-8 items-center gap-2.5 rounded-lg px-2.5 text-[13.5px] hover:bg-ws-hover"
          >
            <span className="relative grid size-4 place-items-center" aria-hidden="true">
              <span
                className={cn('size-2 rounded-full', agent.live ? 'bg-ws-up' : 'bg-ws-line-strong')}
              />
              {agent.live && (
                <span className="absolute size-2 animate-ping rounded-full bg-ws-up opacity-40 motion-reduce:hidden" />
              )}
            </span>
            <span className="text-ws-ink-2">{agent.name}</span>
            <span className="ml-auto truncate text-[12px] text-ws-ink-3">{agent.state}</span>
          </div>
        ))}
      </Section>

      <div className="mt-auto pb-3">
        <p className="px-2.5 pb-3 text-[12px] leading-[1.5] text-ws-ink-3">
          Демо-режим: токены условные, рынок и агенты не подключены.
        </p>
        <div className="flex items-center gap-2 border-t border-ws-line px-1 pt-3">
          <span className="grid size-6 place-items-center rounded-full bg-ws-ink text-[10.5px] font-semibold text-ws-sheet">
            В
          </span>
          <span className="text-[13px] font-medium">Вы</span>
          <a
            href="./index.html"
            className="ml-auto rounded-md px-2 py-1 text-[12px] text-ws-ink-3 hover:bg-ws-hover hover:text-ws-ink"
          >
            Сайт
          </a>
          <div role="radiogroup" aria-label="Тема" className="flex">
            {themes.map((entry) => (
              <button
                key={entry.id}
                type="button"
                role="radio"
                aria-checked={theme === entry.id}
                aria-label={`${entry.label} тема`}
                title={`${entry.label} тема`}
                onClick={() => onTheme(entry.id)}
                className="grid size-7 place-items-center rounded-full hover:bg-ws-hover"
              >
                <span
                  className={cn(
                    'size-3 rounded-full ring-1 ring-ws-line-strong transition-transform',
                    theme === entry.id && 'scale-125 ring-2 ring-ws-accent',
                  )}
                  style={{ background: entry.swatch }}
                />
              </button>
            ))}
          </div>
        </div>
      </div>
    </aside>
  );
}

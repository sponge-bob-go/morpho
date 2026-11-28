import {
  Bot,
  ChevronDown,
  Eye,
  Inbox,
  Lightbulb,
  Plus,
  Radar,
  Search,
  Settings,
} from 'lucide-react';
import type { ViewId } from '../data';
import { items, views, watchlist } from '../data';
import { cn } from '../../lib/cn';
import { Kbd } from './ui';

const icons: Record<ViewId, typeof Inbox> = {
  inbox: Inbox,
  signals: Radar,
  theses: Lightbulb,
  watchlist: Eye,
  agents: Bot,
};

export function Sidebar({
  view,
  onView,
  onOpenPalette,
  onAsk,
}: {
  view: ViewId;
  onView: (view: ViewId) => void;
  onOpenPalette: () => void;
  onAsk: () => void;
}) {
  const count = (id: ViewId) =>
    id === 'inbox'
      ? items.filter((item) => item.unread).length
      : items.filter((item) => item.view === id).length;
  return (
    <aside
      aria-label="Навигация по пространству"
      className="flex h-full w-[236px] shrink-0 flex-col border-r border-app-line bg-app-panel"
    >
      <div className="flex items-center gap-2 px-3 pt-3">
        <button
          type="button"
          className="flex min-w-0 flex-1 items-center gap-2 rounded-md px-1.5 py-1 text-left hover:bg-app-hover"
        >
          <span className="grid size-[22px] place-items-center rounded-md bg-[linear-gradient(135deg,#f4c362,#d9902c)] text-[12px] font-bold text-app shadow-[0_0_16px_-4px_#f4c362]">
            m
          </span>
          <span className="truncate text-[13px] font-medium">Morpho Research</span>
          <ChevronDown size={13} className="text-app-faint" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={onAsk}
          aria-label="Новое исследование"
          title="Новое исследование · C"
          className="grid size-7 place-items-center rounded-md border border-app-line bg-white/[0.03] text-app-muted hover:text-app-ink"
        >
          <Plus size={14} />
        </button>
      </div>
      <button
        type="button"
        onClick={onOpenPalette}
        className="mx-3 mt-3 flex h-7 items-center gap-2 rounded-md px-2 text-[12.5px] text-app-muted hover:bg-app-hover"
      >
        <Search size={13} aria-hidden="true" />
        Поиск
        <span className="ml-auto">
          <Kbd>⌘K</Kbd>
        </span>
      </button>

      <nav className="mt-3 flex flex-col gap-px px-2" aria-label="Разделы">
        {views.map(({ id, label, shortcut }) => {
          const Icon = icons[id];
          const active = view === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onView(id)}
              aria-current={active ? 'page' : undefined}
              title={`${label} · ${shortcut}`}
              className={cn(
                'group flex h-[28px] items-center gap-2.5 rounded-md px-2 text-[13px] transition-colors',
                active
                  ? 'bg-white/[0.07] text-app-ink'
                  : 'text-app-muted hover:bg-app-hover hover:text-app-ink',
              )}
            >
              <Icon size={14} aria-hidden="true" className={active ? 'text-pollen' : undefined} />
              {label}
              <span className="ml-auto text-[11px] text-app-faint tabular-nums">
                {count(id) || ''}
              </span>
            </button>
          );
        })}
      </nav>

      <div className="mt-6 px-4 text-[11px] font-medium text-app-faint">Watchlist</div>
      <div className="mt-1.5 flex flex-col gap-px px-2">
        {watchlist.map((entry) => (
          <div
            key={entry.token}
            className="flex h-[26px] items-center gap-2.5 rounded-md px-2 text-[12.5px] text-app-muted hover:bg-app-hover"
          >
            <span
              className="size-2 rounded-full"
              style={{ background: entry.hue, boxShadow: `0 0 8px ${entry.hue}` }}
              aria-hidden="true"
            />
            <span className="text-app-ink/90">{entry.token}</span>
            <span className="ml-auto font-mono text-[10.5px] text-app-faint">{entry.change}</span>
          </div>
        ))}
      </div>

      <div className="mt-6 px-4 text-[11px] font-medium text-app-faint">Агенты</div>
      <div className="mt-1.5 flex flex-col gap-px px-2">
        {[
          { name: 'Аналитик', state: 'работает', live: true },
          { name: 'Наблюдатель', state: 'ожидает', live: false },
        ].map((agent) => (
          <div
            key={agent.name}
            className="flex h-[26px] items-center gap-2.5 rounded-md px-2 text-[12.5px] text-app-muted hover:bg-app-hover"
          >
            <span
              aria-hidden="true"
              className={cn(
                'size-2 rounded-full',
                agent.live ? 'bg-[#7fd08a] shadow-[0_0_8px_#7fd08a]' : 'bg-app-faint',
              )}
            />
            <span className="text-app-ink/90">{agent.name}</span>
            <span className="ml-auto text-[10.5px] text-app-faint">{agent.state}</span>
          </div>
        ))}
      </div>

      <div className="mt-auto border-t border-app-line p-3">
        <div className="rounded-lg border border-app-line bg-white/[0.02] p-3 text-[11.5px] leading-[1.5] text-app-muted">
          <span className="mb-1 flex items-center gap-1.5 text-app-ink">
            <span className="size-1.5 rounded-full bg-pollen" aria-hidden="true" />
            Демонстрационный режим
          </span>
          Токены условные, рынок и агенты не подключены.
        </div>
        <div className="mt-3 flex items-center gap-2 px-1">
          <span className="grid size-6 place-items-center rounded-full bg-[#2b3a32] text-[10px] font-semibold">
            В
          </span>
          <span className="text-[12.5px]">Вы</span>
          <a href="/" className="ml-auto text-[11.5px] text-app-muted hover:text-app-ink">
            Сайт ↗
          </a>
          <span className="grid size-7 place-items-center text-app-faint" aria-hidden="true">
            <Settings size={14} />
          </span>
        </div>
      </div>
    </aside>
  );
}

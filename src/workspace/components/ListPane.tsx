import { useEffect, useRef } from 'react';
import { ListFilter, SlidersHorizontal } from 'lucide-react';
import type { Item, ViewId } from '../data';
import { statusMeta, statusOrder, views } from '../data';
import { cn } from '../../lib/cn';
import { Owner, PriorityIcon, StatusIcon, TokenMark } from './ui';

export type Filter = 'all' | 'you' | 'agent';

export function ListPane({
  view,
  list,
  selected,
  filter,
  onFilter,
  onSelect,
  onOpen,
}: {
  view: ViewId;
  list: Item[];
  selected: string | null;
  filter: Filter;
  onFilter: (filter: Filter) => void;
  onSelect: (id: string) => void;
  onOpen: () => void;
}) {
  const container = useRef<HTMLDivElement>(null);
  const title = views.find((entry) => entry.id === view)?.label ?? '';

  // Keep the selected row in view while moving with J/K.
  useEffect(() => {
    container.current
      ?.querySelector<HTMLElement>(`[data-row="${selected}"]`)
      ?.scrollIntoView({ block: 'nearest' });
  }, [selected]);

  const groups = statusOrder
    .map((status) => ({ status, rows: list.filter((item) => item.status === status) }))
    .filter((group) => group.rows.length);

  return (
    <section aria-label={title} className="flex h-full min-w-0 flex-col bg-app">
      <div className="flex h-[44px] shrink-0 items-center gap-3 border-b border-app-line px-4">
        <h1 className="text-[13.5px] font-medium">{title}</h1>
        <span className="text-[12px] text-app-faint tabular-nums">{list.length}</span>
        <div
          className="ml-2 flex items-center gap-1"
          role="group"
          aria-label="Фильтр по исполнителю"
        >
          {(
            [
              ['all', 'Все'],
              ['you', 'Мои'],
              ['agent', 'Агента'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={filter === id}
              onClick={() => onFilter(id)}
              className={cn(
                'h-[24px] rounded-md px-2 text-[12px] transition-colors',
                filter === id
                  ? 'bg-white/[0.08] text-app-ink shadow-[inset_0_0_0_1px_#ffffff12]'
                  : 'text-app-muted hover:bg-app-hover hover:text-app-ink',
              )}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="ml-auto flex items-center gap-1 text-app-muted" aria-hidden="true">
          <span className="grid size-7 place-items-center rounded-md hover:bg-app-hover">
            <ListFilter size={14} />
          </span>
          <span className="grid size-7 place-items-center rounded-md hover:bg-app-hover">
            <SlidersHorizontal size={14} />
          </span>
        </div>
      </div>

      <div
        ref={container}
        role="listbox"
        aria-label={`${title}: список`}
        aria-activedescendant={selected ? `row-${selected}` : undefined}
        tabIndex={0}
        className="min-h-0 flex-1 overflow-y-auto pb-6 outline-none"
      >
        {groups.length === 0 && (
          <div className="grid h-full place-items-center p-10 text-center text-app-muted">
            <div>
              <p className="text-[13px] text-app-ink">Здесь пока пусто</p>
              <p className="mt-1 text-[12px]">Смените фильтр или попросите агента найти сигналы.</p>
            </div>
          </div>
        )}
        {groups.map(({ status, rows }) => (
          <div key={status} role="group" aria-label={statusMeta[status].label}>
            <div className="sticky top-0 z-10 flex h-[34px] items-center gap-2 border-b border-app-line bg-app-panel/95 px-4 text-[12.5px] backdrop-blur">
              <StatusIcon status={status} />
              <span className="font-medium">{statusMeta[status].label}</span>
              <span className="text-app-faint tabular-nums">{rows.length}</span>
            </div>
            {rows.map((item) => (
              <div
                key={item.id}
                id={`row-${item.id}`}
                data-row={item.id}
                role="option"
                aria-selected={selected === item.id}
                onClick={() => onSelect(item.id)}
                onDoubleClick={onOpen}
                className="row group flex min-h-[40px] cursor-default items-center gap-3 border-b border-app-line/60 px-4 py-2 text-[13px] sm:py-0"
              >
                <PriorityIcon priority={item.priority} />
                <span className="hidden w-[58px] shrink-0 font-mono text-[11px] text-app-faint sm:inline">
                  {item.id}
                </span>
                <StatusIcon status={item.status} />
                <TokenMark token={item.token} hue={item.hue} />
                <span className="line-clamp-2 min-w-0 flex-1 sm:truncate">
                  <span className="mr-2 text-app-muted">{item.token}</span>
                  {item.title}
                </span>
                {item.unread && (
                  <span
                    className="size-1.5 shrink-0 rounded-full bg-pollen shadow-[0_0_6px_#f4c362]"
                    aria-label="Новое"
                  />
                )}
                <span className="hidden shrink-0 gap-1 min-[1720px]:flex">
                  {item.labels.slice(0, 2).map((label) => (
                    <span
                      key={label}
                      className="rounded-full border border-app-line px-2 py-px text-[11px] text-app-muted"
                    >
                      {label}
                    </span>
                  ))}
                </span>
                <Owner owner={item.owner} />
                <span className="w-[52px] shrink-0 text-right text-[11.5px] whitespace-nowrap text-app-faint">
                  {item.updated}
                </span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}

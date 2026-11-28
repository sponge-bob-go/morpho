import { useEffect, useRef } from 'react';
import type { Item, ViewId } from '../data';
import { statusMeta, statusOrder, views } from '../data';
import { cn } from '../../lib/cn';
import { ButterflyMark, Sparkline, StatusIcon, TokenMark } from './ui';

export type Filter = 'all' | 'you' | 'agent';

export function ListPane({
  view,
  list,
  selected,
  onSelect,
  onOpen,
}: {
  view: ViewId;
  list: Item[];
  selected: string | null;
  onSelect: (id: string) => void;
  onOpen: () => void;
}) {
  const container = useRef<HTMLDivElement>(null);
  const title = views.find((entry) => entry.id === view)?.label ?? '';

  // Keep the selected row in view while moving with J and K.
  useEffect(() => {
    container.current
      ?.querySelector<HTMLElement>(`[data-row="${selected}"]`)
      ?.scrollIntoView({ block: 'nearest' });
  }, [selected]);

  const groups = statusOrder
    .map((status) => ({ status, rows: list.filter((item) => item.status === status) }))
    .filter((group) => group.rows.length);

  return (
    <div
      ref={container}
      role="listbox"
      aria-label={title}
      aria-activedescendant={selected ? `row-${selected}` : undefined}
      tabIndex={0}
      className="@container h-full overflow-y-auto px-2 pt-2 pb-8 outline-none"
    >
      {groups.length === 0 && (
        <div className="grid h-full place-items-center px-8 text-center">
          <div>
            <span className="mx-auto mb-4 block w-fit opacity-60">
              <ButterflyMark size={28} />
            </span>
            <p className="text-[14px] font-medium">Здесь пока пусто</p>
            <p className="mt-1 text-[13px] text-ws-ink-3">
              Смените фильтр или попросите агента найти новые сигналы.
            </p>
          </div>
        </div>
      )}
      {groups.map(({ status, rows }) => (
        <div key={status} role="group" aria-label={statusMeta[status].label} className="mb-3">
          <div className="flex h-8 items-center gap-2 px-3 text-[12.5px]">
            <span className="font-semibold text-ws-ink-2">{statusMeta[status].label}</span>
            <span className="ws-num text-ws-ink-3">{rows.length}</span>
          </div>
          {rows.map((item) => {
            const active = selected === item.id;
            const delta = item.metrics[0]?.delta;
            return (
              <div
                key={item.id}
                id={`row-${item.id}`}
                data-row={item.id}
                role="option"
                aria-selected={active}
                onClick={() => onSelect(item.id)}
                onDoubleClick={onOpen}
                className={cn(
                  'flex min-h-[44px] cursor-default items-center gap-3 rounded-[9px] px-3 py-2 text-[13.5px] sm:py-0',
                  active ? 'bg-ws-selected' : 'hover:bg-ws-hover',
                )}
              >
                <StatusIcon status={item.status} />
                <TokenMark token={item.token} hue={item.hue} />
                <span className="line-clamp-2 min-w-0 flex-1 sm:truncate">
                  <span className="mr-1.5 font-medium">{item.token}</span>
                  <span className="text-ws-ink-2">{item.title}</span>
                </span>
                {item.unread && (
                  <span
                    className="size-[7px] shrink-0 rounded-full bg-ws-accent"
                    aria-label="Не прочитано"
                  />
                )}
                <span className="hidden items-center gap-3 @md:flex">
                  <Sparkline values={item.chart} />
                  <span
                    className={cn(
                      'ws-num w-[52px] text-right text-[12.5px]',
                      delta?.startsWith('−') ? 'text-ws-down' : 'text-ws-up',
                      !delta && 'invisible',
                    )}
                  >
                    {delta ?? '—'}
                  </span>
                </span>
                <span className="w-[46px] shrink-0 text-right text-[12px] whitespace-nowrap text-ws-ink-3">
                  {item.updated}
                </span>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

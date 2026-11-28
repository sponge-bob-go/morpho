import { List, PanelLeft, PanelRight, Search, Sprout } from 'lucide-react';
import { cn } from '../../lib/cn';
import { isWindowsShell } from '../platform';
import type { Filter } from './ListPane';
import { ToolButton } from './ui';

export type Mode = 'list' | 'meadow';

/**
 * The unified toolbar above the sheet. In Electron this strip is the draggable
 * title region; every control inside opts out with `no-drag`.
 */
export function Toolbar({
  title,
  mode,
  canGrow,
  onMode,
  count,
  filter,
  sidebar,
  agent,
  onFilter,
  onShowSidebar,
  onToggleAgent,
  onOpenPalette,
}: {
  title: string;
  count: number;
  filter: Filter;
  sidebar: boolean;
  agent: boolean;
  mode: Mode;
  canGrow: boolean;
  onMode: (mode: Mode) => void;
  onFilter: (filter: Filter) => void;
  onShowSidebar: () => void;
  onToggleAgent: () => void;
  onOpenPalette: () => void;
}) {
  return (
    <header
      className={cn(
        'drag flex h-[52px] shrink-0 items-center gap-3 pr-3 pl-3 md:pl-1',
        isWindowsShell && 'pr-[150px]',
      )}
    >
      {!sidebar && (
        <ToolButton label="Показать боковую панель" shortcut="⌘\" onClick={onShowSidebar}>
          <PanelLeft size={16} strokeWidth={1.75} />
        </ToolButton>
      )}
      <h1 className="text-[15px] font-semibold tracking-[-0.015em]">{title}</h1>
      <span className="ws-num text-[13px] text-ws-ink-3">{count}</span>

      <div
        role="group"
        aria-label="Чьи исследования показывать"
        className="no-drag ml-2 hidden h-8 items-center rounded-[9px] bg-ws-hover p-[3px] sm:flex"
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
              'h-full rounded-[7px] px-3 text-[12.5px] transition-[background,color,box-shadow] duration-150',
              filter === id
                ? 'bg-ws-sheet font-medium text-ws-ink shadow-[0_0_0_1px_var(--ws-line),0_1px_2px_var(--ws-line-strong)]'
                : 'text-ws-ink-2 hover:text-ws-ink',
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {canGrow && (
        <div
          role="group"
          aria-label="Вид"
          className="no-drag flex h-8 items-center rounded-[9px] bg-ws-hover p-[3px]"
        >
          {(
            [
              ['list', 'Список', List],
              ['meadow', 'Луг', Sprout],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              aria-pressed={mode === id}
              title={`${label} (V)`}
              onClick={() => onMode(id)}
              className={cn(
                'flex h-full items-center gap-1.5 rounded-[7px] px-2.5 text-[12.5px] transition-[background,color,box-shadow] duration-150',
                mode === id
                  ? 'bg-ws-sheet font-medium text-ws-ink shadow-[0_0_0_1px_var(--ws-line),0_1px_2px_var(--ws-line-strong)]'
                  : 'text-ws-ink-2 hover:text-ws-ink',
              )}
            >
              <Icon size={14} strokeWidth={1.75} aria-hidden="true" />
              <span className="hidden lg:inline">{label}</span>
              <span className="sr-only lg:hidden">{label}</span>
            </button>
          ))}
        </div>
      )}

      <div className="ml-auto flex items-center gap-1">
        <ToolButton label="Поиск и команды" shortcut="⌘K" onClick={onOpenPalette}>
          <Search size={16} strokeWidth={1.75} />
        </ToolButton>
        <ToolButton label="Панель агента" shortcut="⌘L" active={agent} onClick={onToggleAgent}>
          <PanelRight size={16} strokeWidth={1.75} />
        </ToolButton>
      </div>
    </header>
  );
}

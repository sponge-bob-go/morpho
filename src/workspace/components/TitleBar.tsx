import { ChevronLeft, ChevronRight, PanelLeft, PanelRight, Search } from 'lucide-react';
import { IconButton, Kbd } from './ui';

/**
 * Desktop window chrome. In Electron this bar is the draggable region with native
 * traffic lights; in the browser demo the controls are decorative.
 */
export function TitleBar({
  trail,
  sidebar,
  agent,
  onToggleSidebar,
  onToggleAgent,
  onOpenPalette,
}: {
  trail: string[];
  sidebar: boolean;
  agent: boolean;
  onToggleSidebar: () => void;
  onToggleAgent: () => void;
  onOpenPalette: () => void;
}) {
  return (
    <header className="drag relative z-20 flex h-[42px] shrink-0 items-center gap-2 border-b border-app-line bg-app px-3">
      <div className="group flex items-center gap-2 pr-2" aria-hidden="true">
        {['#ff5f57', '#febc2e', '#28c840'].map((color) => (
          <span
            key={color}
            className="size-3 rounded-full opacity-80 ring-1 ring-black/20 group-hover:opacity-100"
            style={{ background: color }}
          />
        ))}
      </div>
      <IconButton label="Боковая панель" shortcut="⌘\" active={sidebar} onClick={onToggleSidebar}>
        <PanelLeft size={15} />
      </IconButton>
      <div className="hidden items-center sm:flex" aria-hidden="true">
        <span className="grid size-7 place-items-center text-app-faint">
          <ChevronLeft size={15} />
        </span>
        <span className="grid size-7 place-items-center text-app-faint">
          <ChevronRight size={15} />
        </span>
      </div>
      <nav
        aria-label="Путь"
        className="no-drag hidden min-w-0 items-center gap-1.5 text-[12.5px] md:flex"
      >
        {trail.map((part, index) => (
          <span key={part} className="flex min-w-0 items-center gap-1.5">
            {index > 0 && <span className="text-app-faint">/</span>}
            <span
              className={index === trail.length - 1 ? 'truncate text-app-ink' : 'text-app-muted'}
            >
              {part}
            </span>
          </span>
        ))}
      </nav>
      <button
        type="button"
        onClick={onOpenPalette}
        className="no-drag absolute left-1/2 hidden h-[28px] w-[min(420px,34vw)] -translate-x-1/2 items-center gap-2 rounded-lg border border-app-line bg-white/[0.03] px-2.5 text-[12.5px] text-app-muted transition-colors hover:border-white/15 hover:bg-white/[0.05] lg:flex"
      >
        <Search size={13} aria-hidden="true" />
        Поиск и команды
        <span className="ml-auto flex gap-1">
          <Kbd>⌘</Kbd>
          <Kbd>K</Kbd>
        </span>
      </button>
      <div className="ml-auto flex items-center gap-1.5">
        <span className="hidden items-center gap-1.5 rounded-full border border-pollen/25 bg-pollen/10 px-2.5 py-0.5 text-[11px] text-pollen-soft sm:flex">
          <span
            className="size-1.5 rounded-full bg-pollen shadow-[0_0_8px_#f4c362]"
            aria-hidden="true"
          />
          Демо-данные
        </span>
        <IconButton label="Поиск и команды" shortcut="⌘K" onClick={onOpenPalette}>
          <Search size={15} />
        </IconButton>
        <IconButton label="Панель агента" shortcut="⌘L" active={agent} onClick={onToggleAgent}>
          <PanelRight size={15} />
        </IconButton>
      </div>
    </header>
  );
}

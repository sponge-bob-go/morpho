export function StatusBar({ count }: { count: number }) {
  return (
    <footer className="flex h-[26px] shrink-0 items-center gap-4 border-t border-app-line bg-app px-3 text-[11px] text-app-faint">
      <span className="flex items-center gap-1.5">
        <span
          className="size-1.5 rounded-full bg-pollen shadow-[0_0_6px_#f4c362]"
          aria-hidden="true"
        />
        Solana · демо-данные
      </span>
      <span className="hidden items-center gap-1.5 sm:flex">
        <span className="size-1.5 rounded-full bg-[#7fd08a]" aria-hidden="true" />
        Analytical engine готов
      </span>
      <span className="hidden md:inline">MCP · 3 инструмента</span>
      <span className="hidden md:inline">{count} в списке</span>
      <span className="ml-auto hidden items-center gap-3 lg:flex">
        <span>
          <kbd className="kbd">J</kbd> <kbd className="kbd">K</kbd> навигация
        </span>
        <span>
          <kbd className="kbd">⌘K</kbd> команды
        </span>
        <span>
          <kbd className="kbd">⌘L</kbd> агент
        </span>
      </span>
    </footer>
  );
}

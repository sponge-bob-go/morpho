import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, CornerDownLeft, Search } from 'lucide-react';
import type { Item } from '../data';
import { cn } from '../../lib/cn';
import { StatusIcon, TokenMark } from './ui';

export type Command = {
  id: string;
  group: 'Действия' | 'Перейти' | 'Сигналы и гипотезы';
  label: string;
  hint?: string;
  item?: Item;
  run: () => void;
};

/** ⌘K: one place to jump anywhere or run any action, fully keyboard driven. */
export function CommandPalette({
  commands,
  onClose,
}: {
  commands: Command[];
  onClose: () => void;
}) {
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);

  const results = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    return commands.filter((command) => {
      const haystack =
        `${command.label} ${command.hint ?? ''} ${command.item?.token ?? ''} ${command.item?.id ?? ''}`.toLowerCase();
      return words.every((word) => haystack.includes(word));
    });
  }, [commands, query]);

  useEffect(() => input.current?.focus(), []);
  useEffect(() => setActive(0), [query]);
  useEffect(() => {
    list.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const run = (command?: Command) => {
    if (!command) return;
    onClose();
    command.run();
  };

  let lastGroup = '';
  return (
    <div
      className="palette-backdrop fixed inset-0 z-50 flex items-start justify-center px-4 pt-[14vh]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Поиск и команды"
        className="palette-panel w-full max-w-[620px] overflow-hidden rounded-2xl bg-app-raised"
        onKeyDown={(event) => {
          if (event.key === 'Escape') onClose();
          if (event.key === 'ArrowDown') {
            event.preventDefault();
            setActive((value) => Math.min(results.length - 1, value + 1));
          }
          if (event.key === 'ArrowUp') {
            event.preventDefault();
            setActive((value) => Math.max(0, value - 1));
          }
          if (event.key === 'Enter') {
            event.preventDefault();
            run(results[active]);
          }
        }}
      >
        <div className="flex items-center gap-3 border-b border-app-line px-4">
          <Search size={16} className="text-app-muted" aria-hidden="true" />
          <input
            ref={input}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Найти сигнал, гипотезу или команду…"
            aria-label="Поиск и команды"
            aria-controls="palette-results"
            aria-activedescendant={results[active] ? `cmd-${results[active].id}` : undefined}
            role="combobox"
            aria-expanded="true"
            className="h-[52px] flex-1 bg-transparent text-[15px] outline-none placeholder:text-app-faint"
          />
          <kbd className="kbd">Esc</kbd>
        </div>
        <div
          ref={list}
          id="palette-results"
          role="listbox"
          className="max-h-[min(420px,56vh)] overflow-y-auto p-2"
        >
          {results.length === 0 && (
            <p className="px-3 py-8 text-center text-[13px] text-app-muted">
              Ничего не найдено. Попробуйте название токена или «агент».
            </p>
          )}
          {results.map((command, index) => {
            const header = command.group !== lastGroup;
            lastGroup = command.group;
            return (
              <div key={command.id}>
                {header && (
                  <div className="px-3 pt-3 pb-1.5 text-[11px] font-medium text-app-faint">
                    {command.group}
                  </div>
                )}
                <div
                  id={`cmd-${command.id}`}
                  data-index={index}
                  role="option"
                  aria-selected={index === active}
                  onMouseMove={() => setActive(index)}
                  onClick={() => run(command)}
                  className={cn(
                    'flex h-[38px] cursor-default items-center gap-3 rounded-lg px-3 text-[13px]',
                    index === active ? 'bg-white/[0.07] text-app-ink' : 'text-app-ink/85',
                  )}
                >
                  {command.item ? (
                    <>
                      <StatusIcon status={command.item.status} />
                      <TokenMark token={command.item.token} hue={command.item.hue} />
                      <span className="font-mono text-[11px] text-app-faint">
                        {command.item.id}
                      </span>
                    </>
                  ) : (
                    <ArrowRight size={14} className="text-app-faint" aria-hidden="true" />
                  )}
                  <span className="min-w-0 flex-1 truncate">{command.label}</span>
                  {command.hint && (
                    <span className="text-[11.5px] text-app-faint">{command.hint}</span>
                  )}
                  {index === active && (
                    <CornerDownLeft size={13} className="text-app-muted" aria-hidden="true" />
                  )}
                </div>
              </div>
            );
          })}
        </div>
        <div className="flex items-center gap-4 border-t border-app-line px-4 py-2 text-[11px] text-app-faint">
          <span className="flex items-center gap-1.5">
            <kbd className="kbd">↑</kbd>
            <kbd className="kbd">↓</kbd> выбрать
          </span>
          <span className="flex items-center gap-1.5">
            <kbd className="kbd">↵</kbd> открыть
          </span>
          <span className="ml-auto">Morpho · демо</span>
        </div>
      </div>
    </div>
  );
}

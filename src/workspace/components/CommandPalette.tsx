import { useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Search } from 'lucide-react';
import type { Item } from '../data';
import { cn } from '../../lib/cn';
import { Keycap, StatusIcon, TokenMark } from './ui';

export type Command = {
  id: string;
  group: 'Действия' | 'Перейти' | 'Сигналы и гипотезы';
  label: string;
  keys?: string[];
  icon?: ReactNode;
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
        `${command.label} ${command.item?.token ?? ''} ${command.item?.id ?? ''}`.toLowerCase();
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
      className="ws-overlay fixed inset-0 z-50 flex items-start justify-center px-4 pt-[16vh]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Поиск и команды"
        className="ws-pop ws-palette w-full max-w-[600px] overflow-hidden rounded-2xl"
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
        <div className="flex items-center gap-3 border-b border-ws-line px-4">
          <Search size={17} strokeWidth={1.75} className="text-ws-ink-3" aria-hidden="true" />
          <input
            ref={input}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Сигнал, гипотеза или команда"
            aria-label="Поиск и команды"
            aria-controls="palette-results"
            aria-activedescendant={results[active] ? `cmd-${results[active].id}` : undefined}
            role="combobox"
            aria-expanded="true"
            className="h-[54px] flex-1 bg-transparent text-[16px] tracking-[-0.01em] outline-none placeholder:text-ws-ink-3"
          />
        </div>
        <div
          ref={list}
          id="palette-results"
          role="listbox"
          className="max-h-[min(400px,52vh)] overflow-y-auto p-1.5"
        >
          {results.length === 0 && (
            <p className="px-3 py-10 text-center text-[13.5px] text-ws-ink-3">
              Ничего не нашлось. Попробуйте название токена или «агент».
            </p>
          )}
          {results.map((command, index) => {
            const header = command.group !== lastGroup;
            lastGroup = command.group;
            return (
              <div key={command.id}>
                {header && (
                  <div className="px-3 pt-3 pb-1 text-[12px] font-medium text-ws-ink-3">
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
                    'flex h-10 cursor-default items-center gap-3 rounded-[10px] px-3 text-[13.5px]',
                    index === active ? 'bg-ws-selected' : '',
                  )}
                >
                  {command.item ? (
                    <>
                      <StatusIcon status={command.item.status} />
                      <TokenMark token={command.item.token} hue={command.item.hue} size={18} />
                    </>
                  ) : (
                    <span className="grid size-[18px] place-items-center text-ws-ink-2">
                      {command.icon}
                    </span>
                  )}
                  <span className="min-w-0 flex-1 truncate">
                    {command.item && (
                      <span className="mr-1.5 font-medium">{command.item.token}</span>
                    )}
                    <span className={command.item ? 'text-ws-ink-2' : undefined}>
                      {command.label}
                    </span>
                  </span>
                  {command.keys && (
                    <span className="flex gap-0.5">
                      {command.keys.map((key) => (
                        <Keycap key={key}>{key}</Keycap>
                      ))}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
        <div className="flex items-center gap-4 border-t border-ws-line bg-ws-sunken px-4 py-2.5 text-[12px] text-ws-ink-3">
          <span className="flex items-center gap-1.5">
            <Keycap>↑</Keycap>
            <Keycap>↓</Keycap>
            выбрать
          </span>
          <span className="flex items-center gap-1.5">
            <Keycap>↵</Keycap>
            открыть
          </span>
          <span className="flex items-center gap-1.5">
            <Keycap>esc</Keycap>
            закрыть
          </span>
        </div>
      </div>
    </div>
  );
}

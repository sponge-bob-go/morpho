import { forwardRef, useEffect, useRef, useState } from 'react';
import {
  ArrowUp,
  AtSign,
  Check,
  ChevronDown,
  ChevronRight,
  History,
  Plus,
  Sparkles,
  X,
} from 'lucide-react';
import type { Item, Message } from '../data';
import { initialConversation } from '../data';
import { cn } from '../../lib/cn';

function Tools({ tools }: { tools: NonNullable<Extract<Message, { role: 'agent' }>['tools']> }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-lg border border-app-line bg-white/[0.02]">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="flex w-full items-center gap-2 px-2.5 py-1.5 text-left text-[12px] text-app-muted hover:text-app-ink"
      >
        {open ? (
          <ChevronDown size={13} aria-hidden="true" />
        ) : (
          <ChevronRight size={13} aria-hidden="true" />
        )}
        Вызвано инструментов: {tools.length}
        <Check size={12} className="ml-auto text-[#7fd08a]" aria-hidden="true" />
      </button>
      {open && (
        <ul className="border-t border-app-line px-2.5 py-2">
          {tools.map((tool) => (
            <li key={tool.name} className="flex items-center gap-2 py-0.5 font-mono text-[11px]">
              <span className="size-1.5 rounded-full bg-[#7fd08a]" aria-hidden="true" />
              <span className="text-[#bfe0b8]">{tool.name}</span>
              <span className="truncate text-app-faint">{tool.detail}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

const reply = (item: Item | null): Extract<Message, { role: 'agent' }> => ({
  role: 'agent',
  tools: [
    { name: 'morpho.analyze_token', detail: `${item?.token ?? 'рынок'} · 24ч` },
    { name: 'morpho.wallet_activity', detail: 'переводы · 48ч' },
  ],
  text: item
    ? `По ${item.id}: ${item.evidence.filter((entry) => entry.verdict === 'supports').length} аргумент(а) за, ${item.evidence.filter((entry) => entry.verdict === 'contradicts').length} против. Вывод пока преждевременный — предлагаю зафиксировать открытый вопрос и наблюдать за ним. Это демонстрационный ответ, агент не подключён.`
    : 'Это демонстрационный ответ: агент и рыночные данные в этом интерфейсе не подключены.',
});

/** Cursor-style agent side panel: conversation, collapsible tool calls, composer with context. */
export const AgentPane = forwardRef<
  HTMLTextAreaElement,
  { item: Item | null; onClose: () => void }
>(function AgentPane({ item, onClose }, composer) {
  const [messages, setMessages] = useState<Message[]>(initialConversation);
  const [draft, setDraft] = useState('');
  const [thinking, setThinking] = useState(false);
  const scroll = useRef<HTMLDivElement>(null);
  const timer = useRef(0);

  useEffect(() => {
    scroll.current?.scrollTo({ top: scroll.current.scrollHeight, behavior: 'smooth' });
  }, [messages, thinking]);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const send = () => {
    const text = draft.trim();
    if (!text || thinking) return;
    setMessages((value) => [
      ...value,
      { role: 'user', text, context: item ? [item.id, item.token] : [] },
    ]);
    setDraft('');
    setThinking(true);
    timer.current = window.setTimeout(() => {
      setMessages((value) => [...value, reply(item)]);
      setThinking(false);
    }, 1400);
  };

  return (
    <aside
      aria-label="Агент"
      className="flex h-full w-full flex-col border-l border-app-line bg-app-panel"
    >
      <div className="flex h-[44px] shrink-0 items-center gap-2 border-b border-app-line px-3">
        <button
          type="button"
          className="flex items-center gap-1.5 rounded-md px-1.5 py-1 text-[12.5px] font-medium hover:bg-app-hover"
        >
          <Sparkles size={13} className="text-pollen" aria-hidden="true" />
          Аналитик
          <ChevronDown size={12} className="text-app-faint" aria-hidden="true" />
        </button>
        <div className="ml-auto flex items-center gap-0.5 text-app-muted">
          <button
            type="button"
            aria-label="Новый диалог"
            onClick={() => setMessages([])}
            className="grid size-7 place-items-center rounded-md hover:bg-app-hover hover:text-app-ink"
          >
            <Plus size={14} />
          </button>
          <span className="grid size-7 place-items-center" aria-hidden="true">
            <History size={14} />
          </span>
          <button
            type="button"
            aria-label="Закрыть панель агента"
            onClick={onClose}
            className="grid size-7 place-items-center rounded-md hover:bg-app-hover hover:text-app-ink"
          >
            <X size={14} />
          </button>
        </div>
      </div>

      <div
        ref={scroll}
        className="min-h-0 flex-1 space-y-5 overflow-y-auto px-4 py-4"
        aria-live="polite"
      >
        {messages.length === 0 && (
          <div className="pt-10 text-center text-[12.5px] text-app-muted">
            <Sparkles size={18} className="mx-auto mb-3 text-pollen" aria-hidden="true" />
            Спросите о сигнале, гипотезе или рынке.
            <br />
            Агент покажет, какие инструменты вызвал.
          </div>
        )}
        {messages.map((message, index) =>
          message.role === 'user' ? (
            <div
              key={index}
              className="rounded-xl border border-app-line bg-white/[0.04] px-3 py-2.5"
            >
              {message.context && message.context.length > 0 && (
                <div className="mb-1.5 flex flex-wrap gap-1">
                  {message.context.map((entry) => (
                    <span
                      key={entry}
                      className="inline-flex items-center gap-1 rounded bg-white/[0.06] px-1.5 py-px font-mono text-[10.5px] text-app-muted"
                    >
                      <AtSign size={10} aria-hidden="true" />
                      {entry}
                    </span>
                  ))}
                </div>
              )}
              <p className="text-[13px] leading-[1.55]">{message.text}</p>
            </div>
          ) : (
            <div key={index} className="space-y-2.5">
              {message.tools && <Tools tools={message.tools} />}
              <p className="text-[13px] leading-[1.65] text-app-ink/90">{message.text}</p>
            </div>
          ),
        )}
        {thinking && (
          <div className="thinking flex items-center gap-1 text-[12px] text-app-muted">
            <Sparkles size={12} className="mr-1 text-pollen" aria-hidden="true" />
            Агент сопоставляет данные
            <span>.</span>
            <span>.</span>
            <span>.</span>
          </div>
        )}
      </div>

      <form
        className="m-3 rounded-xl border border-app-line bg-app-raised p-2 transition-colors focus-within:border-pollen/40 focus-within:shadow-[0_0_0_3px_#f4c36214]"
        onSubmit={(event) => {
          event.preventDefault();
          send();
        }}
      >
        {item && (
          <div className="mb-1.5 flex gap-1 px-1">
            <span className="inline-flex items-center gap-1 rounded border border-app-line px-1.5 py-px font-mono text-[10.5px] text-app-muted">
              <span
                className="size-1.5 rounded-full"
                style={{ background: item.hue }}
                aria-hidden="true"
              />
              {item.id}
            </span>
          </div>
        )}
        <textarea
          ref={composer}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && (event.metaKey || event.ctrlKey || !event.shiftKey)) {
              event.preventDefault();
              send();
            }
          }}
          rows={2}
          placeholder="Спросите агента… @ — добавить контекст"
          aria-label="Сообщение агенту"
          className="block w-full resize-none bg-transparent px-1 text-[13px] leading-[1.5] outline-none placeholder:text-app-faint"
        />
        <div className="mt-1 flex items-center gap-1.5 px-0.5">
          <span className="rounded-md border border-app-line px-1.5 py-px text-[11px] text-app-muted">
            Agent
          </span>
          <span className="text-[11px] text-app-faint">MCP · 3 инструмента</span>
          <button
            type="submit"
            disabled={!draft.trim() || thinking}
            aria-label="Отправить"
            className={cn(
              'ml-auto grid size-7 place-items-center rounded-lg transition-colors',
              draft.trim() && !thinking
                ? 'bg-pollen text-app shadow-[0_0_16px_-4px_#f4c362]'
                : 'bg-white/[0.06] text-app-faint',
            )}
          >
            <ArrowUp size={14} />
          </button>
        </div>
      </form>
    </aside>
  );
});

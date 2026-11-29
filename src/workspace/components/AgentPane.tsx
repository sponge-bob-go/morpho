import { forwardRef, useEffect, useRef, useState } from 'react';
import { ArrowUp, Check, ChevronRight, Plus, X } from 'lucide-react';
import type { Item, Message } from '../data';
import { initialConversation } from '../data';
import { cn } from '../../lib/cn';
import { ButterflyMark, ToolButton } from './ui';

type AgentMessage = Extract<Message, { role: 'agent' }>;

function Steps({ tools }: { tools: NonNullable<AgentMessage['tools']> }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="mt-3">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="-ml-1 flex items-center gap-1 rounded-md px-1 py-0.5 text-[12.5px] text-ws-ink-3 hover:text-ws-ink-2"
      >
        <ChevronRight
          size={13}
          aria-hidden="true"
          className={cn('transition-transform duration-150', open && 'rotate-90')}
        />
        Проверено источников: {tools.length}
      </button>
      {open && (
        <ol className="mt-1.5 ml-1 space-y-1.5 border-l border-ws-line pl-3">
          {tools.map((tool) => (
            <li key={tool.name} className="flex items-start gap-2 text-[12.5px]">
              <Check size={13} className="mt-0.5 shrink-0 text-ws-up" aria-hidden="true" />
              <span>
                <span className="text-ws-ink-2">
                  {tool.name.replace('morpho.', '').replace('news.', '')}
                </span>
                <span className="block text-ws-ink-3">{tool.detail}</span>
              </span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

const reply = (item: Item | null): AgentMessage => ({
  role: 'agent',
  tools: [
    { name: 'morpho.analyze_token', detail: `${item?.token ?? 'Рынок'}, последние 24 часа` },
    { name: 'morpho.wallet_activity', detail: 'Переводы за 48 часов' },
  ],
  text: item
    ? `По ${item.id} пока ${item.evidence.filter((entry) => entry.verdict === 'supports').length} аргумент за и ${item.evidence.filter((entry) => entry.verdict === 'contradicts').length} против. Вывод делать рано: предлагаю записать открытый вопрос в журнал и вернуться к нему после следующего обновления. Это демонстрационный ответ, агент не подключён.`
    : 'Это демонстрационный ответ: агент и рыночные данные здесь не подключены.',
});

/** The agent as a conversation in the margin of the research, not a chat app. */
export const AgentPane = forwardRef<
  HTMLTextAreaElement,
  { item: Item | null; onClose: () => void }
>(function AgentPane({ item, onClose }, composer) {
  const [messages, setMessages] = useState<Message[]>(initialConversation);
  const [draft, setDraft] = useState('');
  const [thinking, setThinking] = useState(false);
  const [live, setLive] = useState<{ reply: AgentMessage; tools: number; typed: number } | null>(
    null,
  );
  const scroll = useRef<HTMLDivElement>(null);
  const timer = useRef(0);

  useEffect(() => {
    scroll.current?.scrollTo({ top: scroll.current.scrollHeight, behavior: 'smooth' });
  }, [messages, thinking]);
  useEffect(() => () => window.clearInterval(timer.current), []);

  const send = (preset?: string) => {
    const text = (preset ?? draft).trim();
    if (!text || thinking) return;
    setMessages((value) => [...value, { role: 'user', text, context: item ? [item.token] : [] }]);
    setDraft('');
    setThinking(true);
    const answer = reply(item);
    const tools = answer.tools?.length ?? 0;
    let tick = 0;
    setLive({ reply: answer, tools: 0, typed: 0 });
    window.clearInterval(timer.current);
    timer.current = window.setInterval(() => {
      tick += 1;
      // First the tool calls resolve one by one, then the answer streams in.
      const shownTools = Math.min(tools, Math.floor(tick / 14));
      const typed =
        tick > tools * 14 + 6 ? Math.min(answer.text.length, (tick - tools * 14 - 6) * 4) : 0;
      setLive({ reply: answer, tools: shownTools, typed });
      if (typed >= answer.text.length) {
        window.clearInterval(timer.current);
        setMessages((value) => [...value, answer]);
        setLive(null);
        setThinking(false);
      }
    }, 30);
  };

  return (
    <aside aria-label="Агент" className="flex h-full w-full flex-col bg-ws-sheet">
      <div className="flex h-12 shrink-0 items-center gap-2.5 border-b border-ws-line px-4">
        <ButterflyMark size={15} />
        <span className="text-[13.5px] font-semibold">Аналитик</span>
        <span className="text-[12.5px] text-ws-ink-3">агент Morpho</span>
        <div className="ml-auto flex items-center">
          <ToolButton label="Новый разговор" onClick={() => setMessages([])}>
            <Plus size={16} strokeWidth={1.75} />
          </ToolButton>
          <ToolButton label="Закрыть панель агента" onClick={onClose}>
            <X size={16} strokeWidth={1.75} />
          </ToolButton>
        </div>
      </div>

      {item && (
        <div className="border-b border-ws-line px-4 py-3">
          <div className="text-[11.5px] text-ws-ink-3">Контекст</div>
          <div className="mt-1.5 flex items-center gap-2 rounded-xl bg-ws-sunken px-3 py-2.5">
            <span
              className="size-2 shrink-0 rounded-full"
              style={{ background: item.hue }}
              aria-hidden="true"
            />
            <span className="text-[13px] font-semibold">{item.token}</span>
            <span className="truncate text-[12.5px] text-ws-ink-2">{item.title}</span>
          </div>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {[
              'Что изменилось за сутки?',
              'Чего не хватает для вывода?',
              'Кто стоит за объёмом?',
            ].map((q) => (
              <button
                key={q}
                type="button"
                disabled={thinking}
                onClick={() => send(q)}
                className="rounded-full border border-ws-line-strong px-2.5 py-1 text-[12px] text-ws-ink-2 transition-colors hover:border-ws-accent hover:text-ws-ink disabled:opacity-50"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      )}
      <div ref={scroll} className="min-h-0 flex-1 overflow-y-auto px-5 py-5" aria-live="polite">
        {messages.length === 0 && (
          <div className="pt-12 text-center">
            <span className="mx-auto mb-4 block w-fit opacity-70">
              <ButterflyMark size={26} />
            </span>
            <p className="text-[14px] font-medium">О чём спросить?</p>
            <p className="mx-auto mt-1.5 max-w-[240px] text-[13px] leading-[1.55] text-ws-ink-3">
              Агент проверит данные и покажет, на какие источники опирается вывод.
            </p>
          </div>
        )}
        <div className="space-y-6">
          {messages.map((message, index) =>
            message.role === 'user' ? (
              <div key={index}>
                <p className="text-[14px] leading-[1.45] font-semibold tracking-[-0.01em]">
                  {message.text}
                </p>
                {message.context && message.context.length > 0 && (
                  <p className="mt-1 text-[12px] text-ws-ink-3">о {message.context.join(', ')}</p>
                )}
              </div>
            ) : (
              <div key={index} className="ws-slide">
                <p className="text-[13.5px] leading-[1.65] text-ws-ink-2">{message.text}</p>
                {message.tools && <Steps tools={message.tools} />}
              </div>
            ),
          )}
          {live && (
            <div className="ws-slide space-y-2.5">
              <ul className="space-y-1.5">
                {live.reply.tools?.map((tool, index) => (
                  <li key={tool.name} className="flex items-center gap-2 text-[12.5px]">
                    {index < live.tools ? (
                      <Check size={13} className="text-ws-up" aria-hidden="true" />
                    ) : (
                      <span
                        className="size-[13px] animate-spin rounded-full border-[1.5px] border-ws-line-strong border-t-ws-accent"
                        aria-hidden="true"
                      />
                    )}
                    <span className={index < live.tools ? 'text-ws-ink-2' : 'thinking-text'}>
                      {tool.name.replace('morpho.', '').replace('news.', '')}
                    </span>
                    <span className="truncate text-ws-ink-3">{tool.detail}</span>
                  </li>
                ))}
              </ul>
              {live.typed > 0 ? (
                <p className="text-[13.5px] leading-[1.65] text-ws-ink-2">
                  {live.reply.text.slice(0, live.typed)}
                  <span className="ml-0.5 inline-block h-[1em] w-[2px] translate-y-[2px] animate-pulse bg-ws-accent" />
                </p>
              ) : (
                <p className="thinking-text text-[13.5px]">Сопоставляю данные</p>
              )}
            </div>
          )}
        </div>
      </div>

      <form
        className="m-3 rounded-[14px] bg-ws-sheet p-2.5 shadow-[0_0_0_1px_var(--ws-line-strong),0_8px_24px_-16px_var(--ws-line-strong)] transition-shadow focus-within:shadow-[0_0_0_1px_var(--ws-accent),0_0_0_4px_var(--ws-selected)]"
        onSubmit={(event) => {
          event.preventDefault();
          send();
        }}
      >
        <textarea
          ref={composer}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.shiftKey) {
              event.preventDefault();
              send();
            }
          }}
          rows={2}
          placeholder={item ? `Спросить про ${item.token}…` : 'Спросить агента…'}
          aria-label="Сообщение агенту"
          className="block w-full resize-none bg-transparent px-1 text-[13.5px] leading-[1.5] outline-none placeholder:text-ws-ink-3"
        />
        <div className="mt-1.5 flex items-center gap-2">
          {item && (
            <span className="flex h-6 items-center gap-1.5 rounded-md bg-ws-sunken px-2 text-[12px] text-ws-ink-2">
              <span
                className="size-1.5 rounded-full"
                style={{ background: item.hue }}
                aria-hidden="true"
              />
              {item.id}
            </span>
          )}
          <button
            type="submit"
            disabled={!draft.trim() || thinking}
            aria-label="Отправить"
            className={cn(
              'ml-auto grid size-7 place-items-center rounded-lg transition-colors',
              draft.trim() && !thinking ? 'bg-ws-ink text-ws-sheet' : 'bg-ws-hover text-ws-ink-3',
            )}
          >
            <ArrowUp size={14} />
          </button>
        </div>
      </form>
    </aside>
  );
});

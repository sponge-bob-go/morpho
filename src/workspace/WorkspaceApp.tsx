import type React from 'react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Globe, List, MessageSquarePlus, PanelLeft, PanelRight, Sprout } from 'lucide-react';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { cn } from '../lib/cn';
import type { Theme } from '../lib/theme';
import { saveTheme } from '../lib/theme';
import type { ViewId } from './data';
import { items, statusOrder, views } from './data';
import { Sidebar } from './components/Sidebar';
import { Toolbar } from './components/Toolbar';
import type { Mode } from './components/Toolbar';
import { Meadow } from './components/Meadow';
import { ListPane } from './components/ListPane';
import type { Filter } from './components/ListPane';
import { DetailPane } from './components/DetailPane';
import { AgentPane } from './components/AgentPane';
import { CommandPalette } from './components/CommandPalette';
import type { Command } from './components/CommandPalette';

const typing = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName));

/**
 * Morpho Workspace — a field journal for market research, built as a desktop
 * (Electron-style) client. Interface only, on illustrative data.
 *
 * Layout: linen chrome with the sidebar and toolbar; the work itself sits on a white
 * sheet split into the list, the selected signal and, on demand, the agent.
 */
export function WorkspaceApp() {
  const wide = useMediaQuery('(min-width: 1280px)');
  const medium = useMediaQuery('(min-width: 1024px)');
  const [view, setView] = useState<ViewId>('signals');
  const [filter, setFilter] = useState<Filter>('all');
  const [mode, setMode] = useState<Mode>('list');
  const [selected, setSelected] = useState<string | null>('SIG-142');
  const [sidebar, setSidebar] = useState(true);
  const [agent, setAgent] = useState(false);
  const [palette, setPalette] = useState(false);
  const [listWidth, setListWidth] = useState<number | null>(null);
  const [toast, setToast] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [theme, setTheme] = useState<Theme>('beige');
  const composer = useRef<HTMLTextAreaElement>(null);
  const pendingG = useRef(0);

  // Theme: chosen before paint by app.html (saved choice or system), shared with the site.
  useEffect(() => {
    setTheme((document.body.dataset.theme as Theme) || 'beige');
  }, []);
  const chooseTheme = (next: Theme) => {
    setTheme(next);
    saveTheme(next);
    document.body.dataset.theme = next;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute(
        'content',
        next === 'black' ? '#111513' : next === 'white' ? '#f3f3f1' : '#ebeae3',
      );
  };

  // A demo notification arrives a little after start and leaves by itself.
  useEffect(() => {
    const show = window.setTimeout(() => setToast(true), 7000);
    const hide = window.setTimeout(() => setToast(false), 15000);
    return () => {
      window.clearTimeout(show);
      window.clearTimeout(hide);
    };
  }, []);

  const startResize = (event: React.PointerEvent<HTMLDivElement>) => {
    const list = event.currentTarget.previousElementSibling as HTMLElement | null;
    if (!list) return;
    const startX = event.clientX;
    const startWidth = list.getBoundingClientRect().width;
    const move = (moveEvent: PointerEvent) =>
      setListWidth(Math.min(820, Math.max(280, startWidth + moveEvent.clientX - startX)));
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      document.body.style.cursor = '';
    };
    document.body.style.cursor = 'col-resize';
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };

  // Panels open by default only where they fit beside the list.
  useEffect(() => {
    if (!window.matchMedia('(min-width: 1024px)').matches) setSidebar(false);
    if (window.matchMedia('(min-width: 1280px)').matches) setAgent(true);
  }, []);

  const list = useMemo(
    () =>
      items
        .filter(
          (item) =>
            (view === 'inbox'
              ? item.unread
              : view === 'watchlist'
                ? item.view === 'signals'
                : item.view === view) &&
            (filter === 'all' || item.owner === filter),
        )
        // Same order as the grouped list on screen, so J and K move visually down.
        .sort((a, b) => statusOrder.indexOf(a.status) - statusOrder.indexOf(b.status)),
    [view, filter],
  );
  const current = items.find((item) => item.id === selected) ?? null;
  const canGrow = list.some((item) => item.vitals);
  const meadow = mode === 'meadow' && canGrow;
  // The butterfly rests on the plant the agent is investigating right now.
  const perchedToken =
    items.find((item) => item.view === 'agents' && item.status === 'investigating')?.token ?? null;

  useEffect(() => {
    if (!list.some((item) => item.id === selected)) setSelected(list[0]?.id ?? null);
  }, [list, selected]);

  const openAgent = useCallback(() => {
    setAgent(true);
    requestAnimationFrame(() => composer.current?.focus());
  }, []);

  const move = useCallback(
    (step: number) => {
      if (!list.length) return;
      const index = list.findIndex((item) => item.id === selected);
      const next = list[Math.min(list.length - 1, Math.max(0, (index === -1 ? 0 : index) + step))];
      setSelected(next.id);
    },
    [list, selected],
  );

  useEffect(() => {
    const keydown = (event: KeyboardEvent) => {
      const mod = event.metaKey || event.ctrlKey;
      const key = event.key.toLowerCase();
      if (mod && key === 'k') {
        event.preventDefault();
        setPalette((value) => !value);
        return;
      }
      if (mod && key === 'l') {
        event.preventDefault();
        if (agent && document.activeElement === composer.current) setAgent(false);
        else openAgent();
        return;
      }
      if (mod && event.key === '\\') {
        event.preventDefault();
        setSidebar((value) => !value);
        return;
      }
      if (palette || typing(event.target) || mod || event.altKey) return;
      if (pendingG.current && Date.now() - pendingG.current < 900) {
        pendingG.current = 0;
        const target = { i: 'inbox', s: 'signals', t: 'theses', w: 'watchlist', a: 'agents' }[
          key
        ] as ViewId | undefined;
        if (target) setView(target);
        return;
      }
      if (key === 'g') pendingG.current = Date.now();
      else if (key === 'v') setMode((value) => (value === 'list' ? 'meadow' : 'list'));
      else if (key === 'j' || event.key === 'ArrowDown') {
        event.preventDefault();
        move(1);
      } else if (key === 'k' || event.key === 'ArrowUp') {
        event.preventDefault();
        move(-1);
      } else if (event.key === 'Enter') setDetailOpen(true);
      else if (key === 'c') {
        event.preventDefault();
        openAgent();
      } else if (event.key === 'Escape') {
        if (!medium && detailOpen) setDetailOpen(false);
        else if (!wide && agent) setAgent(false);
      }
    };
    window.addEventListener('keydown', keydown);
    return () => window.removeEventListener('keydown', keydown);
  }, [agent, detailOpen, medium, move, openAgent, palette, wide]);

  const commands: Command[] = useMemo(
    () => [
      {
        id: 'ask',
        group: 'Действия',
        label: 'Спросить агента',
        keys: ['⌘', 'L'],
        icon: <MessageSquarePlus size={15} strokeWidth={1.75} />,
        run: openAgent,
      },
      {
        id: 'sidebar',
        group: 'Действия',
        label: 'Показать или скрыть боковую панель',
        keys: ['⌘', '\\'],
        icon: <PanelLeft size={15} strokeWidth={1.75} />,
        run: () => setSidebar((value) => !value),
      },
      {
        id: 'agent-panel',
        group: 'Действия',
        label: 'Показать или скрыть агента',
        icon: <PanelRight size={15} strokeWidth={1.75} />,
        run: () => setAgent((value) => !value),
      },
      {
        id: 'meadow',
        group: 'Действия',
        label: 'Показать луг сигналов',
        keys: ['V'],
        icon: <Sprout size={15} strokeWidth={1.75} />,
        run: () => {
          setView('signals');
          setMode('meadow');
        },
      },
      {
        id: 'list-mode',
        group: 'Действия',
        label: 'Показать список',
        icon: <List size={15} strokeWidth={1.75} />,
        run: () => setMode('list'),
      },
      {
        id: 'site',
        group: 'Действия',
        label: 'Открыть сайт Morpho',
        icon: <Globe size={15} strokeWidth={1.75} />,
        run: () => (window.location.href = './index.html'),
      },
      ...views.map((entry) => ({
        id: `view-${entry.id}`,
        group: 'Перейти' as const,
        label: entry.label,
        keys: entry.shortcut.split(' '),
        run: () => setView(entry.id),
      })),
      ...items.map((item) => ({
        id: `item-${item.id}`,
        group: 'Сигналы и гипотезы' as const,
        label: item.title,
        item,
        run: () => {
          setView(item.view);
          setFilter('all');
          setSelected(item.id);
          setDetailOpen(true);
        },
      })),
    ],
    [openAgent],
  );

  const viewLabel = views.find((entry) => entry.id === view)?.label ?? '';
  const showDetail = medium || detailOpen;
  const showList = medium || !detailOpen;

  return (
    <div className="flex h-dvh overflow-hidden">
      {sidebar && (
        <>
          {!medium && (
            <button
              type="button"
              aria-label="Закрыть боковую панель"
              onClick={() => setSidebar(false)}
              className="ws-overlay absolute inset-0 z-30"
            />
          )}
          <div
            className={cn(
              'h-full',
              !medium && 'ws-slide absolute inset-y-0 left-0 z-40 shadow-2xl',
            )}
          >
            <Sidebar
              view={view}
              theme={theme}
              onView={(next) => {
                setView(next);
                setDetailOpen(false);
                if (!medium) setSidebar(false);
              }}
              onOpenPalette={() => setPalette(true)}
              onAsk={openAgent}
              onHide={() => setSidebar(false)}
              onTheme={chooseTheme}
            />
          </div>
        </>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <Toolbar
          title={viewLabel}
          count={list.length}
          filter={filter}
          mode={mode}
          canGrow={canGrow}
          onMode={setMode}
          sidebar={sidebar && medium}
          agent={agent}
          onFilter={setFilter}
          onShowSidebar={() => setSidebar(true)}
          onToggleAgent={() => setAgent((value) => !value)}
          onOpenPalette={() => setPalette(true)}
        />
        <main className="ws-sheet relative flex min-h-0 flex-1 overflow-hidden md:mr-2 md:mb-2 md:rounded-xl">
          {showList && (
            <div
              className={cn(
                'h-full min-w-0',
                medium
                  ? cn(
                      'border-r border-ws-line',
                      !meadow && 'max-w-[560px]',
                      meadow
                        ? agent && wide
                          ? 'w-[46%] min-w-[420px]'
                          : 'w-[56%] min-w-[480px] max-w-[760px]'
                        : agent && wide
                          ? 'w-[36%] min-w-[300px]'
                          : 'w-[44%] min-w-[360px]',
                    )
                  : 'flex-1',
              )}
              style={
                medium && listWidth
                  ? { width: listWidth, maxWidth: 'none', minWidth: 0 }
                  : undefined
              }
            >
              {meadow ? (
                <Meadow
                  list={list}
                  selected={selected}
                  perchedToken={perchedToken}
                  onSelect={(id) => {
                    setSelected(id);
                    if (!medium) setDetailOpen(true);
                  }}
                  onOpen={() => setDetailOpen(true)}
                />
              ) : (
                <ListPane
                  view={view}
                  list={list}
                  selected={selected}
                  onSelect={(id) => {
                    setSelected(id);
                    if (!medium) setDetailOpen(true);
                  }}
                  onOpen={() => setDetailOpen(true)}
                />
              )}
            </div>
          )}
          {medium && showList && (
            <div
              role="separator"
              aria-orientation="vertical"
              aria-label="Изменить ширину списка"
              onPointerDown={startResize}
              onDoubleClick={() => setListWidth(null)}
              className="group relative -ml-px w-0 shrink-0 cursor-col-resize"
            >
              <span className="absolute inset-y-0 -left-1.5 w-3" />
              <span className="absolute inset-y-0 left-0 w-px bg-transparent transition-colors group-hover:bg-ws-accent" />
            </div>
          )}
          {showDetail && (
            <div className="h-full min-w-0 flex-1">
              <DetailPane
                key={current?.id ?? 'empty'}
                item={current}
                onBack={medium ? undefined : () => setDetailOpen(false)}
              />
            </div>
          )}
          {agent && (
            <div
              className={cn(
                'ws-slide h-full w-[340px] shrink-0 border-l border-ws-line',
                !wide && 'absolute inset-y-0 right-0 z-20 max-w-full shadow-[var(--ws-pop-shadow)]',
              )}
            >
              <AgentPane ref={composer} item={current} onClose={() => setAgent(false)} />
            </div>
          )}
        </main>
      </div>

      {toast && (
        <button
          type="button"
          onClick={() => {
            setToast(false);
            setView('signals');
            setFilter('all');
            setSelected('SIG-137');
          }}
          className="ws-pop ws-toast fixed bottom-5 left-5 md:left-[264px] z-40 flex w-[320px] items-start gap-3 rounded-2xl p-3.5 text-left"
        >
          <span className="relative mt-1 grid size-2.5 place-items-center" aria-hidden="true">
            <span className="absolute size-2.5 animate-ping rounded-full bg-ws-new opacity-50" />
            <span className="size-2 rounded-full bg-ws-new" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[13px] font-semibold">Новый сигнал: LICHEN</span>
            <span className="block text-[12.5px] text-ws-ink-2">
              Быстрый приток держателей. Открыть?
            </span>
            <span className="mt-1 block text-[11px] text-ws-ink-3">демо-уведомление</span>
          </span>
        </button>
      )}
      {palette && <CommandPalette commands={commands} onClose={() => setPalette(false)} />}
    </div>
  );
}

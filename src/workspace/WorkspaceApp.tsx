import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Globe, List, MessageSquarePlus, PanelLeft, PanelRight, Sprout } from 'lucide-react';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { cn } from '../lib/cn';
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

const themeKey = 'morpho-workspace-theme';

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
  const [detailOpen, setDetailOpen] = useState(false);
  const [dark, setDark] = useState(false);
  const composer = useRef<HTMLTextAreaElement>(null);
  const pendingG = useRef(0);

  // Theme: a saved choice wins, otherwise follow the system.
  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(themeKey);
    } catch {
      /* Storage can be unavailable; the system preference still applies. */
    }
    setDark(saved ? saved === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches);
  }, []);
  useEffect(() => {
    document.body.classList.toggle('dark', dark);
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', dark ? '#111513' : '#ebeae3');
  }, [dark]);
  const toggleTheme = () =>
    setDark((value) => {
      try {
        localStorage.setItem(themeKey, value ? 'light' : 'dark');
      } catch {
        /* The toggle still works for this session. */
      }
      return !value;
    });

  // Panels open by default only where they fit beside the list.
  useEffect(() => {
    if (!window.matchMedia('(min-width: 1024px)').matches) setSidebar(false);
    if (window.matchMedia('(min-width: 1600px)').matches) setAgent(true);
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
        run: () => (window.location.href = '/'),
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
              dark={dark}
              onView={(next) => {
                setView(next);
                setDetailOpen(false);
                if (!medium) setSidebar(false);
              }}
              onOpenPalette={() => setPalette(true)}
              onAsk={openAgent}
              onHide={() => setSidebar(false)}
              onToggleTheme={toggleTheme}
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
          {showDetail && (
            <div className="h-full min-w-0 flex-1">
              <DetailPane
                item={current}
                onBack={medium ? undefined : () => setDetailOpen(false)}
                onAsk={openAgent}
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

      {palette && <CommandPalette commands={commands} onClose={() => setPalette(false)} />}
    </div>
  );
}

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { cn } from '../lib/cn';
import type { ViewId } from './data';
import { items, statusOrder, views } from './data';
import { TitleBar } from './components/TitleBar';
import { Sidebar } from './components/Sidebar';
import { ListPane } from './components/ListPane';
import type { Filter } from './components/ListPane';
import { DetailPane } from './components/DetailPane';
import { AgentPane } from './components/AgentPane';
import { CommandPalette } from './components/CommandPalette';
import type { Command } from './components/CommandPalette';
import { StatusBar } from './components/StatusBar';

const typing = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName));

/**
 * Morpho Workspace — a desktop-style (Electron) research client, interface only.
 * Three panes like Linear (navigation · list · detail) plus a Cursor-like agent panel,
 * a ⌘K command palette and keyboard navigation throughout.
 */
export function WorkspaceApp() {
  const wide = useMediaQuery('(min-width: 1280px)');
  const medium = useMediaQuery('(min-width: 1024px)');
  const [view, setView] = useState<ViewId>('signals');
  const [filter, setFilter] = useState<Filter>('all');
  const [selected, setSelected] = useState<string | null>('SIG-142');
  const [sidebar, setSidebar] = useState(true);
  const [agent, setAgent] = useState(true);
  const [palette, setPalette] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const composer = useRef<HTMLTextAreaElement>(null);
  const pendingG = useRef(0);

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
        // Same order as the grouped list on screen, so J/K move visually down.
        .sort((a, b) => statusOrder.indexOf(a.status) - statusOrder.indexOf(b.status)),
    [view, filter],
  );
  const current = items.find((item) => item.id === selected) ?? null;

  // Panels open by default only where they fit beside the list.
  useEffect(() => {
    if (!window.matchMedia('(min-width: 1024px)').matches) setSidebar(false);
    if (!window.matchMedia('(min-width: 1280px)').matches) setAgent(false);
  }, []);

  // Keep a valid selection when the list changes.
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
      if (mod && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setPalette((value) => !value);
        return;
      }
      if (mod && event.key.toLowerCase() === 'l') {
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
      const key = event.key.toLowerCase();
      if (pendingG.current && Date.now() - pendingG.current < 900) {
        pendingG.current = 0;
        const target = { i: 'inbox', s: 'signals', t: 'theses', w: 'watchlist', a: 'agents' }[
          key
        ] as ViewId | undefined;
        if (target) setView(target);
        return;
      }
      if (key === 'g') pendingG.current = Date.now();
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
      { id: 'ask', group: 'Действия', label: 'Спросить агента', hint: '⌘L', run: openAgent },
      { id: 'new', group: 'Действия', label: 'Новое исследование', hint: 'C', run: openAgent },
      {
        id: 'sidebar',
        group: 'Действия',
        label: 'Показать или скрыть боковую панель',
        hint: '⌘\\',
        run: () => setSidebar((value) => !value),
      },
      {
        id: 'agent-panel',
        group: 'Действия',
        label: 'Показать или скрыть панель агента',
        run: () => setAgent((value) => !value),
      },
      {
        id: 'site',
        group: 'Действия',
        label: 'Открыть сайт Morpho',
        run: () => (window.location.href = '/'),
      },
      ...views.map((entry) => ({
        id: `view-${entry.id}`,
        group: 'Перейти' as const,
        label: entry.label,
        hint: entry.shortcut,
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
    <div className="flex h-dvh flex-col overflow-hidden">
      <TitleBar
        trail={['Morpho Research', viewLabel, ...(current ? [current.id] : [])]}
        sidebar={sidebar}
        agent={agent}
        onToggleSidebar={() => setSidebar((value) => !value)}
        onToggleAgent={() => setAgent((value) => !value)}
        onOpenPalette={() => setPalette(true)}
      />
      <div className="relative flex min-h-0 flex-1">
        {sidebar && (
          <>
            {!medium && (
              <button
                type="button"
                aria-label="Закрыть боковую панель"
                onClick={() => setSidebar(false)}
                className="palette-backdrop absolute inset-0 z-30"
              />
            )}
            <div className={cn('h-full', !medium && 'absolute inset-y-0 left-0 z-40 shadow-2xl')}>
              <Sidebar
                view={view}
                onView={(next) => {
                  setView(next);
                  setDetailOpen(false);
                  if (!medium) setSidebar(false);
                }}
                onOpenPalette={() => setPalette(true)}
                onAsk={openAgent}
              />
            </div>
          </>
        )}
        <main className="flex min-w-0 flex-1">
          {showList && (
            <div
              className={cn(
                'h-full min-w-0',
                medium ? 'w-[46%] max-w-[600px] min-w-[380px] border-r border-app-line' : 'flex-1',
              )}
            >
              <ListPane
                view={view}
                list={list}
                selected={selected}
                filter={filter}
                onFilter={setFilter}
                onSelect={(id) => {
                  setSelected(id);
                  if (!medium) setDetailOpen(true);
                }}
                onOpen={() => setDetailOpen(true)}
              />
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
        </main>
        {agent && (
          <div
            className={cn(
              'h-full w-[360px] shrink-0',
              !wide &&
                'absolute inset-y-0 right-0 z-40 max-w-full shadow-[-30px_0_60px_-20px_#000000aa]',
            )}
          >
            <AgentPane ref={composer} item={current} onClose={() => setAgent(false)} />
          </div>
        )}
      </div>
      <StatusBar count={list.length} />
      {palette && <CommandPalette commands={commands} onClose={() => setPalette(false)} />}
    </div>
  );
}

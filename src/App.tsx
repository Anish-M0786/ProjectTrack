import React, { useEffect, useMemo } from 'react';
import { useStore } from './store/useStore';
import { applyFilters, applySort, groupByStatus } from './utils/filterUtils';
import { KanbanBoard } from './components/kanban/KanbanBoard';
import { ListView } from './components/list/ListView';
import { TimelineView } from './components/timeline/TimelineView';
import { FilterBar } from './components/filters/FilterBar';
import { AvatarsBar } from './components/collaboration/AvatarsBar';
import { useDragAndDrop } from './hooks/useDragAndDrop';
import { useCollaboration } from './hooks/useCollaboration';
import type { ViewType } from './types';

const VIEW_TABS: { id: ViewType; label: string; icon: string }[] = [
  { id: 'kanban',   label: 'Kanban',   icon: '⬛' },
  { id: 'list',     label: 'List',     icon: '☰' },
  { id: 'timeline', label: 'Timeline', icon: '📅' },
];

function App() {
  const tasks        = useStore((s) => s.tasks);
  const activeView   = useStore((s) => s.activeView);
  const setView      = useStore((s) => s.setView);
  const filters      = useStore((s) => s.filters);
  const setFilters   = useStore((s) => s.setFilters);
  const clearFilters = useStore((s) => s.clearFilters);
  const sort         = useStore((s) => s.sort);
  const initFromURL  = useStore((s) => s.initFromURL);

  const { onPointerDown, onPointerMove, onPointerUp } = useDragAndDrop();
  const { users, userPresence, totalActive } = useCollaboration();

  // Init filters from URL on mount
  useEffect(() => {
    initFromURL();
  }, []);

  // Handle browser back/forward
  useEffect(() => {
    const handler = () => initFromURL();
    window.addEventListener('popstate', handler);
    return () => window.removeEventListener('popstate', handler);
  }, []);

  // Filtered + sorted tasks (useMemo for performance)
  const filteredTasks = useMemo(() => applyFilters(tasks, filters), [tasks, filters]);
  const sortedTasks = useMemo(() => applySort(filteredTasks, sort), [filteredTasks, sort]);
  const tasksByStatus = useMemo(() => groupByStatus(filteredTasks), [filteredTasks]);

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-[var(--bg-primary)]">
      {/* ── Top navigation bar ── */}
      <header className="flex-shrink-0 flex items-center gap-4 px-6 py-3 border-b border-[var(--border)] bg-[var(--bg-secondary)]/80 backdrop-blur-sm">
        {/* Logo / title */}
        <div className="flex items-center gap-2 mr-2">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[var(--accent)] to-purple-500 flex items-center justify-center text-white font-black text-sm">PT</div>
          <span className="text-sm font-bold text-[var(--text-primary)] hidden sm:block">ProjectTrack</span>
        </div>

        {/* View switcher */}
        <div className="flex items-center bg-[var(--bg-card)] rounded-xl p-1 border border-[var(--border)]">
          {VIEW_TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setView(tab.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 ${
                activeView === tab.id
                  ? 'bg-[var(--accent)] text-white shadow-lg'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]'
              }`}
            >
              <span className="text-[11px]">{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>

        {/* Spacer */}
        <div className="flex-1" />

        {/* Collaboration bar */}
        <AvatarsBar users={users} totalActive={totalActive} />
      </header>

      {/* ── Filter bar ── */}
      <div className="flex-shrink-0 px-6 py-3 border-b border-[var(--border)] bg-[var(--bg-secondary)]/50">
        <FilterBar
          filters={filters}
          onFilterChange={setFilters}
          onClear={clearFilters}
        />
      </div>

      {/* ── Main content area ── */}
      <main className="flex-1 overflow-hidden px-6 py-4" style={{ minHeight: 0 }}>
        {activeView === 'kanban' && (
          <KanbanBoard
            tasksByStatus={tasksByStatus}
            userPresence={userPresence}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
          />
        )}
        {activeView === 'list' && (
          <ListView tasks={sortedTasks} onClearFilters={clearFilters} />
        )}
        {activeView === 'timeline' && (
          <TimelineView tasks={filteredTasks} />
        )}
      </main>
    </div>
  );
}

export default App;

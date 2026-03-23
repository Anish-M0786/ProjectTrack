import React from 'react';
import type { Task } from '../../types';
import type { SortConfig, SortField } from '../../types';
import { useVirtualScroll } from '../../hooks/useVirtualScroll';
import { ListRow } from './ListRow';
import { EmptyState } from '../shared/EmptyState';
import { useStore } from '../../store/useStore';
import { toggleSort } from '../../utils/filterUtils';

interface SortHeaderCellProps {
  label: string;
  field: SortField;
  sort: SortConfig;
  onSort: (field: SortField) => void;
  className?: string;
}

const SortHeaderCell: React.FC<SortHeaderCellProps> = ({ label, field, sort, onSort, className }) => {
  const isActive = sort.field === field;
  return (
    <button
      onClick={() => onSort(field)}
      className={`flex items-center gap-1 text-xs font-semibold uppercase tracking-wider transition-colors ${
        isActive ? 'text-[var(--accent)]' : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]'
      } ${className ?? ''}`}
    >
      {label}
      <span className="text-[10px]">
        {isActive ? (sort.direction === 'asc' ? '↑' : '↓') : '↕'}
      </span>
    </button>
  );
};

interface ListViewProps {
  tasks: Task[];
  onClearFilters: () => void;
}

export const ListView: React.FC<ListViewProps> = ({ tasks, onClearFilters }) => {
  const sort = useStore((s) => s.sort);
  const setSort = useStore((s) => s.setSort);
  const {
    containerRef, onScroll,
    startIndex, endIndex,
    totalHeight,
    ROW_HEIGHT,
  } = useVirtualScroll(tasks.length);

  const handleSort = (field: SortField) => {
    setSort(toggleSort(sort, field));
  };

  return (
    <div className="flex flex-col h-full bg-[var(--bg-secondary)] rounded-2xl border border-[var(--border)] overflow-hidden">
      {/* Table header */}
      <div className="flex items-center gap-4 px-4 py-3 border-b border-[var(--border)] bg-[var(--bg-secondary)] sticky top-0 z-10 flex-shrink-0">
        <div className="flex-1">
          <SortHeaderCell label="Title" field="title" sort={sort} onSort={handleSort} />
        </div>
        <div className="w-32 flex-shrink-0">
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Status</span>
        </div>
        <div className="w-24 flex-shrink-0">
          <SortHeaderCell label="Priority" field="priority" sort={sort} onSort={handleSort} />
        </div>
        <div className="w-8 flex-shrink-0">
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Who</span>
        </div>
        <div className="w-28 flex-shrink-0 text-right">
          <SortHeaderCell label="Due Date" field="dueDate" sort={sort} onSort={handleSort} className="justify-end" />
        </div>
      </div>

      {tasks.length === 0 ? (
        <EmptyState
          icon="🔍"
          title="No tasks match your filters"
          message="Try adjusting or clearing your filters to see results."
          ctaLabel="Clear filters"
          onCta={onClearFilters}
        />
      ) : (
        /* Virtual scroll container */
        <div
          ref={containerRef}
          onScroll={onScroll}
          className="flex-1 overflow-y-auto relative"
          style={{ minHeight: 0 }}
        >
          {/* Total height spacer to maintain correct scrollbar size */}
          <div style={{ height: totalHeight, position: 'relative' }}>
            {/* Render only visible rows */}
            {tasks.slice(startIndex, endIndex + 1).map((task, i) => (
              <ListRow
                key={task.id}
                task={task}
                style={{ top: (startIndex + i) * ROW_HEIGHT }}
              />
            ))}
          </div>
        </div>
      )}

      {/* Footer: row count */}
      {tasks.length > 0 && (
        <div className="px-4 py-2 border-t border-[var(--border)] text-xs text-[var(--text-muted)] flex-shrink-0">
          {tasks.length} task{tasks.length !== 1 ? 's' : ''}
        </div>
      )}
    </div>
  );
};

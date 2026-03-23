import React, { useState, useRef, useEffect } from 'react';
import type { FilterState, Priority, Status } from '../../types';
import { USERS } from '../../data/seedData';
import { hasActiveFilters } from '../../utils/filterUtils';

const STATUSES: { value: Status; label: string }[] = [
  { value: 'ToDo', label: 'To Do' },
  { value: 'InProgress', label: 'In Progress' },
  { value: 'InReview', label: 'In Review' },
  { value: 'Done', label: 'Done' },
];

const PRIORITIES: { value: Priority; label: string }[] = [
  { value: 'Critical', label: 'Critical' },
  { value: 'High', label: 'High' },
  { value: 'Medium', label: 'Medium' },
  { value: 'Low', label: 'Low' },
];

interface MultiSelectProps<T extends string> {
  label: string;
  options: { value: T; label: string }[];
  selected: T[];
  onChange: (values: T[]) => void;
}

function MultiSelect<T extends string>({ label, options, selected, onChange }: MultiSelectProps<T>) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const toggle = (val: T) => {
    if (selected.includes(val)) {
      onChange(selected.filter((s) => s !== val));
    } else {
      onChange([...selected, val]);
    }
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className={`flex items-center gap-2 text-xs font-medium px-3 py-2 rounded-xl border transition-all ${
          selected.length > 0
            ? 'border-[var(--accent)]/50 bg-[var(--accent)]/10 text-[var(--accent)]'
            : 'border-[var(--border)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:border-[var(--accent)]/30'
        }`}
      >
        {label}
        {selected.length > 0 && (
          <span className="bg-[var(--accent)] text-white rounded-full w-4 h-4 flex items-center justify-center text-[9px] font-bold">
            {selected.length}
          </span>
        )}
        <svg className={`w-3 h-3 transition-transform ${open ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && (
        <div className="absolute top-full left-0 mt-1 z-50 bg-[var(--bg-card)] border border-[var(--border)] rounded-xl shadow-xl overflow-hidden min-w-[140px] animate-fade-in">
          {options.map((opt) => (
            <button
              key={opt.value}
              onClick={() => toggle(opt.value)}
              className="w-full flex items-center gap-2 px-3 py-2 text-xs hover:bg-[var(--bg-hover)] transition-colors text-left"
            >
              <span className={`w-3.5 h-3.5 rounded border flex items-center justify-center transition-all ${
                selected.includes(opt.value)
                  ? 'bg-[var(--accent)] border-[var(--accent)]'
                  : 'border-[var(--border)]'
              }`}>
                {selected.includes(opt.value) && (
                  <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </span>
              <span className="text-[var(--text-secondary)]">{opt.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

interface FilterBarProps {
  filters: FilterState;
  onFilterChange: (partial: Partial<FilterState>) => void;
  onClear: () => void;
}

export const FilterBar: React.FC<FilterBarProps> = ({ filters, onFilterChange, onClear }) => {
  const isActive = hasActiveFilters(filters);

  const userOptions = USERS.map((u) => ({ value: u.id, label: u.name }));

  return (
    <div className="flex items-center gap-2 flex-wrap">
      <MultiSelect
        label="Status"
        options={STATUSES}
        selected={filters.statuses}
        onChange={(v) => onFilterChange({ statuses: v })}
      />
      <MultiSelect
        label="Priority"
        options={PRIORITIES}
        selected={filters.priorities}
        onChange={(v) => onFilterChange({ priorities: v })}
      />
      <MultiSelect
        label="Assignee"
        options={userOptions}
        selected={filters.assignees}
        onChange={(v) => onFilterChange({ assignees: v })}
      />

      {/* Date range */}
      <div className="flex items-center gap-1 text-xs text-[var(--text-muted)]">
        <span>From</span>
        <input
          type="date"
          value={filters.dueDateFrom}
          onChange={(e) => onFilterChange({ dueDateFrom: e.target.value })}
          className="bg-[var(--bg-secondary)] border border-[var(--border)] rounded-lg px-2 py-1.5 text-xs text-[var(--text-secondary)] focus:outline-none focus:border-[var(--accent)]/50 transition-colors"
        />
        <span>To</span>
        <input
          type="date"
          value={filters.dueDateTo}
          onChange={(e) => onFilterChange({ dueDateTo: e.target.value })}
          className="bg-[var(--bg-secondary)] border border-[var(--border)] rounded-lg px-2 py-1.5 text-xs text-[var(--text-secondary)] focus:outline-none focus:border-[var(--accent)]/50 transition-colors"
        />
      </div>

      {/* Clear button */}
      {isActive && (
        <button
          onClick={onClear}
          className="flex items-center gap-1.5 text-xs font-medium px-3 py-2 rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/20 transition-all animate-fade-in"
        >
          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
          Clear all
        </button>
      )}
    </div>
  );
};

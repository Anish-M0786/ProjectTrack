import React, { useState } from 'react';
import type { Task, Status } from '../../types';
import { useStore } from '../../store/useStore';
import { getDateLabel } from '../../utils/dateUtils';
import { PriorityBadge } from '../shared/PriorityBadge';
import { AssigneeAvatar } from '../shared/AssigneeAvatar';
import { USERS } from '../../data/seedData';

const STATUSES: Status[] = ['ToDo', 'InProgress', 'InReview', 'Done'];
const STATUS_LABELS: Record<Status, string> = {
  ToDo: 'To Do', InProgress: 'In Progress', InReview: 'In Review', Done: 'Done',
};

const STATUS_COLORS: Record<Status, string> = {
  ToDo: 'text-slate-400',
  InProgress: 'text-blue-400',
  InReview: 'text-purple-400',
  Done: 'text-green-400',
};

interface ListRowProps {
  task: Task;
  style: React.CSSProperties;
}

export const ListRow: React.FC<ListRowProps> = ({ task, style }) => {
  const updateTaskStatus = useStore((s) => s.updateTaskStatus);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const { label, isOverdue, isDueToday, daysOverdue } = getDateLabel(task.dueDate);
  const assignee = USERS.find((u) => u.id === task.assigneeId);

  return (
    <div
      data-task-id={task.id}
      className="absolute w-full flex items-center gap-4 px-4 border-b border-[var(--border)] hover:bg-[var(--bg-hover)] transition-colors group"
      style={{ ...style, height: '56px' }}
    >
      {/* Title */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-[var(--text-primary)] truncate">{task.title}</p>
      </div>

      {/* Status dropdown */}
      <div className="relative w-32 flex-shrink-0">
        <button
          onClick={() => setDropdownOpen(!dropdownOpen)}
          className={`flex items-center gap-1.5 text-xs font-medium px-2 py-1 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border)] hover:border-[var(--accent)]/50 transition-all w-full justify-between ${STATUS_COLORS[task.status]}`}
        >
          <span>{STATUS_LABELS[task.status]}</span>
          <svg className="w-3 h-3 opacity-60" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        {dropdownOpen && (
          <div className="absolute top-full left-0 mt-1 z-50 bg-[var(--bg-card)] border border-[var(--border)] rounded-xl shadow-xl overflow-hidden min-w-full">
            {STATUSES.map((s) => (
              <button
                key={s}
                onClick={() => {
                  updateTaskStatus(task.id, s);
                  setDropdownOpen(false);
                }}
                className={`w-full text-left px-3 py-2 text-xs hover:bg-[var(--bg-hover)] transition-colors flex items-center gap-2 ${STATUS_COLORS[s]} ${s === task.status ? 'bg-[var(--bg-hover)]' : ''}`}
              >
                {s === task.status && <span className="w-1 h-1 rounded-full bg-current" />}
                {STATUS_LABELS[s]}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Priority */}
      <div className="w-24 flex-shrink-0">
        <PriorityBadge priority={task.priority} />
      </div>

      {/* Assignee */}
      <div className="w-8 flex-shrink-0 flex items-center">
        <AssigneeAvatar userId={task.assigneeId} size="sm" />
      </div>

      {/* Due Date */}
      <div className="w-28 flex-shrink-0 text-right">
        <span
          className={`text-xs font-medium ${
            isDueToday
              ? 'text-amber-400'
              : isOverdue
              ? 'text-red-400'
              : 'text-[var(--text-muted)]'
          }`}
        >
          {label}
        </span>
      </div>
    </div>
  );
};

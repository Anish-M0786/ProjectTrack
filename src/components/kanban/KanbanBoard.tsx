import React from 'react';
import type { Task, Status } from '../../types';
import { TaskCard } from './TaskCard';
import { EmptyState } from '../shared/EmptyState';
import type { UserPresence } from '../../hooks/useCollaboration';

const COLUMN_CONFIG: Array<{
  status: Status;
  label: string;
  headerColor: string;
  dotColor: string;
}> = [
  { status: 'ToDo',       label: 'To Do',       headerColor: 'text-slate-400',  dotColor: 'bg-slate-400' },
  { status: 'InProgress', label: 'In Progress',  headerColor: 'text-blue-400',   dotColor: 'bg-blue-400' },
  { status: 'InReview',   label: 'In Review',    headerColor: 'text-purple-400', dotColor: 'bg-purple-400' },
  { status: 'Done',       label: 'Done',         headerColor: 'text-green-400',  dotColor: 'bg-green-400' },
];

interface KanbanColumnProps {
  status: Status;
  tasks: Task[];
  userPresence: UserPresence;
  onPointerDown: (e: React.PointerEvent<HTMLElement>, task: Task, index: number) => void;
  onPointerMove: (e: React.PointerEvent<HTMLElement>) => void;
  onPointerUp: (e: React.PointerEvent<HTMLElement>) => void;
}

const KanbanColumn: React.FC<KanbanColumnProps> = ({
  status, tasks, userPresence, onPointerDown, onPointerMove, onPointerUp,
}) => {
  const config = COLUMN_CONFIG.find((c) => c.status === status)!;

  return (
    <div
      data-column-id={status}
      className="flex flex-col flex-shrink-0 w-72 bg-[var(--bg-secondary)] rounded-2xl border border-[var(--border)] transition-all duration-200"
      style={{ minHeight: '200px' }}
    >
      {/* Column header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border)] sticky top-0 bg-[var(--bg-secondary)] rounded-t-2xl z-10">
        <div className="flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full ${config.dotColor}`} />
          <h2 className={`text-sm font-semibold ${config.headerColor}`}>{config.label}</h2>
        </div>
        <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[var(--bg-card)] text-[var(--text-muted)]">
          {tasks.length}
        </span>
      </div>

      {/* Card area */}
      <div className="flex-1 overflow-y-auto px-3 pt-3 pb-3" style={{ maxHeight: 'calc(100vh - 220px)' }}>
        {tasks.length === 0 ? (
          <EmptyState
            icon="✨"
            title="No tasks here"
            message="Drag tasks here or add a new one"
          />
        ) : (
          tasks.map((task, i) => (
            <TaskCard
              key={task.id}
              task={task}
              index={i}
              userPresence={userPresence}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
            />
          ))
        )}
      </div>
    </div>
  );
};

interface KanbanBoardProps {
  tasksByStatus: Record<Status, Task[]>;
  userPresence: UserPresence;
  onPointerDown: (e: React.PointerEvent<HTMLElement>, task: Task, index: number) => void;
  onPointerMove: (e: React.PointerEvent<HTMLElement>) => void;
  onPointerUp: (e: React.PointerEvent<HTMLElement>) => void;
}

export const KanbanBoard: React.FC<KanbanBoardProps> = ({
  tasksByStatus, userPresence, onPointerDown, onPointerMove, onPointerUp,
}) => {
  return (
    <div className="flex gap-4 overflow-x-auto pb-4 h-full" style={{ minHeight: 0 }}>
      {COLUMN_CONFIG.map(({ status }) => (
        <KanbanColumn
          key={status}
          status={status}
          tasks={tasksByStatus[status]}
          userPresence={userPresence}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
        />
      ))}
    </div>
  );
};

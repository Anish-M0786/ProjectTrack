import React, { useRef } from 'react';
import type { Task } from '../../types';
import { PriorityBadge } from '../shared/PriorityBadge';
import { AssigneeAvatar } from '../shared/AssigneeAvatar';
import { getDateLabel } from '../../utils/dateUtils';
import type { UserPresence } from '../../hooks/useCollaboration';
import type { SimulatedUser } from '../../types';

interface CollabAvatarsProps {
  users: SimulatedUser[];
}

const CollabAvatars: React.FC<CollabAvatarsProps> = ({ users }) => {
  if (users.length === 0) return null;
  const visible = users.slice(0, 2);
  const overflow = users.length - 2;

  return (
    <div className="flex -space-x-1 mt-1">
      {visible.map((u) => (
        <div
          key={u.id}
          title={`${u.name} is viewing`}
          className="w-4 h-4 rounded-full ring-1 ring-[var(--bg-card)] flex items-center justify-center text-[8px] font-bold text-white collab-avatar collab-avatar-visible"
          style={{ backgroundColor: u.color }}
        >
          {u.initials.charAt(0)}
        </div>
      ))}
      {overflow > 0 && (
        <div className="w-4 h-4 rounded-full ring-1 ring-[var(--bg-card)] flex items-center justify-center text-[8px] font-bold bg-slate-600 text-white">
          +{overflow}
        </div>
      )}
    </div>
  );
};

interface TaskCardProps {
  task: Task;
  index: number;
  userPresence: UserPresence;
  onPointerDown: (e: React.PointerEvent<HTMLElement>, task: Task, index: number) => void;
  onPointerMove: (e: React.PointerEvent<HTMLElement>) => void;
  onPointerUp: (e: React.PointerEvent<HTMLElement>) => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  index,
  userPresence,
  onPointerDown,
  onPointerMove,
  onPointerUp,
}) => {
  const { label, isOverdue, isDueToday, daysOverdue } = getDateLabel(task.dueDate);
  const collaborators = userPresence[task.id] ?? [];

  return (
    <div
      data-task-id={task.id}
      className="bg-[var(--bg-card)] rounded-xl p-3 mb-3 border border-[var(--border)] cursor-grab active:cursor-grabbing hover:border-[var(--accent)]/40 transition-all duration-150 select-none touch-none group"
      style={{ touchAction: 'none' }}
      onPointerDown={(e) => onPointerDown(e, task, index)}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
    >
      {/* Header: Priority + Assignee */}
      <div className="flex items-start justify-between gap-2 mb-2">
        <PriorityBadge priority={task.priority} />
        <AssigneeAvatar userId={task.assigneeId} size="sm" />
      </div>

      {/* Title */}
      <p className="text-sm font-medium text-[var(--text-primary)] leading-snug mb-2 line-clamp-2">
        {task.title}
      </p>

      {/* Footer: Due date + Collab */}
      <div className="flex items-center justify-between">
        <div
          className={`text-[11px] font-medium px-1.5 py-0.5 rounded-md ${
            isDueToday
              ? 'text-amber-400 bg-amber-400/10'
              : isOverdue && daysOverdue > 7
              ? 'text-red-400 bg-red-400/10'
              : isOverdue
              ? 'text-red-400 bg-red-400/10'
              : 'text-[var(--text-muted)] bg-[var(--bg-secondary)]'
          }`}
        >
          {label}
        </div>
        <CollabAvatars users={collaborators} />
      </div>
    </div>
  );
};

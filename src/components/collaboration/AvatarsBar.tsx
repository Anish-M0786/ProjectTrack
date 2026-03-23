import React from 'react';
import type { SimulatedUser } from '../../types';

interface AvatarsBarProps {
  users: SimulatedUser[];
  totalActive: number;
}

export const AvatarsBar: React.FC<AvatarsBarProps> = ({ users, totalActive }) => {
  return (
    <div className="flex items-center gap-3">
      {/* User avatars */}
      <div className="flex -space-x-2">
        {users.slice(0, 4).map((user) => (
          <div
            key={user.id}
            title={`${user.name} is active`}
            className="w-7 h-7 rounded-full ring-2 ring-[var(--bg-primary)] flex items-center justify-center text-[10px] font-bold text-white transition-all duration-500"
            style={{ backgroundColor: user.color }}
          >
            {user.initials}
          </div>
        ))}
      </div>

      {/* Text */}
      <div className="flex items-center gap-1.5">
        <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse-dot" />
        <span className="text-xs text-[var(--text-muted)]">
          <span className="text-[var(--text-secondary)] font-semibold">{totalActive}</span>
          {' '}people viewing
        </span>
      </div>
    </div>
  );
};

import React from 'react';
import { USERS } from '../../data/seedData';

interface AssigneeAvatarProps {
  userId: string;
  size?: 'sm' | 'md' | 'lg';
  showTooltip?: boolean;
}

export const AssigneeAvatar: React.FC<AssigneeAvatarProps> = ({
  userId,
  size = 'sm',
  showTooltip = true,
}) => {
  const user = USERS.find((u) => u.id === userId);
  if (!user) return null;

  const sizeClasses = {
    sm: 'w-6 h-6 text-[10px]',
    md: 'w-8 h-8 text-xs',
    lg: 'w-10 h-10 text-sm',
  };

  return (
    <div className="relative group inline-block">
      <div
        className={`${sizeClasses[size]} rounded-full flex items-center justify-center font-bold text-white ring-2 ring-[var(--bg-card)] cursor-default select-none`}
        style={{ backgroundColor: user.color }}
        title={user.name}
      >
        {user.initials}
      </div>
      {showTooltip && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 hidden group-hover:block z-50">
          <div className="bg-gray-900 text-white text-xs px-2 py-1 rounded whitespace-nowrap shadow-lg">
            {user.name}
          </div>
        </div>
      )}
    </div>
  );
};

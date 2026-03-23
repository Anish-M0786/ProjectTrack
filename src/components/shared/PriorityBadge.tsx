import React from 'react';
import type { Priority } from '../../types';

const PRIORITY_CONFIG: Record<Priority, { label: string; bg: string; text: string }> = {
  Critical: { label: 'Critical', bg: 'bg-red-500/20',    text: 'text-red-400' },
  High:     { label: 'High',     bg: 'bg-orange-500/20', text: 'text-orange-400' },
  Medium:   { label: 'Medium',   bg: 'bg-yellow-500/20', text: 'text-yellow-400' },
  Low:      { label: 'Low',      bg: 'bg-green-500/20',  text: 'text-green-400' },
};

const DOT_COLORS: Record<Priority, string> = {
  Critical: 'bg-red-500',
  High:     'bg-orange-500',
  Medium:   'bg-yellow-400',
  Low:      'bg-green-500',
};

interface PriorityBadgeProps {
  priority: Priority;
  size?: 'sm' | 'md';
}

export const PriorityBadge: React.FC<PriorityBadgeProps> = ({ priority, size = 'sm' }) => {
  const config = PRIORITY_CONFIG[priority];
  const textSize = size === 'sm' ? 'text-[10px]' : 'text-xs';
  const padding = size === 'sm' ? 'px-1.5 py-0.5' : 'px-2 py-1';

  return (
    <span className={`inline-flex items-center gap-1 rounded-full font-medium ${textSize} ${padding} ${config.bg} ${config.text}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${DOT_COLORS[priority]}`} />
      {config.label}
    </span>
  );
};

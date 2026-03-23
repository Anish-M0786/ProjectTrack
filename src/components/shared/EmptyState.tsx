import React from 'react';

interface EmptyStateProps {
  icon?: string;
  title: string;
  message?: string;
  ctaLabel?: string;
  onCta?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon = '📭',
  title,
  message,
  ctaLabel,
  onCta,
}) => {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center animate-fade-in">
      <div className="text-4xl mb-3 opacity-60">{icon}</div>
      <h3 className="text-sm font-semibold text-[var(--text-secondary)] mb-1">{title}</h3>
      {message && (
        <p className="text-xs text-[var(--text-muted)] mb-4 max-w-[180px]">{message}</p>
      )}
      {ctaLabel && onCta && (
        <button
          onClick={onCta}
          className="text-xs text-[var(--accent)] hover:text-[var(--accent-hover)] font-medium px-3 py-1.5 rounded-lg border border-[var(--accent)]/30 hover:border-[var(--accent)]/60 transition-all"
        >
          {ctaLabel}
        </button>
      )}
    </div>
  );
};

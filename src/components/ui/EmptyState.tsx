import type { ReactNode } from 'react';

interface EmptyStateProps {
  emoji: string;
  title: string;
  description?: string;
  action?: ReactNode;
}

export function EmptyState({ emoji, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex animate-fade-up flex-col items-center rounded-[24px] border border-dashed border-line bg-soft-2 px-6 py-10 text-center">
      <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-soft text-3xl">{emoji}</div>
      <p className="max-w-xs text-[15px] font-bold whitespace-pre-line text-ink">{title}</p>
      {description && <p className="mt-1 max-w-xs text-[13.5px] text-muted">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

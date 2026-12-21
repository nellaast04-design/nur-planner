import type { ReactNode } from 'react';
import { cn } from './cn';

interface ChipProps {
  active?: boolean;
  onClick: () => void;
  children: ReactNode;
  icon?: ReactNode;
}

/** Chip kategori (aktif = biru) untuk filter horizontal. */
export function Chip({ active, onClick, children, icon }: ChipProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        'inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full border px-4 text-[13.5px] font-semibold transition active:scale-95',
        active
          ? 'border-primary bg-primary text-white shadow-[0_6px_14px_-6px_var(--primary)]'
          : 'border-line bg-card text-ink hover:bg-soft-2',
      )}
    >
      {icon && <span className="text-[15px] leading-none">{icon}</span>}
      {children}
    </button>
  );
}

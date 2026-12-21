import { cn } from './ui';

export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[14px] bg-primary text-white shadow-[0_6px_16px_-6px_var(--primary)]',
        className,
      )}
      aria-hidden
    >
      <svg viewBox="0 0 64 64" className="h-6 w-6">
        <path d="M38 12a20 20 0 1 0 12 36A16.5 16.5 0 1 1 38 12z" fill="currentColor" />
        <path d="M45 18l1.8 3.9 3.9 1.8-3.9 1.8L45 29.4l-1.8-3.9-3.9-1.8 3.9-1.8z" fill="#FFE7A3" />
      </svg>
    </span>
  );
}

export function Logo() {
  return (
    <div className="flex items-center gap-2.5">
      <LogoMark />
      <div className="leading-tight">
        <p className="text-[17px] font-extrabold tracking-tight text-ink">Nur Planner</p>
        <p className="text-[11px] font-medium text-muted">Islamic Life Planner</p>
      </div>
    </div>
  );
}

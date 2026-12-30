import type { ButtonHTMLAttributes } from 'react';
import { cn } from './cn';

/** Tombol kecil on/off (mis. tampilkan latin / terjemahan). */
export function ToggleChip({
  active,
  className,
  children,
  ...rest
}: { active: boolean } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={cn(
        'h-8 min-w-8 rounded-full border px-3 text-[12.5px] font-semibold transition',
        active ? 'border-primary bg-primary text-white' : 'border-line bg-card text-muted',
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

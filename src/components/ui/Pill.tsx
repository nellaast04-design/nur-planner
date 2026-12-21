import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from './cn';

type Tone = 'white' | 'soft' | 'primary' | 'success' | 'warning' | 'muted';

const tones: Record<Tone, string> = {
  white: 'bg-card border border-line text-primary-ink',
  soft: 'bg-soft border border-line text-primary-ink',
  primary: 'bg-primary text-white',
  success: 'bg-success-soft text-success',
  warning: 'bg-warning-soft text-warning',
  muted: 'bg-soft-2 border border-line text-muted',
};

interface PillProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: Tone;
  icon?: ReactNode;
}

export function Pill({ tone = 'soft', icon, className, children, ...rest }: PillProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[12px] font-semibold whitespace-nowrap',
        tones[tone],
        className,
      )}
      {...rest}
    >
      {icon}
      {children}
    </span>
  );
}

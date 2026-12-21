import { cn } from './cn';

interface ProgressBarProps {
  value: number;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  tone?: 'primary' | 'success' | 'warning';
  className?: string;
  label?: string;
}

const heights = { xs: 'h-1.5', sm: 'h-2', md: 'h-3', lg: 'h-4' };
const tones = { primary: 'bg-primary', success: 'bg-success', warning: 'bg-warning' };

export function ProgressBar({ value, size = 'md', tone = 'primary', className, label }: ProgressBarProps) {
  const v = Math.min(100, Math.max(0, value));
  return (
    <div
      role="progressbar"
      aria-valuenow={Math.round(v)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
      className={cn('w-full overflow-hidden rounded-full bg-track', heights[size], className)}
    >
      <div
        className={cn('h-full rounded-full transition-[width] duration-500 ease-out', tones[tone])}
        style={{ width: `${v}%` }}
      />
    </div>
  );
}

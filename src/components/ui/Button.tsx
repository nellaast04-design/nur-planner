import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from './cn';

type Variant = 'primary' | 'soft' | 'outline' | 'ghost' | 'danger';
type Size = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  icon?: ReactNode;
  block?: boolean;
}

const variants: Record<Variant, string> = {
  primary: 'bg-primary text-white shadow-[0_6px_16px_-6px_var(--primary)] hover:bg-primary-strong',
  soft: 'bg-soft text-primary-ink border border-line hover:brightness-[0.98]',
  outline: 'bg-card text-ink border border-line hover:bg-soft-2',
  ghost: 'text-muted hover:bg-soft hover:text-ink',
  danger: 'bg-danger-soft text-danger border border-danger/20 hover:brightness-[0.97]',
};

const sizes: Record<Size, string> = {
  sm: 'h-9 px-3.5 text-[13px] rounded-xl gap-1.5',
  md: 'h-11 px-5 text-[14px] rounded-2xl gap-2',
  lg: 'h-13 px-6 text-[15px] rounded-2xl gap-2',
};

export function Button({ variant = 'primary', size = 'md', icon, block, className, children, ...rest }: ButtonProps) {
  return (
    <button
      type="button"
      className={cn(
        'inline-flex select-none items-center justify-center font-semibold whitespace-nowrap transition active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50',
        variants[variant],
        sizes[size],
        block && 'w-full',
        className,
      )}
      {...rest}
    >
      {icon}
      {children}
    </button>
  );
}

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  tone?: 'default' | 'danger' | 'primary';
  size?: 'sm' | 'md';
}

/** Tombol ikon bulat-kotak seperti edit ✏️ / hapus ✕ pada referensi. */
export function IconButton({ label, tone = 'default', size = 'md', className, children, ...rest }: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-[14px] border transition active:scale-90',
        size === 'md' ? 'h-10 w-10' : 'h-8 w-8 rounded-xl',
        tone === 'danger' && 'border-line bg-soft-2 text-danger hover:bg-danger-soft',
        tone === 'default' && 'border-line bg-soft-2 text-primary-ink hover:bg-soft',
        tone === 'primary' && 'border-transparent bg-primary text-white',
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

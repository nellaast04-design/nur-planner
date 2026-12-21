import { Check } from 'lucide-react';
import { cn } from './cn';

interface CheckboxProps {
  checked: boolean;
  onChange: () => void;
  label: string;
  size?: 'md' | 'lg';
  disabled?: boolean;
}

/** Checkbox rounded-square bergaya referensi (biru solid + centang putih). */
export function Checkbox({ checked, onChange, label, size = 'md', disabled }: CheckboxProps) {
  const dim = size === 'lg' ? 'h-9 w-9 rounded-[12px]' : 'h-8 w-8 rounded-[11px]';
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={(e) => {
        e.stopPropagation();
        onChange();
      }}
      className={cn(
        'relative inline-flex shrink-0 items-center justify-center border-2 transition-all duration-200 active:scale-90 disabled:opacity-50',
        dim,
        checked
          ? 'border-primary bg-primary text-white shadow-[0_4px_12px_-4px_var(--primary)]'
          : 'border-line bg-card hover:border-primary/60',
      )}
    >
      {checked && <Check key="c" className="animate-pop" size={size === 'lg' ? 20 : 18} strokeWidth={3.2} />}
    </button>
  );
}

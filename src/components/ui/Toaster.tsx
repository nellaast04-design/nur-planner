import { useToastStore } from '../../store/toastStore';
import { cn } from './cn';

export function Toaster() {
  const toasts = useToastStore((s) => s.toasts);
  const dismiss = useToastStore((s) => s.dismiss);
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-[calc(88px+env(safe-area-inset-bottom))] z-[60] flex flex-col items-center gap-2 px-4 lg:bottom-6"
    >
      {toasts.map((t) => (
        <button
          key={t.id}
          type="button"
          onClick={() => dismiss(t.id)}
          className={cn(
            'pointer-events-auto max-w-sm animate-fade-up rounded-2xl px-4 py-3 text-[14px] font-semibold shadow-lg',
            t.tone === 'danger' ? 'bg-danger text-white' : 'bg-[#14243a] text-white dark:bg-white dark:text-[#14243a]',
          )}
        >
          {t.message}
        </button>
      ))}
    </div>
  );
}

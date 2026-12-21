import { useEffect, useState } from 'react';
import { RotateCcw, Undo2 } from 'lucide-react';
import { useTasbih } from '../hooks/useTasbih';
import { DZIKIR_PRESETS } from '../data/constants';
import { vibrate } from '../utils/storage';
import { ProgressBar, cn } from './ui';

interface TasbihCounterProps {
  arabic?: string;
  onComplete?: () => void;
}

/** Penghitung tasbih: tombol TAP besar, target, undo, reset, getar. */
export function TasbihCounter({ arabic, onComplete }: TasbihCounterProps) {
  const { tasbih, vibration, tap, undo, reset } = useTasbih();
  const [ripple, setRipple] = useState(0);
  const reached = tasbih.count >= tasbih.target;
  const preset = DZIKIR_PRESETS.find((p) => p.label === tasbih.label);
  const arabicText = arabic ?? preset?.arabic;

  const handleTap = () => {
    const next = tap();
    setRipple((n) => n + 1);
    if (next === tasbih.target) {
      if (vibration) vibrate([80, 60, 120]);
      onComplete?.();
    } else if (vibration) vibrate(12);
  };

  // Spasi / Enter untuk tap di desktop
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (['INPUT', 'TEXTAREA', 'BUTTON', 'SELECT'].includes(el.tagName)) return;
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        handleTap();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div className="flex flex-col items-center text-center">
      {arabicText && (
        <p lang="ar" className="arabic text-[30px] leading-[1.8] text-primary-ink">
          {arabicText}
        </p>
      )}
      <p className="text-[19px] font-extrabold text-ink">{tasbih.label}</p>

      <p
        key={tasbih.count}
        aria-live="polite"
        className="mt-2 animate-pop text-[72px] leading-none font-extrabold tracking-tight text-ink tabular-nums"
      >
        {tasbih.count}
      </p>

      <div className="mt-4 w-full max-w-xs">
        <ProgressBar value={(tasbih.count / tasbih.target) * 100} size="md" tone={reached ? 'success' : 'primary'} />
        <p className="mt-1.5 text-[13.5px] font-semibold text-muted">
          {Math.min(tasbih.count, tasbih.target)} / {tasbih.target}
          {tasbih.count > tasbih.target && <span className="text-faint"> (+{tasbih.count - tasbih.target})</span>}
        </p>
      </div>

      <div className="mt-2 h-7">
        {reached && (
          <p className="animate-fade-up text-[14.5px] font-bold text-success">Alhamdulillah, target tercapai 🤍</p>
        )}
      </div>

      <button
        type="button"
        onClick={handleTap}
        aria-label={`Tap untuk menghitung ${tasbih.label}`}
        className={cn(
          'relative mt-2 flex h-52 w-52 select-none items-center justify-center rounded-full text-[22px] font-extrabold tracking-[0.2em] text-white transition-transform active:scale-[0.96] sm:h-60 sm:w-60',
          reached ? 'bg-success' : 'bg-primary',
        )}
        style={{
          boxShadow: `0 20px 40px -16px ${reached ? 'var(--success)' : 'var(--primary)'}, inset 0 -8px 24px rgba(0,0,0,0.12), inset 0 8px 20px rgba(255,255,255,0.25)`,
          touchAction: 'manipulation',
        }}
      >
        {ripple > 0 && (
          <span key={ripple} className="absolute inset-0 animate-ripple rounded-full border-4 border-primary/50" />
        )}
        <span className="absolute inset-4 rounded-full border-2 border-white/25" />
        TAP
      </button>

      <div className="mt-7 flex gap-3">
        <button
          type="button"
          onClick={() => {
            undo();
            if (vibration) vibrate(8);
          }}
          disabled={tasbih.count === 0}
          className="flex h-12 items-center gap-2 rounded-2xl border border-line bg-card px-5 text-[14px] font-semibold text-ink transition active:scale-95 disabled:opacity-40"
        >
          <Undo2 size={18} /> Undo
        </button>
        <button
          type="button"
          onClick={reset}
          disabled={tasbih.count === 0}
          className="flex h-12 items-center gap-2 rounded-2xl border border-line bg-card px-5 text-[14px] font-semibold text-danger transition active:scale-95 disabled:opacity-40"
        >
          <RotateCcw size={18} /> Reset
        </button>
      </div>
    </div>
  );
}

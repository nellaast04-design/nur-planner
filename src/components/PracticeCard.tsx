import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Minus, Pencil, Plus, X } from 'lucide-react';
import type { Practice, PracticeLog } from '../types';
import { PRACTICE_CATEGORIES } from '../data/constants';
import { Checkbox, IconButton, ProgressBar, cn } from './ui';

/** Amalan bawaan yang punya bacaan/doa di aplikasi. */
const READING_LINKS: Record<string, { to: string; label: string }> = {
  'pr-tahajud': { to: '/doa?cari=Tahajud', label: 'Doa Sholat Tahajud' },
  'pr-dhuha': { to: '/doa?cari=Dhuha', label: 'Doa Sholat Dhuha' },
  'pr-dzikir': { to: '/dzikir', label: 'Bacaan Dzikir Pagi & Petang' },
};

interface PracticeCardProps {
  practice: Practice;
  log: PracticeLog | undefined;
  onToggle: () => void;
  onCount: (value: number) => void;
  onEdit: () => void;
  onDelete: () => void;
}

export function PracticeCard({ practice, log, onToggle, onCount, onEdit, onDelete }: PracticeCardProps) {
  const done = !!log?.completed;
  const current = log?.current ?? 0;
  const target = practice.target ?? 0;
  const hasTarget = target > 0;
  const step = target >= 50 ? 10 : 1;
  const [editingCount, setEditingCount] = useState(false);

  return (
    <li className="rounded-2xl px-1 py-2.5 transition hover:bg-soft-2">
      <div className="flex items-center gap-4">
        <Checkbox checked={done} onChange={onToggle} label={practice.name} />
        <button type="button" onClick={onToggle} className="min-w-0 flex-1 text-left">
          <span className={cn('block truncate text-[17px] transition-colors', done ? 'font-bold text-ink' : 'font-medium text-ink/85')}>
            {practice.name}
          </span>
          {(practice.notes || !hasTarget) && (
            <span className="block truncate text-[12px] text-faint">
              {PRACTICE_CATEGORIES[practice.category].emoji} {practice.notes || PRACTICE_CATEGORIES[practice.category].label}
            </span>
          )}
        </button>
        <div className="flex shrink-0 gap-2">
          {READING_LINKS[practice.id] && (
            <Link
              to={READING_LINKS[practice.id].to}
              aria-label={READING_LINKS[practice.id].label}
              title={READING_LINKS[practice.id].label}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[14px] border border-line bg-soft text-primary-ink transition active:scale-90"
            >
              <BookOpen size={17} />
            </Link>
          )}
          <IconButton label={`Edit ${practice.name}`} onClick={onEdit}>
            <Pencil size={16} />
          </IconButton>
          <IconButton label={`Hapus ${practice.name}`} tone="danger" onClick={onDelete}>
            <X size={18} />
          </IconButton>
        </div>
      </div>

      {hasTarget && (
        <div className="mt-2 flex items-center gap-2 pl-12">
          <button
            type="button"
            aria-label={`Kurangi ${step}`}
            onClick={() => onCount(Math.max(0, current - step))}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-line bg-card text-muted active:scale-90"
          >
            <Minus size={14} />
          </button>
          <div className="min-w-0 flex-1">
            <div className="mb-1 flex items-center justify-between text-[12px]">
              <span className="text-muted">Target: {target}{practice.unit && practice.unit !== 'x' ? ` ${practice.unit}` : 'x'}</span>
              {editingCount ? (
                <input
                  type="number"
                  inputMode="numeric"
                  autoFocus
                  defaultValue={current}
                  onBlur={(e) => {
                    onCount(Number(e.target.value) || 0);
                    setEditingCount(false);
                  }}
                  onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
                  className="w-16 rounded-lg border border-line bg-card px-1.5 text-right font-bold text-ink outline-none"
                />
              ) : (
                <button
                  type="button"
                  onClick={() => setEditingCount(true)}
                  className={cn('font-bold', done ? 'text-success' : 'text-primary-ink')}
                  title="Ketuk untuk isi manual"
                >
                  {current}/{target}
                </button>
              )}
            </div>
            <ProgressBar value={(current / target) * 100} size="xs" tone={done ? 'success' : 'primary'} />
          </div>
          <button
            type="button"
            aria-label={`Tambah ${step}`}
            onClick={() => onCount(current + step)}
            className="flex h-8 shrink-0 items-center justify-center gap-0.5 rounded-xl bg-primary px-2.5 text-[12px] font-bold text-white active:scale-90"
          >
            <Plus size={14} />
            {step}
          </button>
        </div>
      )}
    </li>
  );
}

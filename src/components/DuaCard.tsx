import { useState } from 'react';
import { Copy, Heart, Pencil, X } from 'lucide-react';
import type { Dua } from '../types';
import { DUA_CATEGORIES } from '../data/constants';
import { ProgressBar, cn } from './ui';

interface DuaCardProps {
  dua: Dua;
  onFavorite: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onRead: () => void;
  onTasbih: () => void;
  onCopy: () => void;
}

const roundBtn =
  'flex h-10 w-10 items-center justify-center rounded-full border border-line bg-card shadow-sm transition active:scale-90';

export function DuaCard({ dua, onFavorite, onEdit, onDelete, onRead, onTasbih, onCopy }: DuaCardProps) {
  const cat = DUA_CATEGORIES[dua.category];
  const [bump, setBump] = useState(0);
  const [heartAnim, setHeartAnim] = useState(0);

  return (
    <article className="soft-card animate-fade-up p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <span className="inline-flex items-center gap-1 rounded-full border border-line bg-card px-3 py-1 text-[12.5px] font-semibold text-primary-ink">
            {cat.emoji} {cat.label}
          </span>
          <h3 className="mt-2.5 text-[17px] leading-snug font-extrabold text-ink">{dua.title}</h3>
        </div>
        <div className="flex shrink-0 gap-1.5">
          <button
            type="button"
            aria-label={dua.favorite ? 'Hapus dari favorit' : 'Tambah ke favorit'}
            aria-pressed={dua.favorite}
            onClick={() => {
              setHeartAnim((n) => n + 1);
              onFavorite();
            }}
            className={roundBtn}
          >
            <Heart
              key={heartAnim}
              size={18}
              className={cn(heartAnim > 0 && 'animate-heart', dua.favorite ? 'fill-[#e5484d] text-[#e5484d]' : 'text-faint')}
            />
          </button>
          <button type="button" aria-label="Edit doa" onClick={onEdit} className={cn(roundBtn, 'text-primary-ink')}>
            <Pencil size={16} />
          </button>
          <button type="button" aria-label="Hapus doa" onClick={onDelete} className={cn(roundBtn, 'text-danger')}>
            <X size={18} />
          </button>
        </div>
      </div>

      <div className="mt-4 rounded-[20px] border border-line bg-card px-4 py-4 sm:px-5">
        <p lang="ar" className="arabic text-right text-[25px] text-ink sm:text-[28px]">
          {dua.arabic}
        </p>
      </div>

      <p className="mt-4 text-[14.5px] leading-relaxed font-semibold text-primary-ink italic">{dua.transliteration}</p>
      <p className="mt-2.5 text-[14px] leading-relaxed text-muted">{dua.translation}</p>
      {dua.source && <p className="mt-2 text-[12px] font-medium text-faint">— {dua.source}</p>}
      {dua.notes && <p className="mt-2 rounded-xl bg-card/70 px-3 py-2 text-[12.5px] text-muted">📝 {dua.notes}</p>}

      {dua.target ? (
        <div className="mt-4">
          <div className="mb-1 flex justify-between text-[12px]">
            <span className="text-muted">Target bacaan</span>
            <span className="font-bold text-primary-ink">
              {Math.min(dua.readCount, dua.target)}/{dua.target}
              {dua.readCount >= dua.target && ' ✓'}
            </span>
          </div>
          <ProgressBar value={(dua.readCount / dua.target) * 100} size="xs" tone={dua.readCount >= dua.target ? 'success' : 'primary'} />
        </div>
      ) : null}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => {
            setBump((n) => n + 1);
            onRead();
          }}
          className="relative inline-flex h-10 items-center gap-1.5 rounded-full bg-primary px-4 text-[13.5px] font-bold text-white shadow-[0_6px_14px_-6px_var(--primary)] transition active:scale-95"
        >
          🤲 Baca (+1) <span className="opacity-80">({dua.readCount}x)</span>
          {bump > 0 && (
            <span
              key={bump}
              className="pointer-events-none absolute -top-2 right-2 animate-float-up text-[13px] font-extrabold text-primary"
            >
              +1
            </span>
          )}
        </button>
        <button
          type="button"
          onClick={onTasbih}
          className="inline-flex h-10 items-center gap-1.5 rounded-full border border-line bg-card px-4 text-[13.5px] font-semibold text-ink transition active:scale-95"
        >
          📿 Hitung di Tasbih
        </button>
        <button
          type="button"
          onClick={onCopy}
          className="ml-auto inline-flex h-10 items-center gap-1.5 rounded-full border border-line bg-card px-4 text-[13.5px] font-semibold text-ink transition active:scale-95"
        >
          <Copy size={15} /> Salin
        </button>
      </div>
    </article>
  );
}

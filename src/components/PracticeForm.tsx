import { useEffect, useState, type FormEvent } from 'react';
import type { Practice, PracticeCategory } from '../types';
import { PRACTICE_CATEGORIES } from '../data/constants';
import type { PracticeInput } from '../store/appStore';
import { Button, Field, Modal, cn } from './ui';

interface PracticeFormProps {
  open: boolean;
  initial?: Practice | null;
  onClose: () => void;
  onSubmit: (input: PracticeInput) => void;
}

export function PracticeForm({ open, initial, onClose, onSubmit }: PracticeFormProps) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<PracticeCategory>('kebaikan');
  const [target, setTarget] = useState('');
  const [unit, setUnit] = useState('x');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setName(initial?.name ?? '');
    setCategory(initial?.category ?? 'kebaikan');
    setTarget(initial?.target ? String(initial.target) : '');
    setUnit(initial?.unit ?? 'x');
    setNotes(initial?.notes ?? '');
    setError('');
  }, [open, initial]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setError('Nama amalan wajib diisi.');
    const t = Number(target);
    onSubmit({
      name: name.trim(),
      category,
      target: t > 0 ? Math.round(t) : undefined,
      unit: t > 0 ? unit.trim() || 'x' : undefined,
      notes: notes.trim() || undefined,
    });
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initial ? 'Edit Amalan' : 'Tambah Amalan'}
      subtitle="Sedikit tapi istiqamah lebih dicintai Allah 🤍"
      footer={
        <Button type="submit" form="practice-form" block size="lg">
          {initial ? 'Simpan Perubahan' : 'Tambah Amalan'}
        </Button>
      }
    >
      <form id="practice-form" onSubmit={submit} className="space-y-5 pt-1">
        <Field label="Nama amalan" htmlFor="pr-name">
          <input
            id="pr-name"
            autoFocus
            className={cn('input', error && 'border-danger')}
            placeholder="Contoh: Sedekah"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setError('');
            }}
          />
          {error && <p className="mt-1.5 text-[12.5px] font-medium text-danger">{error}</p>}
        </Field>

        <Field label="Kategori">
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            {(Object.keys(PRACTICE_CATEGORIES) as PracticeCategory[]).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                className={cn(
                  'flex items-center justify-center gap-1.5 rounded-xl border px-2 py-2.5 text-[13px] font-semibold transition',
                  category === c ? 'border-primary bg-soft text-primary-ink' : 'border-line bg-card text-muted',
                )}
              >
                {PRACTICE_CATEGORIES[c].emoji} {PRACTICE_CATEGORIES[c].label}
              </button>
            ))}
          </div>
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Target harian" hint="(opsional)" htmlFor="pr-target">
            <input
              id="pr-target"
              type="number"
              min={0}
              inputMode="numeric"
              className="input"
              placeholder="mis. 100"
              value={target}
              onChange={(e) => setTarget(e.target.value)}
            />
          </Field>
          <Field label="Satuan" htmlFor="pr-unit">
            <input
              id="pr-unit"
              className="input"
              placeholder="x / halaman / rakaat"
              value={unit}
              disabled={!Number(target)}
              onChange={(e) => setUnit(e.target.value)}
            />
          </Field>
        </div>
        <p className="-mt-3 text-[12px] text-faint">Isi target jika amalan dihitung (mis. Istighfar 100x). Amalan otomatis tercentang saat target tercapai.</p>

        <Field label="Catatan" hint="(opsional)" htmlFor="pr-notes">
          <input
            id="pr-notes"
            className="input"
            placeholder="mis. Setelah Subuh"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </Field>
      </form>
    </Modal>
  );
}

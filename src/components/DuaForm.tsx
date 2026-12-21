import { useEffect, useState, type FormEvent } from 'react';
import type { Dua, DuaCategory } from '../types';
import { DUA_CATEGORIES } from '../data/constants';
import type { DuaInput } from '../store/appStore';
import { Button, Field, Modal, cn } from './ui';

interface DuaFormProps {
  open: boolean;
  initial?: Dua | null;
  onClose: () => void;
  onSubmit: (input: DuaInput) => void;
}

const blank: DuaInput = {
  title: '',
  category: 'hajat',
  arabic: '',
  transliteration: '',
  translation: '',
  source: '',
  notes: '',
  favorite: false,
  target: undefined,
};

export function DuaForm({ open, initial, onClose, onSubmit }: DuaFormProps) {
  const [form, setForm] = useState<DuaInput>(blank);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open) return;
    setErrors({});
    setForm(initial ? { ...blank, ...initial } : blank);
  }, [open, initial]);

  const set = <K extends keyof DuaInput>(k: K, v: DuaInput[K]) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((e) => ({ ...e, [k]: '' }));
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!form.title.trim()) errs.title = 'Judul doa wajib diisi.';
    if (!form.arabic.trim() && !form.translation.trim()) errs.arabic = 'Isi teks Arab atau terjemahan.';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    onSubmit({
      ...form,
      title: form.title.trim(),
      arabic: form.arabic.trim(),
      transliteration: form.transliteration.trim(),
      translation: form.translation.trim(),
      source: form.source?.trim() || undefined,
      notes: form.notes?.trim() || undefined,
      target: form.target && form.target > 0 ? Math.round(form.target) : undefined,
    });
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title={initial ? 'Edit Doa' : 'Tambah Doa'}
      subtitle="Simpan doa & munajat pilihanmu"
      footer={
        <Button type="submit" form="dua-form" block size="lg">
          Simpan Doa
        </Button>
      }
    >
      <form id="dua-form" onSubmit={submit} className="space-y-5 pt-1">
        <Field label="Judul doa" htmlFor="dua-title">
          <input
            id="dua-title"
            autoFocus
            className={cn('input', errors.title && 'border-danger')}
            placeholder="Contoh: Doa Nabi Yunus"
            value={form.title}
            onChange={(e) => set('title', e.target.value)}
          />
          {errors.title && <p className="mt-1.5 text-[12.5px] font-medium text-danger">{errors.title}</p>}
        </Field>

        <Field label="Kategori">
          <div className="flex flex-wrap gap-2">
            {(Object.keys(DUA_CATEGORIES) as DuaCategory[]).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => set('category', c)}
                className={cn(
                  'rounded-full border px-3.5 py-2 text-[13px] font-semibold transition',
                  form.category === c ? 'border-primary bg-primary text-white' : 'border-line bg-card text-muted',
                )}
              >
                {DUA_CATEGORIES[c].emoji} {DUA_CATEGORIES[c].label}
              </button>
            ))}
          </div>
        </Field>

        <Field label="Teks Arab" htmlFor="dua-arabic">
          <textarea
            id="dua-arabic"
            dir="rtl"
            lang="ar"
            rows={3}
            className={cn('input arabic resize-none text-[22px]', errors.arabic && 'border-danger')}
            placeholder="اَللّٰهُمَّ ..."
            value={form.arabic}
            onChange={(e) => set('arabic', e.target.value)}
          />
          {errors.arabic && <p className="mt-1.5 text-[12.5px] font-medium text-danger">{errors.arabic}</p>}
        </Field>

        <Field label="Latin / transliterasi" htmlFor="dua-latin">
          <textarea
            id="dua-latin"
            rows={2}
            className="input resize-none italic"
            placeholder="Allaahumma ..."
            value={form.transliteration}
            onChange={(e) => set('transliteration', e.target.value)}
          />
        </Field>

        <Field label="Terjemahan" htmlFor="dua-translation">
          <textarea
            id="dua-translation"
            rows={3}
            className="input resize-none"
            placeholder="Ya Allah, ..."
            value={form.translation}
            onChange={(e) => set('translation', e.target.value)}
          />
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Sumber" hint="(opsional)" htmlFor="dua-source">
            <input
              id="dua-source"
              className="input"
              placeholder="mis. QS. Al-Baqarah: 201"
              value={form.source ?? ''}
              onChange={(e) => set('source', e.target.value)}
            />
          </Field>
          <Field label="Target bacaan" hint="(opsional)" htmlFor="dua-target">
            <input
              id="dua-target"
              type="number"
              min={0}
              inputMode="numeric"
              className="input"
              placeholder="mis. 33"
              value={form.target ?? ''}
              onChange={(e) => set('target', e.target.value ? Number(e.target.value) : undefined)}
            />
          </Field>
        </div>

        <Field label="Catatan" hint="(opsional)" htmlFor="dua-notes">
          <input
            id="dua-notes"
            className="input"
            placeholder="mis. Dibaca setelah shalat Subuh"
            value={form.notes ?? ''}
            onChange={(e) => set('notes', e.target.value)}
          />
        </Field>

        <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-line bg-soft-2 px-4 py-3">
          <span className="text-[14px] font-semibold text-ink">❤️ Tandai sebagai favorit</span>
          <input
            type="checkbox"
            checked={form.favorite}
            onChange={(e) => set('favorite', e.target.checked)}
            className="h-5 w-5 accent-[var(--primary)]"
          />
        </label>
      </form>
    </Modal>
  );
}

import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Plus, Search, X } from 'lucide-react';
import { BacaanShortcuts } from '../components/BacaanShortcuts';
import type { Dua as DuaType, DuaCategory } from '../types';
import { useDua } from '../hooks/useDua';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { DUA_CATEGORIES } from '../data/constants';
import { DuaCard } from '../components/DuaCard';
import { DuaForm } from '../components/DuaForm';
import { Chip, ConfirmDialog, EmptyState } from '../components/ui';
import { toast } from '../store/toastStore';
import { useAppStore, type DuaInput } from '../store/appStore';
import { copyText } from '../utils/storage';

type Filter = 'all' | 'favorite' | DuaCategory;

/** Normalisasi untuk pencarian: huruf kecil, tanpa harakat & tanda baca transliterasi. */
const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '')
    .replace(/[\u0300-\u036f'’`-]/g, '');

export default function DuaPage() {
  const { duas, addDua, updateDua, deleteDua, toggleFavorite, readDua } = useDua();
  const setTasbih = useAppStore((s) => s.setTasbih);
  const navigate = useNavigate();

  const [params] = useSearchParams();
  const cari = params.get('cari');
  const [query, setQuery] = useState(cari ?? '');
  const deferredQuery = useDeferredValue(query);
  const [filter, setFilter] = useLocalStorage<Filter>('nur-planner:dua-filter', 'all');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<DuaType | null>(null);
  const [deleting, setDeleting] = useState<DuaType | null>(null);

  // Dibuka dari tautan (?cari=...) → tampilkan semua kategori agar hasil tidak tersaring.
  useEffect(() => {
    if (cari) {
      setQuery(cari);
      setFilter('all');
    }
  }, [cari, setFilter]);

  const results = useMemo(() => {
    const q = normalize(deferredQuery.trim());
    return duas.filter((d) => {
      if (filter === 'favorite' && !d.favorite) return false;
      if (filter !== 'all' && filter !== 'favorite' && d.category !== filter) return false;
      if (!q) return true;
      const hay = normalize(
        [d.title, DUA_CATEGORIES[d.category].label, d.arabic, d.transliteration, d.translation, d.source ?? '', d.notes ?? ''].join(' '),
      );
      return q.split(/\s+/).every((w) => hay.includes(w));
    });
  }, [duas, deferredQuery, filter]);

  const favCount = duas.filter((d) => d.favorite).length;

  const chips: { value: Filter; label: string; emoji: string }[] = [
    { value: 'all', label: 'Semua', emoji: '✨' },
    { value: 'favorite', label: 'Favorit', emoji: '❤️' },
    ...(Object.keys(DUA_CATEGORIES) as DuaCategory[]).map((c) => ({
      value: c as Filter,
      label: DUA_CATEGORIES[c].label,
      emoji: DUA_CATEGORIES[c].emoji,
    })),
  ];

  const submit = (input: DuaInput) => {
    if (editing) {
      updateDua(editing.id, input);
      toast('Doa berhasil diperbarui 🤍');
    } else {
      addDua(input);
      toast('Doa berhasil ditambahkan 🤍');
    }
    setFormOpen(false);
    setEditing(null);
  };

  const copy = async (d: DuaType) => {
    const text = [d.title, '', d.arabic, '', d.transliteration, '', `"${d.translation}"`, d.source ? `(${d.source})` : '']
      .filter((l, i, arr) => l !== '' || arr[i - 1] !== '')
      .join('\n')
      .trim();
    const ok = await copyText(text);
    toast(ok ? 'Doa berhasil disalin.' : 'Gagal menyalin doa', ok ? 'default' : 'danger');
  };

  const openTasbih = (d: DuaType) => {
    setTasbih({ label: d.title, duaId: d.id, count: 0, target: d.target ?? 33 });
    navigate('/tasbih');
  };

  return (
    <div className="animate-fade-up">
      <section className="card p-4 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[12px] font-bold tracking-[0.08em] text-muted uppercase">🤲 Munajat &amp; Doa Pilihan</p>
            <h1 className="mt-1 text-[22px] leading-tight font-extrabold tracking-tight text-ink sm:text-[26px]">
              Kumpulan Doa Manifestasi
            </h1>
          </div>
          <button
            type="button"
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
            className="inline-flex h-11 shrink-0 items-center gap-1 rounded-full bg-primary px-4 text-[14px] font-bold text-white shadow-[0_6px_16px_-6px_var(--primary)] transition active:scale-95"
          >
            <Plus size={17} strokeWidth={2.6} /> <span className="hidden min-[380px]:inline">Tambah</span> Doa
          </button>
        </div>

        <BacaanShortcuts className="mt-5" />

        {/* Search */}
        <div className="relative mt-5">
          <Search size={19} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari doa (rezeki, ketenangan, Nabi Yunus)..."
            aria-label="Cari doa"
            className="h-13 w-full rounded-full border border-line bg-soft-2 pr-11 pl-12 text-[15px] text-ink outline-none transition placeholder:text-faint focus:border-primary focus:bg-card focus:ring-4 focus:ring-primary/15 [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button
              type="button"
              aria-label="Hapus pencarian"
              onClick={() => setQuery('')}
              className="absolute top-1/2 right-3 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-soft text-muted"
            >
              <X size={16} />
            </button>
          )}
        </div>

        {/* Chips kategori */}
        <div className="no-scrollbar -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:-mx-6 sm:px-6">
          {chips.map((c) => (
            <Chip key={c.value} active={filter === c.value} onClick={() => setFilter(c.value)} icon={c.emoji}>
              {c.label}
              {c.value === 'favorite' && favCount > 0 && <span className="opacity-70">({favCount})</span>}
            </Chip>
          ))}
        </div>

        <p className="mt-3 text-[12.5px] text-muted">
          {results.length} doa{deferredQuery && ` untuk “${deferredQuery}”`}
        </p>

        <div className="mt-3 grid grid-cols-[minmax(0,1fr)] gap-4 xl:grid-cols-2">
          {results.length === 0 ? (
            <div className="xl:col-span-2">
              <EmptyState
                emoji={filter === 'favorite' ? '❤️' : '🔍'}
                title={
                  filter === 'favorite' && !query
                    ? 'Belum ada doa favorit.'
                    : duas.length === 0
                      ? 'Belum ada doa tersimpan.'
                      : 'Doa tidak ditemukan.'
                }
                description={
                  filter === 'favorite' && !query
                    ? 'Ketuk ikon ❤️ pada doa untuk menyimpannya di sini.'
                    : 'Coba kata kunci atau kategori lain.'
                }
              />
            </div>
          ) : (
            results.map((d) => (
              <DuaCard
                key={d.id}
                dua={d}
                onFavorite={() => toast(toggleFavorite(d.id) ? 'Doa ditambahkan ke favorit. ❤️' : 'Doa dihapus dari favorit.')}
                onEdit={() => {
                  setEditing(d);
                  setFormOpen(true);
                }}
                onDelete={() => setDeleting(d)}
                onRead={() => {
                  readDua(d.id);
                  if (d.target && d.readCount + 1 === d.target) toast('Alhamdulillah, target bacaan tercapai 🤍', 'success');
                }}
                onTasbih={() => openTasbih(d)}
                onCopy={() => copy(d)}
              />
            ))
          )}
        </div>
      </section>

      <DuaForm
        open={formOpen}
        initial={editing}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
        onSubmit={submit}
      />
      <ConfirmDialog
        open={!!deleting}
        title="Hapus doa?"
        message={`"${deleting?.title}" akan dihapus dari kumpulan doa.`}
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          if (deleting) deleteDua(deleting.id);
          toast('Doa dihapus');
        }}
      />
    </div>
  );
}

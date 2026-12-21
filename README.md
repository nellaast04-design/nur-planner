# Nur Planner — Islamic Life Planner

> Plan your goals. Track your ibadah. Keep your heart close to Allah.

Planner Islami personal: Goals & Hajat, tracker Shalat & Amalan, riwayat ibadah, kumpulan doa, dan tasbih digital. Semua data tersimpan lokal di browser (localStorage).

## Menjalankan

```bash
npm install
npm run dev      # development: http://localhost:5173
npm run build    # build produksi ke dist/
npm run preview  # pratinjau hasil build
```

## Stack
React 19 · TypeScript · Vite · Tailwind CSS v4 · Zustand (persist) · React Router (HashRouter) · dnd-kit · Lucide

## Struktur
```
src/
├── components/      # GoalCard, GoalForm, GoalDetail, PrayerTracker, PracticeCard, PracticeForm,
│   │                # DuaCard, DuaForm, TasbihCounter, DateNavigator, WeekChart, Layout, Sidebar, BottomNavigation
│   └── ui/          # Button, Checkbox, Chip, Modal (bottom sheet), ConfirmDialog, ProgressBar, Pill, Segmented, Toaster…
├── pages/           # Home, Goals, Worship, History, Dua, Tasbih, Settings
├── hooks/           # useGoals, useWorship, useDua, useTasbih, useLocalStorage, useTheme
├── store/           # appStore (state + actions + persist), toastStore
├── data/            # defaultDuas, defaults (data contoh), constants
├── types/           # model data TypeScript
└── utils/           # date, storage (export/import), calculations, dnd
```

Menambah doa default: tambahkan objek di `src/data/defaultDuas.ts` (sertakan `source`).

import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { useTheme } from './hooks/useTheme';
import Home from './pages/Home';
import Goals from './pages/Goals';
import Worship from './pages/Worship';
import History from './pages/History';
import Dua from './pages/Dua';
import Tasbih from './pages/Tasbih';
import Settings from './pages/Settings';
import PrayerSchedule from './pages/PrayerSchedule';
import { Suspense, lazy } from 'react';

// Halaman bacaan berisi data teks besar → dimuat terpisah.
const Dzikir = lazy(() => import('./pages/Dzikir'));
const AlWaqiah = lazy(() => import('./pages/AlWaqiah'));
const Loading = () => <p className="py-16 text-center text-[14px] text-muted">Memuat…</p>;

export default function App() {
  useTheme();
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="goals" element={<Goals />} />
          <Route path="ibadah" element={<Worship />} />
          <Route path="ibadah/riwayat" element={<History />} />
          <Route path="doa" element={<Dua />} />
          <Route path="tasbih" element={<Tasbih />} />
          <Route path="jadwal" element={<PrayerSchedule />} />
          <Route path="dzikir" element={<Suspense fallback={<Loading />}><Dzikir /></Suspense>} />
          <Route path="al-waqiah" element={<Suspense fallback={<Loading />}><AlWaqiah /></Suspense>} />
          <Route path="pengaturan" element={<Settings />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}

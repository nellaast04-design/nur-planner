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
          <Route path="pengaturan" element={<Settings />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}

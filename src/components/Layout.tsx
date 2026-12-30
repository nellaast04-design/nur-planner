import { Outlet, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { BottomNavigation } from './BottomNavigation';
import { Sidebar } from './Sidebar';
import { Toaster } from './ui';
import { AccessGate } from './AccessGate';
import { usePrayerReminder } from '../hooks/usePrayerReminder';

export function Layout() {
  const { pathname } = useLocation();
  usePrayerReminder();
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);

  return (
    <div className="flex min-h-dvh">
      <Sidebar />
      <main className="min-w-0 flex-1 pb-[calc(96px+env(safe-area-inset-bottom))] lg:pb-12">
        <div className="mx-auto w-full max-w-[1100px] px-4 pt-5 sm:px-6 lg:px-10 lg:pt-10">
          <Outlet />
        </div>
      </main>
      <BottomNavigation />
      <Toaster />
      <AccessGate />
    </div>
  );
}

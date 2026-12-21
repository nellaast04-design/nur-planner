import { useEffect } from 'react';
import { useAppStore } from '../store/appStore';

/** Menerapkan mode terang/gelap & aksen warna ke <html>. */
export function useTheme() {
  const mode = useAppStore((s) => s.settings.mode);
  const accent = useAppStore((s) => s.settings.accent);

  useEffect(() => {
    const root = document.documentElement;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const dark = mode === 'dark' || (mode === 'system' && media.matches);
      root.classList.toggle('dark', dark);
      root.dataset.accent = accent;
      const meta = document.querySelector('meta[name="theme-color"]');
      meta?.setAttribute('content', getComputedStyle(root).getPropertyValue('--bg').trim() || '#F5FAFF');
    };
    apply();
    media.addEventListener('change', apply);
    return () => media.removeEventListener('change', apply);
  }, [mode, accent]);
}

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: './',
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        // Halaman promosi & aktivasi berdiri sendiri: jangan di-cache dan jangan diarahkan ke aplikasi.
        globIgnores: ['promo/**', 'aktivasi/**', 'shared/**'],
        navigateFallbackDenylist: [/\/promo\//, /\/aktivasi\//, /\/api\//],
      },
      manifest: {
        name: 'Nur Planner — Islamic Life Planner',
        short_name: 'Nur Planner',
        description: 'Plan your goals. Track your ibadah. Keep your heart close to Allah.',
        lang: 'id',
        start_url: './',
        scope: './',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#F5FAFF',
        theme_color: '#F5FAFF',
        icons: [
          { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
});

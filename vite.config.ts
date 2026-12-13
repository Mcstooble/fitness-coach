import path from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig(({ command }) => ({
  // GitHub Pages serves the build from /fitness-coach/, not the domain root.
  base: command === 'build' ? '/fitness-coach/' : '/',
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, 'src'),
    },
  },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg'],
      manifest: {
        name: 'Fitness Coach',
        short_name: 'Coach',
        description: 'Personal AI fitness and performance coach',
        // Relative, not absolute — correct under GitHub Pages' /fitness-coach/ subpath
        // and under a root deployment alike.
        start_url: '.',
        scope: '.',
        display: 'standalone',
        background_color: '#101113',
        theme_color: '#101113',
        orientation: 'portrait',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'icons/icon-maskable-192.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // App shell + static assets only; Supabase/Edge Function calls are never cached —
        // offline workout data is handled by the app's own IndexedDB layer (src/lib/offline),
        // not by service-worker response caching.
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        navigateFallbackDenylist: [/^\/functions\//],
      },
      devOptions: {
        enabled: true,
      },
    }),
  ],
}))

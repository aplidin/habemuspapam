import { fileURLToPath, URL } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';
import { VitePWA } from 'vite-plugin-pwa';
import { viteSingleFile } from 'vite-plugin-singlefile';

const alias = (dir: string) => fileURLToPath(new URL(dir, import.meta.url));

// ONLINE=1 genera la versión alojada: rutas relativas y nombres de archivo
// estables, para que cada republicación sustituya a la anterior.
const online = process.env.ONLINE === '1';
// OFFLINE=1 genera un único index.html con todo dentro, para abrirlo con doble clic.
const offline = process.env.OFFLINE === '1';

export default defineConfig({
  // BASE_PATH permite publicar el juego bajo un subdirectorio (p. ej. "./").
  base: online || offline ? './' : (process.env.BASE_PATH ?? '/'),
  build: offline
    ? { outDir: 'dist-offline', assetsInlineLimit: 100_000_000, cssCodeSplit: false }
    : online
    ? {
        outDir: 'dist-online',
        rollupOptions: {
          output: {
            entryFileNames: 'assets/app.js',
            chunkFileNames: 'assets/[name].js',
            assetFileNames: 'assets/[name][extname]',
          },
        },
      }
    : {},
  resolve: {
    alias: {
      '@engine': alias('./src/engine'),
      '@data': alias('./src/data'),
      '@store': alias('./src/store'),
      '@ui': alias('./src/ui'),
    },
  },
  plugins: [
    react(),
    ...(offline ? [viteSingleFile()] : []),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'icons/*.png'],
      manifest: {
        id: 'habemus-papam',
        name: 'HABEMUS PAPAM: Después de León XIV',
        short_name: 'Habemus Papam',
        description:
          'Simulador estratégico, diplomático y pastoral del Pontificado. Jugable sin conexión.',
        lang: 'es',
        dir: 'ltr',
        start_url: '.',
        scope: '.',
        display: 'standalone',
        orientation: 'any',
        theme_color: '#120E0A',
        background_color: '#120E0A',
        categories: ['games', 'strategy'],
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          {
            src: 'icons/icon-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        // Todo lo que el juego necesita viaja en el precache: modo avión real.
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2,webmanifest}'],
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        skipWaiting: true,
        navigateFallback: 'index.html',
      },
    }),
  ],
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
  },
});

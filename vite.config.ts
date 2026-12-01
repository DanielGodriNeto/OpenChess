import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg', 'stockfish/stockfish-19-lite-single.js', 'stockfish/stockfish-19-lite-single.wasm'],
      workbox: {
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        globPatterns: ['**/*.{js,css,html,svg,wasm}'],
      },
      manifest: {
        name: 'OpenChess',
        short_name: 'OpenChess',
        description: 'Treinador adaptativo de aberturas de xadrez com repetição espaçada.',
        theme_color: '#161512',
        background_color: '#161512',
        display: 'standalone',
        icons: [
          {
            src: '/icon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any maskable',
          },
        ],
      },
    }),
  ],
});

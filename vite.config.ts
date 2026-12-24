import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

// The server build sets BASE_PATH=/ (Dockerfile); `npm run dev` uses the path below.
export default defineConfig({
  base: process.env.BASE_PATH ?? '/german-spirit-trip/',
  build: { chunkSizeWarningLimit: 1500 },
  server: { proxy: { '/api': 'http://localhost:8787' } },
  plugins: [
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icons/*.png'],
      workbox: {
        globPatterns: ['**/*.{js,css,html,png,jpg,webp,svg,json,woff2}'],
        globIgnores: ['audio/**'],
        navigateFallbackDenylist: [/^\/api\//],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        // Narration clips: cached the first time they play, or all at once from the parent page.
        // Safari asks for audio in pieces (Range), so stored clips must be cut to order. The list of
        // clips is stored too: without it the app would not know offline that it has them.
        runtimeCaching: [
          { urlPattern: /\/audio\/manifest\.json$/, handler: 'NetworkFirst', options: { cacheName: 'narration-list', networkTimeoutSeconds: 4 } },
          { urlPattern: /\/audio\/.*\.(mp3|m4a)$/, handler: 'CacheFirst', options: { cacheName: 'narration', rangeRequests: true, cacheableResponse: { statuses: [200] } } },
        ],
      },
      manifest: {
        name: '德国精神之旅 · Reise durch Deutschland',
        short_name: '德国精神之旅',
        description: '小扫带我们找回歌德的魔法书：家庭公路旅行地图游戏',
        lang: 'zh-CN',
        display: 'fullscreen',
        orientation: 'any',
        background_color: '#bfe0ec',
        theme_color: '#bfe0ec',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
        ],
      },
    }),
  ],
});

import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: process.env.SITE_URL || 'https://example.com',
  output: 'static',
  integrations: [sitemap()],
  // hls.js (~580 KB) is lazy-loaded only when a Mux stream is played in a browser without native HLS.
  vite: { build: { chunkSizeWarningLimit: 700 } },
});

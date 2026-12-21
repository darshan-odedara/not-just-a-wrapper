import { defineConfig } from 'vite';
import { cloudflare } from '@cloudflare/vite-plugin';

// Astro has already rendered every page. Copy its output verbatim as static assets.
export default defineConfig({
  publicDir: 'dist',
  build: { outDir: '.cloudflare/bundle' },
  plugins: [cloudflare()],
});

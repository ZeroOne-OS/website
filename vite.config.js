import { defineConfig } from 'vite';
import preact from '@preact/preset-vite';

// GitHub Pages serves the site from /website/. Change BASE_PATH to deploy elsewhere
// (for example BASE_PATH=/ on a custom domain).
export default defineConfig({
  base: process.env.BASE_PATH || '/website/',
  plugins: [preact()],
  build: { outDir: 'dist', assetsDir: 'assets/app' },
});

import { defineConfig } from 'vite';
import preact from '@preact/preset-vite';
import { guides } from './scripts/guides-plugin.js';

// Defaults to root ("/") for https://zeroone-os.github.io/.
// GitHub Actions automatically sets BASE_PATH from actions/configure-pages so builds
// work seamlessly both before and after renaming ZeroOne-OS/website -> ZeroOne-OS/zeroone-os.github.io.
const rawBase = (process.env.BASE_PATH || '/').replace(/\/+$/, '');
const base = rawBase ? `${rawBase}/` : '/';

export default defineConfig({
  base,
  plugins: [preact(), guides()],
  build: { outDir: 'dist', assetsDir: 'assets/app', manifest: true },
});

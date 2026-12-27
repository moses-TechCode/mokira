import { defineConfig } from 'vite';
import liteStyle from './packages/mokira/src/style/vite.js';
import liteOffline from './packages/mokira/src/pwa/vite.js';
import config from './lite.config.js';

export default defineConfig({
  root: process.env.VITEST ? '.' : process.env.APP || 'examples/offline',
  esbuild: { jsx: 'automatic', jsxImportSource: 'mokira' },
  plugins: [liteStyle({ content: ['.'], config }), liteOffline()],
  base: './',
  server: { host: true },
  build: { outDir: '../../dist/app', emptyOutDir: true }
});

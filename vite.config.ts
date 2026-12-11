import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  base: './',
  plugins: [react()],
  resolve: {
    alias: {
      '@instinct/files': fileURLToPath(new URL('./src/platform.tsx', import.meta.url)),
    },
  },
  build: {
    target: 'es2020',
    chunkSizeWarningLimit: 4000,
    assetsDir: 'assets',
    rollupOptions: {
      output: {
        entryFileNames: 'assets/app.[hash].js',
        assetFileNames: 'assets/app.[hash].[ext]',
        chunkFileNames: 'assets/[name].[hash].js',
      },
    },
  },
});

/// <reference types="vitest/config" />
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    port: 5173,
    open: true,
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
  base: '/',
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
    testTimeout: 15000,
    // Configuración estable para CI (GitHub Actions Ubuntu runners)
    // pool: 'threads' es más estable que forks en CI - comparte memoria, menos overhead
    // Spread con type assertion para evitar errores de tipos desactualizados (Vitest v5 runtime OK)
    ...({
      pool: 'threads',
      poolOptions: {
        threads: { singleThread: true },
      },
      isolate: false,
      maxConcurrency: 1,
      fileParallelism: false,
      hookTimeout: 60000,
      teardownTimeout: 30000,
      sequence: { shuffle: false, hooks: 'list' },
      logHeapUsage: false,
    } as Record<string, unknown>),
  },
});

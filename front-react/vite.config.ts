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
    pool: 'forks',
    // singleFork: true usa un solo worker - evita EventEmitter leaks
    // poolOptions es válido en Vitest v5 runtime
    // @ts-expect-error poolOptions existe en runtime
    poolOptions: {
      forks: {
        singleFork: true,
        isolate: false, // compartir contexto entre tests en el mismo fork
      },
    },
    // No crear múltiples forks - secuencial
    maxConcurrency: 1,
    // Timeouts generosos para CI
    hookTimeout: 60000,
    teardownTimeout: 30000,
    // Ejecutar tests en orden determinista
    sequence: {
      shuffle: false,
      hooks: 'list',
    },
    // Evitar warnings de MaxListeners
    logHeapUsage: false,
  },
});

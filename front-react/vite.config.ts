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
    // happy-dom es más ligero y compatible con threads (evita webidl/undici errors en forks)
    environment: 'happy-dom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
    testTimeout: 15000,
    // Configuración estable para CI (GitHub Actions Ubuntu runners)
    // pool: 'threads' + happy-dom evita webidl/undici errors en CI
    // Spread con type assertion para evitar errores de tipos desactualizados (Vitest v5 runtime OK)
    ...({
      pool: 'threads',
      singleThread: true,     // Un solo thread - evita overhead
      isolate: true,          // Aislar cada test file
      maxConcurrency: 1,
      fileParallelism: false,
      hookTimeout: 60000,
      teardownTimeout: 30000,
      sequence: { shuffle: false, hooks: 'list' },
      logHeapUsage: false,
    } as Record<string, unknown>),
    // Cobertura: deshabilitar thresholds locales (se valida global en CI)
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'json-summary', 'html', 'lcov'],
      reportsDirectory: 'coverage',
      thresholds: {
        global: {
          statements: 0,
          branches: 0,
          functions: 0,
          lines: 0,
        },
      },
    },
  },
});
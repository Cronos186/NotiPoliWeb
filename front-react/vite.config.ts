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
    // poolOptions fue removido en Vitest 4 - usar opciones top-level
    // pool: 'forks' es más estable con jsdom en CI (evita webidl errors con threads)
    // Spread con type assertion para evitar errores de tipos desactualizados (Vitest v5 runtime OK)
    ...({
      pool: 'forks',
      singleFork: true,
      isolate: true,         // IMPORTANTE: aislar cada test file para evitar webidl leaks
      maxConcurrency: 1,
      fileParallelism: false,
      hookTimeout: 60000,
      teardownTimeout: 30000,
      sequence: { shuffle: false, hooks: 'list' },
      logHeapUsage: false,
      // Evitar problemas con undici/webidl en forks
      poolOptions: {
        forks: {
          singleFork: true,
        },
      },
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
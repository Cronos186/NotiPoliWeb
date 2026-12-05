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
    // Configuración de pool para CI (evita errores de forks en GitHub Actions)
    pool: 'forks',
    // poolOptions es válido en Vitest v5 pero los types pueden estar desactualizados
    // @ts-expect-error poolOptions existe en runtime
    poolOptions: {
      forks: {
        singleFork: true,
      },
    },
    // Compartir jsdom entre tests para reducir overhead
    isolate: false,
    // Configuración específica para CI
    maxConcurrency: process.env.CI ? 1 : 4,
    // Aumentar timeouts en CI
    hookTimeout: process.env.CI ? 30000 : 10000,
    teardownTimeout: process.env.CI ? 30000 : 10000,
    // Deshabilitar paralelismo en CI para estabilidad
    sequence: {
      shuffle: false,
      hooks: 'list',
    },
  },
});

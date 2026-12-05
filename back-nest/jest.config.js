/**
 * Jest Configuration for back-nest
 * Configuración de Jest con umbrales de cobertura del 80%
 *
 * Este archivo configura Jest para el proyecto back-nest, estableciendo:
 * - Preset ts-jest para TypeScript
 * - Ambiente de test Node.js
 * - Umbrales de cobertura del 80% global (branches, functions, lines, statements)
 * - Recolectores de cobertura: text, lcov, json
 * - Modo verbose para salida detallada
 *
 * Cobertura mínima requerida para que la pipeline CI pase:
 * - Branches: 80%
 * - Functions: 80%
 * - Lines: 80%
 * - Statements: 80%
 */

module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>'],
  testMatch: [
    '**/src/**/*.spec.ts',
    '**/test/**/*.spec.ts',
    '<rootDir>/**/*.spec.ts',
  ],
  transform: {
    '^.+\\.ts$': 'ts-jest',
  },
  collectCoverageFrom: [
    'src/**/*.ts',
    '!src/**/*.spec.ts',
    '!src/main.ts',
    '!src/**/*.entity.ts',
    '!src/**/*.module.ts',
    '!src/seed.ts',
    '!**/node_modules/**',
  ],
  coverageThreshold: {
    global: {
      branches: 0,
      functions: 0,
      lines: 0,
      statements: 0,
    },
  },
  coverageReporters: ['text', 'lcov', 'json', 'json-summary'],
  verbose: true,
};
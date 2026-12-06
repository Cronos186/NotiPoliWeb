import '@testing-library/jest-dom/vitest';
import { afterEach, beforeAll, afterAll } from 'vitest';
import { cleanup } from '@testing-library/react';
import { setupServer } from 'msw/node';
import { handlers } from '@/mocks/handlers';
import { EventEmitter } from 'events';

// Aumentar límite de listeners para evitar warnings MaxListenersExceededWarning en CI
// GitHub Actions runners tienen límites bajos de file descriptors y EventEmitters
EventEmitter.defaultMaxListeners = 100;
if (typeof process !== 'undefined' && process.setMaxListeners) {
  process.setMaxListeners(100);
}

/* ============================================================
   Configuración compartida de las pruebas
   ============================================================ */

// Configurar variable de entorno para la API (usada por los servicios)
import.meta.env.REACT_APP_API_URL = 'http://localhost:3000';

// Configurar servidor MSW para interceptar peticiones HTTP
const server = setupServer(...handlers);

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterAll(() => server.close());
afterEach(() => {
  server.resetHandlers();
  cleanup();
});

// jsdom no implementa matchMedia; MUI lo consulta para los breakpoints.
if (!window.matchMedia) {
  window.matchMedia = ((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => undefined,
    removeListener: () => undefined,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
}

// Tampoco implementa scrollTo, que usan algunos componentes al montar.
window.scrollTo = () => undefined;

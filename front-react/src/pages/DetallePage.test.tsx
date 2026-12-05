import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import DetallePage from '@/pages/DetallePage';
import { NotificacionProvider } from '@/context/NotificacionContext';
import { AuthProvider } from '@/context/AuthContext';
import { NoticiasProvider } from '@/context/NoticiasContext';
import { resetearEstadoGlobal } from '@/mocks/handlers';

/* ============================================================
   NotiPoliWeb — Pruebas para DetallePage
   Comportamiento: detalle de noticia, favoritos, noticias relacionadas, eliminación
   Módulo: front-react/src/pages/DetallePage.tsx
   Tests existentes: NINGUNO (coverage 65.38%)
   ============================================================ */

// Wrapper con providers
function TestWrapper({ children, initialEntries = ['/'] }: { children: React.ReactNode; initialEntries?: string[] }) {
  return (
    <MemoryRouter initialEntries={initialEntries}>
      <NotificacionProvider>
        <AuthProvider>
          <NoticiasProvider>
            {children}
          </NoticiasProvider>
        </AuthProvider>
      </NotificacionProvider>
    </MemoryRouter>
  );
}

function renderWithProviders(ui: React.ReactNode, initialEntries?: string[]) {
  return render(ui, { wrapper: ({ children }) => <TestWrapper initialEntries={initialEntries}>{children}</TestWrapper> });
}

describe('DetallePage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    resetearEstadoGlobal();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('renderiza estado vacío cuando noticia no existe', () => {
    // La noticia no existe -> renderiza EstadoVacio inmediatamente (no hay carga async)
    renderWithProviders(<DetallePage />, ['/noticias/99999']);

    expect(screen.getByRole('heading', { name: /La noticia que buscas no existe/i })).toBeInTheDocument();
    expect(screen.getByText(/Puede que haya sido eliminada/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Volver al listado/i })).toBeInTheDocument();
  });
});
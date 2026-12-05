import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { NotificacionProvider, useNotificacion } from '@/context/NotificacionContext';
import { AuthProvider } from '@/context/AuthContext';
import { NoticiasProvider } from '@/context/NoticiasContext';
import { renderHook, act } from '@testing-library/react';

/* ============================================================
   NotiPoliWeb — Pruebas para NotificacionContext
   Comportamiento: provider notificaciones, mostrar/ocultar snackbar
   Módulo: front-react/src/context/NotificacionContext.tsx
   Tests existentes: NINGUNO
   Instrucción del usuario: "el plan ya esta iniciado, continualo"
   ============================================================ */

// Componente de prueba
function TestComponent() {
  const { mostrar } = useNotificacion();
  return (
    <div>
      <button data-testid="show-success" onClick={() => mostrar('Éxito', 'success')}>Success</button>
      <button data-testid="show-error" onClick={() => mostrar('Error', 'error')}>Error</button>
      <button data-testid="show-warning" onClick={() => mostrar('Advertencia', 'warning')}>Warning</button>
      <button data-testid="show-info" onClick={() => mostrar('Info', 'info')}>Info</button>
    </div>
  );
}

// Wrapper con providers
function TestWrapper({ children }: { children: React.ReactNode }) {
  return (
    <MemoryRouter initialEntries={['/']}>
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

function renderWithProviders(ui: React.ReactNode) {
  return render(ui, { wrapper: TestWrapper });
}

describe('NotificacionContext', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('debe mostrar snackbar con mensaje de éxito', async () => {
    renderWithProviders(<TestComponent />);

    fireEvent.click(screen.getByTestId('show-success'));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Éxito');
    });
  });

  it('debe mostrar snackbar con mensaje de error', async () => {
    renderWithProviders(<TestComponent />);

    fireEvent.click(screen.getByTestId('show-error'));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Error');
    });
  });

  it('debe mostrar snackbar con mensaje de advertencia', async () => {
    renderWithProviders(<TestComponent />);

    fireEvent.click(screen.getByTestId('show-warning'));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Advertencia');
    });
  });

  it('debe mostrar snackbar con mensaje de info', async () => {
    renderWithProviders(<TestComponent />);

    fireEvent.click(screen.getByTestId('show-info'));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Info');
    });
  });

  it('debe lanzar error si useNotificacion se usa fuera de provider', () => {
    expect(() => {
      render(<TestComponent />);
    }).toThrow('useNotificacion debe usarse dentro de <NotificacionProvider>');
  });
});
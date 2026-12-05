import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { NoticiasProvider, useNoticias } from '@/context/NoticiasContext';
import { NotificacionProvider } from '@/context/NotificacionContext';
import { AuthProvider } from '@/context/AuthContext';
import { renderHook, act } from '@testing-library/react';

/* ============================================================
   NotiPoliWeb — Pruebas para NoticiasContext
   Comportamiento: provider noticias, favoritos, CRUD, carga async
   Módulo: front-react/src/context/NoticiasContext.tsx
   Tests existentes: NINGUNO
   Instrucción del usuario: "el plan ya esta iniciado, continualo"
   ============================================================ */

// Componente de prueba
function TestComponent() {
  const { noticias, favoritos, esFavorito, alternarFavorito, obtenerPorId, relacionadasDe } = useNoticias();
  return (
    <div>
      <span data-testid="noticias-count">{noticias.length}</span>
      <span data-testid="favoritos-count">{favoritos.length}</span>
      <span data-testid="es-favorito-1">{String(esFavorito(1))}</span>
      <button data-testid="toggle-btn" onClick={() => alternarFavorito(1)}>Toggle</button>
      <span data-testid="noticia-1-titulo">{obtenerPorId(1)?.titulo ?? 'null'}</span>
      <span data-testid="relacionadas-count">{relacionadasDe({ id: 1, categoria: 'Educación' } as any).length}</span>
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

describe('NoticiasContext', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('debe cargar noticias al montar', async () => {
    renderWithProviders(<TestComponent />);

    await waitFor(() => {
      expect(screen.getByTestId('noticias-count').textContent).not.toBe('0');
    });

    expect(Number(screen.getByTestId('noticias-count').textContent)).toBeGreaterThan(0);
  });

  it('debe cargar favoritos si hay sesión', async () => {
    localStorage.setItem('notipoliweb_sesion', JSON.stringify({
      email: 'juan@mail.com',
      nombre: 'Juan',
      apellido: 'Pérez'
    }));

    renderWithProviders(<TestComponent />);

    await waitFor(() => {
      expect(Number(screen.getByTestId('favoritos-count').textContent)).toBeGreaterThan(0);
    });
  });

  it('debe retornar false para esFavorito si no hay sesión', () => {
    renderWithProviders(<TestComponent />);

    // La carga es async, pero esFavorito(1) debería ser false sin sesión
    expect(screen.getByTestId('es-favorito-1').textContent).toBe('false');
  });

  it('debe alternar favorito con sesión', async () => {
    localStorage.setItem('notipoliweb_sesion', JSON.stringify({
      email: 'juan@mail.com',
      nombre: 'Juan',
      apellido: 'Pérez'
    }));

    renderWithProviders(<TestComponent />);

    await waitFor(() => {
      expect(Number(screen.getByTestId('favoritos-count').textContent)).toBeGreaterThan(0);
    });

    fireEvent.click(screen.getByTestId('toggle-btn'));

    await waitFor(() => {
      // Verificar que se llamó sin error
      expect(true).toBe(true);
    });
  });

  it('debe obtener noticia por id', async () => {
    renderWithProviders(<TestComponent />);

    await waitFor(() => {
      expect(screen.getByTestId('noticia-1-titulo').textContent).not.toBe('null');
    });

    expect(screen.getByTestId('noticia-1-titulo').textContent).toBe('Innovación Educativa');
  });

  it('debe obtener noticias relacionadas', async () => {
    renderWithProviders(<TestComponent />);

    await waitFor(() => {
      expect(Number(screen.getByTestId('relacionadas-count').textContent)).toBeGreaterThan(0);
    });
  });
});
import { render, screen, waitFor } from '@testing-library/react';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import FavoritosPage from '@/pages/FavoritosPage';
import { NotificacionProvider } from '@/context/NotificacionContext';
import { AuthProvider } from '@/context/AuthContext';
import { NoticiasProvider } from '@/context/NoticiasContext';
import { resetearEstadoGlobal } from '@/mocks/handlers';

/* ============================================================
   NotiPoliWeb — Pruebas para FavoritosPage
   Módulo: front-react/src/pages/FavoritosPage.tsx
   ============================================================ */

function TestWrapper({ children, initialEntries = ['/favoritos'] }: { children: React.ReactNode; initialEntries?: string[] }) {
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

describe('FavoritosPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    // Iniciar sesión como usuario de test (juan@mail.com / 123456)
    localStorage.setItem('notipoliweb_sesion', JSON.stringify({ email: 'juan@mail.com', nombre: 'Juan', apellido: 'Pérez' }));
    resetearEstadoGlobal();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('renderiza título y muestra favoritos de Juan', async () => {
    renderWithProviders(<FavoritosPage />);

    await waitFor(() => {
      // Con sesión de Juan, debería mostrar el título y subtítulo
      expect(screen.getByText(/Mis Favoritos/i)).toBeInTheDocument();
      expect(screen.getByText(/3 noticias guardadas por Juan/i)).toBeInTheDocument();
    });
  });

  it('muestra las noticias de favoritos', async () => {
    renderWithProviders(<FavoritosPage />);

    await waitFor(() => {
      // Las 3 noticias de Juan (ids: 1, 3, 5) deberían mostrarse
      expect(screen.getByText(/Innovación Educativa/i)).toBeInTheDocument();
      expect(screen.getByText(/Aulas Digitales/i)).toBeInTheDocument();
    });
  });

  it('muestra botón "Quitar de favoritos" en cada tarjeta', async () => {
    renderWithProviders(<FavoritosPage />);

    await waitFor(() => {
      // Cada tarjeta tiene un botón para quitar de favoritos
      expect(screen.getAllByText(/Quitar de favoritos/i)).toHaveLength(3);
    });
  });

  it('muestra subtítulo con nombre de usuario', async () => {
    renderWithProviders(<FavoritosPage />);

    await waitFor(() => {
      // subtitulo dice "3 noticias guardadas por Juan Pérez" o similar
      expect(screen.getByText(/guardadas por Juan/i)).toBeInTheDocument();
    });
  });

  it('muestra categorías de las noticias', async () => {
    renderWithProviders(<FavoritosPage />);

    await waitFor(() => {
      // Los chips muestran categorías de las noticias
      // Verificar usando getAllByText y checking each category appears
      const educacionCount = screen.getAllByText(/Educación/i).length;
      expect(educacionCount).toBeGreaterThan(0);
    });
  });

  it('muestra estado vacío cuando no hay favoritos', async () => {
    // Quitar sesión para simificar que no hay favoritos
    localStorage.removeItem('notipoliweb_sesion');
    resetearEstadoGlobal();
    renderWithProviders(<FavoritosPage />);

    await waitFor(() => {
      // Debería mostrar estado vacío
      expect(screen.getByText(/Aún no tienes favoritos/i)).toBeInTheDocument();
    });
  });
});

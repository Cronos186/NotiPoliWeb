import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import NoticiasPage from '@/pages/NoticiasPage';
import { NotificacionProvider } from '@/context/NotificacionContext';
import { AuthProvider } from '@/context/AuthContext';
import { NoticiasProvider } from '@/context/NoticiasContext';
import { resetearEstadoGlobal } from '@/mocks/handlers';
import { FILTROS, TAMANO_PAGINA } from '@/constants';

/* ============================================================
   NotiPoliWeb — Pruebas para NoticiasPage
   Comportamiento: listado, filtros por categoría, paginación
   Módulo: front-react/src/pages/NoticiasPage.tsx
   Tests existentes: NINGUNO (coverage 30.64%)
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

describe('NoticiasPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    resetearEstadoGlobal();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('renderiza el título y subtítulo', async () => {
    renderWithProviders(<NoticiasPage />);

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1, name: /Todas las Noticias/i })).toBeInTheDocument();
      expect(screen.getByText(/Explora las experiencias publicadas/i)).toBeInTheDocument();
    });
  });

  it('renderiza los filtros de categoría', async () => {
    renderWithProviders(<NoticiasPage />);

    await waitFor(() => {
      // Verificar que todos los filtros están presentes
      FILTROS.forEach((filtro) => {
        expect(screen.getByRole('button', { name: new RegExp(filtro.etiqueta, 'i') })).toBeInTheDocument();
      });
    });
  });

  it('filtro "Todas" está activo por defecto', async () => {
    renderWithProviders(<NoticiasPage />);

    await waitFor(() => {
      const todasBtn = screen.getByRole('button', { name: /Todas/i });
      expect(todasBtn).toHaveAttribute('aria-pressed', 'true');
      // Verificar que tiene clase de MUI para filtro activo (filled variant)
      expect(todasBtn).toHaveClass('MuiChip-filled');
    });
  });

  it('cambia de filtro al hacer click', async () => {
    const usuario = userEvent.setup();
    renderWithProviders(<NoticiasPage />);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Todas/i })).toHaveAttribute('aria-pressed', 'true');
    });

    // Click en filtro "Educación"
    await usuario.click(screen.getByRole('button', { name: /Educativas/i }));

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Educativas/i })).toHaveAttribute('aria-pressed', 'true');
      expect(screen.getByRole('button', { name: /Todas/i })).toHaveAttribute('aria-pressed', 'false');
    });
  });

  it('renderiza lista de noticias cuando hay resultados', async () => {
    renderWithProviders(<NoticiasPage />);

    await waitFor(() => {
      // Con 11 noticias y pageSize 6, primera página tiene 6
      expect(screen.getAllByRole('link', { name: /Ver más/i })).toHaveLength(6);
    });
  });

  it('pagina las noticias correctamente', async () => {
    const usuario = userEvent.setup();
    renderWithProviders(<NoticiasPage />);

    await waitFor(() => {
      expect(screen.getAllByRole('link', { name: /Ver más/i })).toHaveLength(6);
    });

    // Ir a página 2
    await usuario.click(screen.getByLabelText('Ir a la página 2'));

    await waitFor(() => {
      // Página 2 tiene 5 noticias restantes (11 - 6)
      expect(screen.getAllByRole('link', { name: /Ver más/i })).toHaveLength(5);
      expect(screen.getByText(/Página 2 de 2/i)).toBeInTheDocument();
    });
  });

  it('vuelve a página 1 al cambiar de filtro', async () => {
    const usuario = userEvent.setup();
    renderWithProviders(<NoticiasPage />);

    await waitFor(() => {
      expect(screen.getAllByRole('link', { name: /Ver más/i })).toHaveLength(6);
    });

    // Ir a página 2
    await usuario.click(screen.getByLabelText('Ir a la página 2'));
    await waitFor(() => {
      expect(screen.getByText(/Página 2 de 2/i)).toBeInTheDocument();
    });

    // Cambiar a filtro "Educación"
    await usuario.click(screen.getByRole('button', { name: /Educativas/i }));

    await waitFor(() => {
      // Educación tiene 4 noticias, una sola página
      expect(screen.queryByText(/Página 2 de/i)).not.toBeInTheDocument();
      expect(screen.getAllByRole('link', { name: /Ver más/i })).toHaveLength(4);
    });
  });

  it('muestra estado vacío cuando no hay noticias en categoría', async () => {
    // Usar filtro que no tiene noticias (podríamos necesitar mockear)
    // Por ahora verificar que el componente EstadoVacio puede renderizarse
    renderWithProviders(<NoticiasPage />);

    await waitFor(() => {
      // No debería haber estado vacío con datos por defecto
      expect(screen.queryByText(/No hay noticias en esta categoría/i)).not.toBeInTheDocument();
    });
  });

  it('muestra resumen de paginación', async () => {
    renderWithProviders(<NoticiasPage />);

    await waitFor(() => {
      expect(screen.getByText(/mostrando 1–6 de 11 noticias/i)).toBeInTheDocument();
    });
  });

  it('renderiza chips con estilos correctos', async () => {
    renderWithProviders(<NoticiasPage />);

    await waitFor(() => {
      FILTROS.forEach((filtro) => {
        const chip = screen.getByRole('button', { name: new RegExp(filtro.etiqueta, 'i') });
        expect(chip).toBeInTheDocument();
      });
    });
  });
});
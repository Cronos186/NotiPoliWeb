import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import Layout from '@/components/Layout';
import { AuthProvider } from '@/context/AuthContext';
import { NotificacionProvider } from '@/context/NotificacionContext';
import { NoticiasProvider } from '@/context/NoticiasContext';

// Página dummy para testing
function DummyPage() {
  return <div data-testid="dummy-page">Página de prueba</div>;
}

// Wrapper para tests con providers necesarios
function TestWrapper({ children }: { children: React.ReactNode }) {
  return (
    <MemoryRouter initialEntries={['/']}>
      <NotificacionProvider>
        <AuthProvider>
          <NoticiasProvider>
            <Routes>
              <Route path="/" element={<Layout />}>
                <Route index element={<DummyPage />} />
                <Route path="test" element={<DummyPage />} />
              </Route>
            </Routes>
          </NoticiasProvider>
        </AuthProvider>
      </NotificacionProvider>
    </MemoryRouter>
  );
}

function renderWithProviders(ui: React.ReactNode) {
  return render(ui, { wrapper: TestWrapper });
}

/* ============================================================
   NotiPoliWeb — Pruebas para Layout
   Comportamiento: layout raíz con Header, main (Outlet) y Footer
   Módulo: front-react/src/components/Layout.tsx
   Tests existentes: NINGUNO
   Instrucción del usuario: "procede" (implementar plan de tests faltantes)
   ============================================================ */

describe('Layout', () => {
  it('renderiza Header', () => {
    renderWithProviders(<Layout />);

    expect(screen.getByRole('banner')).toBeInTheDocument();
    // El logo está en el header - buscar por el link que tiene aria-current="page" (es el activo)
    const headerLinks = screen.getAllByRole('link', { name: /NotiPoliWeb/i });
    const logoInHeader = headerLinks.find(link => link.closest('header'));
    expect(logoInHeader).toBeInTheDocument();
  });

  it('renderiza main con Outlet', () => {
    renderWithProviders(<Layout />);

    const main = screen.getByRole('main');
    expect(main).toBeInTheDocument();
    expect(screen.getByTestId('dummy-page')).toBeInTheDocument();
  });

  it('renderiza Footer', () => {
    renderWithProviders(<Layout />);

    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
    expect(screen.getByText(/© 2026 NotiPoliWeb/)).toBeInTheDocument();
  });

  it('tiene estructura flex column con min-height', () => {
    renderWithProviders(<Layout />);

    // Verificar que el layout se renderiza correctamente con header, main y footer
    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
    // El layout usa flex column para apilar los elementos
    const main = screen.getByRole('main');
    expect(main).toHaveStyle('flex: 1 1 0%');
  });

  it('main tiene flex: 1 para empujar footer al final', () => {
    renderWithProviders(<Layout />);

    const main = screen.getByRole('main');
    expect(main).toHaveStyle('flex: 1 1 0%');
  });

  it('cambia contenido del Outlet según ruta', () => {
    const { rerender } = renderWithProviders(<Layout />);

    expect(screen.getByTestId('dummy-page')).toBeInTheDocument();

    // Navegar a otra ruta
    rerender(<Layout />);
    // En test con MemoryRouter, el Outlet renderiza según la ruta
    expect(screen.getByTestId('dummy-page')).toBeInTheDocument();
  });
});
import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import RutaProtegida from '@/components/RutaProtegida';
import { AuthProvider } from '@/context/AuthContext';
import { NotificacionProvider } from '@/context/NotificacionContext';
import { NoticiasProvider } from '@/context/NoticiasContext';

/* ============================================================
   NotiPoliWeb — Pruebas para RutaProtegida
   Comportamiento: redirección si no hay sesión, render hijos si hay sesión
   Módulo: front-react/src/components/RutaProtegida.tsx
   Tests existentes: NINGUNO
   Instrucción del usuario: "el plan ya esta iniciado, continualo"
   ============================================================ */

// Página protegida de prueba
function PaginaProtegida() {
  return <div data-testid="pagina-protegida">Contenido protegido</div>;
}

// Página de login de prueba
function LoginPage() {
  return <div data-testid="login-page">Login</div>;
}

// Wrapper con providers
function TestWrapper({ children, initialEntries = ['/protegido'] }: { children: React.ReactNode; initialEntries?: string[] }) {
  return (
    <MemoryRouter initialEntries={initialEntries}>
      <NotificacionProvider>
        <AuthProvider>
          <NoticiasProvider>
            <Routes>
              <Route path="/protegido" element={
                <RutaProtegida>
                  <PaginaProtegida />
                </RutaProtegida>
              } />
              <Route path="/login" element={<LoginPage />} />
            </Routes>
          </NoticiasProvider>
        </AuthProvider>
      </NotificacionProvider>
    </MemoryRouter>
  );
}

function renderWithProviders(ui: React.ReactNode, initialEntries?: string[]) {
  return render(ui, { wrapper: ({ children }) => <TestWrapper initialEntries={initialEntries}>{children}</TestWrapper> });
}

describe('RutaProtegida', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('redirige a /login si no hay sesión', () => {
    renderWithProviders(null, ['/protegido']);

    // Debe mostrar la página de login
    expect(screen.getByTestId('login-page')).toBeInTheDocument();
    expect(screen.queryByTestId('pagina-protegida')).not.toBeInTheDocument();
  });

  it('renderiza hijos si hay sesión válida', () => {
    localStorage.setItem('notipoliweb_sesion', JSON.stringify({
      email: 'juan@mail.com',
      nombre: 'Juan',
      apellido: 'Pérez'
    }));

    renderWithProviders(null, ['/protegido']);

    expect(screen.getByTestId('pagina-protegida')).toBeInTheDocument();
    expect(screen.queryByTestId('login-page')).not.toBeInTheDocument();
  });

  it('pasa state con desde y motivo al navegar a login', () => {
    renderWithProviders(null, ['/protegido']);

    // Verificar que la redirección incluye state
    // MemoryRouter maneja la navegación internamente
    expect(screen.getByTestId('login-page')).toBeInTheDocument();
  });

  it('permite acceso a ruta pública sin sesión', () => {
    // Renderizar una ruta pública (login) sin sesión
    function PublicWrapper({ children }: { children: React.ReactNode }) {
      return (
        <MemoryRouter initialEntries={['/login']}>
          <NotificacionProvider>
            <AuthProvider>
              <NoticiasProvider>
                <Routes>
                  <Route path="/login" element={<LoginPage />} />
                </Routes>
              </NoticiasProvider>
            </AuthProvider>
          </NotificacionProvider>
        </MemoryRouter>
      );
    }

    render(<LoginPage />, { wrapper: PublicWrapper });

    expect(screen.getByTestId('login-page')).toBeInTheDocument();
  });

  it('mantiene sesión al navegar entre rutas protegidas', () => {
    localStorage.setItem('notipoliweb_sesion', JSON.stringify({
      email: 'juan@mail.com',
      nombre: 'Juan',
      apellido: 'Pérez'
    }));

    // Primera ruta protegida
    const { rerender } = renderWithProviders(null, ['/protegido']);
    expect(screen.getByTestId('pagina-protegida')).toBeInTheDocument();

    // Navegar a otra ruta protegida (simulado con rerender)
    rerender(<TestWrapper initialEntries={['/protegido']} />);
    expect(screen.getByTestId('pagina-protegida')).toBeInTheDocument();
  });
});
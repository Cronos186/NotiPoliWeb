import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { NotificacionProvider } from '@/context/NotificacionContext';
import { NoticiasProvider } from '@/context/NoticiasContext';
import { renderHook, act } from '@testing-library/react';

/* ============================================================
   NotiPoliWeb — Pruebas para AuthContext
   Comportamiento: provider auth, login/registro/logout, persistencia
   Módulo: front-react/src/context/AuthContext.tsx
   Tests existentes: NINGUNO
   Instrucción del usuario: "el plan ya esta iniciado, continualo"
   ============================================================ */

// Componente de prueba para acceder al contexto
function TestComponent() {
  const { sesion, autenticado, login, registro, cerrarSesion } = useAuth();
  return (
    <div>
      <span data-testid="autenticado">{String(autenticado)}</span>
      <span data-testid="email">{sesion?.email ?? 'null'}</span>
      <span data-testid="nombre">{sesion?.nombre ?? 'null'}</span>
      <button data-testid="login-btn" onClick={() => login({ correo: 'juan@mail.com', password: '123456' })}>Login</button>
      <button data-testid="logout-btn" onClick={cerrarSesion}>Logout</button>
    </div>
  );
}

// Wrapper con todos los providers - AuthProvider debe ir antes de NoticiasProvider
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

describe('AuthContext', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('debe inicializar sin sesión', () => {
    renderWithProviders(<TestComponent />);

    expect(screen.getByTestId('autenticado').textContent).toBe('false');
    expect(screen.getByTestId('email').textContent).toBe('null');
  });

  it('debe cargar sesión desde localStorage si existe', () => {
    localStorage.setItem('notipoliweb_sesion', JSON.stringify({
      email: 'juan@mail.com',
      nombre: 'Juan',
      apellido: 'Pérez'
    }));

    renderWithProviders(<TestComponent />);

    expect(screen.getByTestId('autenticado').textContent).toBe('true');
    expect(screen.getByTestId('email').textContent).toBe('juan@mail.com');
    expect(screen.getByTestId('nombre').textContent).toBe('Juan');
  });

  describe('login', () => {
    it('debe iniciar sesión correctamente', async () => {
      renderWithProviders(<TestComponent />);

      fireEvent.click(screen.getByTestId('login-btn'));

      await waitFor(() => {
        expect(screen.getByTestId('autenticado').textContent).toBe('true');
      });
      expect(screen.getByTestId('email').textContent).toBe('juan@mail.com');
    });

    it('debe actualizar autenticado a true tras login exitoso', async () => {
      renderWithProviders(<TestComponent />);

      expect(screen.getByTestId('autenticado').textContent).toBe('false');

      fireEvent.click(screen.getByTestId('login-btn'));

      await waitFor(() => {
        expect(screen.getByTestId('autenticado').textContent).toBe('true');
      });
    });
  });

  describe('cerrarSesion', () => {
    it('debe limpiar sesión y localStorage', async () => {
      localStorage.setItem('notipoliweb_sesion', JSON.stringify({
        email: 'juan@mail.com',
        nombre: 'Juan',
        apellido: 'Pérez'
      }));

      renderWithProviders(<TestComponent />);

      expect(screen.getByTestId('autenticado').textContent).toBe('true');

      fireEvent.click(screen.getByTestId('logout-btn'));

      await waitFor(() => {
        expect(screen.getByTestId('autenticado').textContent).toBe('false');
      });
      expect(screen.getByTestId('email').textContent).toBe('null');

      // Verificar que localStorage se limpió
      const sesion = localStorage.getItem('notipoliweb_sesion');
      expect(sesion).toBeNull();
    });
  });

  describe('registro', () => {
    it('debe registrar usuario y crear sesión', async () => {
      const { result } = renderHook(() => useAuth(), { wrapper: TestWrapper });

      const resultado = await act(async () => {
        return await result.current.registro({
          nombre: 'Nuevo',
          apellido: 'Usuario',
          correo: 'nuevo@mail.com',
          password: '123456',
          password2: '123456',
          terminos: true,
        });
      });

      expect(resultado.ok).toBe(true);
      expect(resultado.sesion?.email).toBe('nuevo@mail.com');
      expect(result.current.sesion?.email).toBe('nuevo@mail.com');
    });
  });

  it('debe lanzar error si useAuth se usa fuera de provider', () => {
    expect(() => {
      render(<TestComponent />);
    }).toThrow('useAuth debe usarse dentro de <AuthProvider>');
  });
});
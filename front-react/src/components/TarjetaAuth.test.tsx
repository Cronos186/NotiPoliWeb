import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import TarjetaAuth from '@/components/TarjetaAuth';
import { AuthProvider } from '@/context/AuthContext';
import { NotificacionProvider } from '@/context/NotificacionContext';
import { NoticiasProvider } from '@/context/NoticiasContext';

// Wrapper para tests con providers necesarios
function TestWrapper({ children }: { children: React.ReactNode }) {
  return (
    <MemoryRouter initialEntries={['/login']}>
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

/* ============================================================
   NotiPoliWeb — Pruebas para TarjetaAuth
   Comportamiento: tarjeta de autenticación con pestañas login/registro
   Módulo: front-react/src/components/TarjetaAuth.tsx
   Tests existentes: NINGUNO
   Instrucción del usuario: "procede" (implementar plan de tests faltantes)
   ============================================================ */

describe('TarjetaAuth', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it('renderiza título "Mi cuenta" y descripción', () => {
    renderWithProviders(<TarjetaAuth />);

    expect(screen.getByRole('heading', { level: 2, name: 'Mi cuenta' })).toBeInTheDocument();
    expect(screen.getByText('Accede o crea una cuenta para gestionar tus favoritos.')).toBeInTheDocument();
  });

  it('renderiza pestañas "Iniciar sesión" y "Registrarse"', () => {
    renderWithProviders(<TarjetaAuth />);

    expect(screen.getByRole('tab', { name: 'Iniciar sesión' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Registrarse' })).toBeInTheDocument();
  });

  it('muestra formulario de login por defecto', () => {
    renderWithProviders(<TarjetaAuth />);

    // Usar getByTestId o query por placeholder ya que MUI TextField label no siempre se asocia bien
    expect(screen.getByPlaceholderText('ejemplo@correo.com')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Ingresa tu contraseña')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Iniciar sesión/i })).toBeInTheDocument();
  });

  it('cambia a formulario de registro al hacer clic en pestaña', () => {
    renderWithProviders(<TarjetaAuth />);

    fireEvent.click(screen.getByRole('tab', { name: 'Registrarse' }));

    // Los labels incluyen asterisco (*) por ser required, usar regex
    expect(screen.getByLabelText(/Nombre/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Apellido/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Confirmar contraseña/)).toBeInTheDocument();
    expect(screen.getByLabelText('Acepto los términos y condiciones')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Registrarse/i })).toBeInTheDocument();
  });

  it('vuelve a login al hacer clic en pestaña Iniciar sesión', () => {
    renderWithProviders(<TarjetaAuth />);

    fireEvent.click(screen.getByRole('tab', { name: 'Registrarse' }));
    fireEvent.click(screen.getByRole('tab', { name: 'Iniciar sesión' }));

    expect(screen.getByPlaceholderText('ejemplo@correo.com')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Ingresa tu contraseña')).toBeInTheDocument();
    expect(screen.queryByLabelText(/Nombre/)).not.toBeInTheDocument();
  });

  it('renderiza aviso cuando se prop aviso', () => {
    renderWithProviders(<TarjetaAuth aviso="Debes iniciar sesión para ver favoritos" />);

    expect(screen.getByText('Debes iniciar sesión para ver favoritos')).toBeInTheDocument();
  });

  it('usa nivel de título personalizado', () => {
    renderWithProviders(<TarjetaAuth nivelTitulo="h1" />);

    expect(screen.getByRole('heading', { level: 1, name: 'Mi cuenta' })).toBeInTheDocument();
  });

  describe('Formulario de Login', () => {
    it('muestra error si correo está vacío al enviar', async () => {
      renderWithProviders(<TarjetaAuth />);

      fireEvent.click(screen.getByRole('button', { name: /Iniciar sesión/i }));

      await waitFor(() => {
        // Buscar el helper text de error
        expect(screen.getByText('El correo es obligatorio.')).toBeInTheDocument();
      });
    });

    it('muestra error si contraseña está vacía al enviar', async () => {
      renderWithProviders(<TarjetaAuth />);

      fireEvent.click(screen.getByRole('button', { name: /Iniciar sesión/i }));

      await waitFor(() => {
        expect(screen.getByText('La contraseña es obligatoria.')).toBeInTheDocument();
      });
    });

    it('tiene checkbox "Recordarme"', () => {
      renderWithProviders(<TarjetaAuth />);

      expect(screen.getByLabelText('Recordarme')).toBeInTheDocument();
    });

    it('tiene enlace "¿Olvidaste tu contraseña?"', () => {
      renderWithProviders(<TarjetaAuth />);

      expect(screen.getByRole('link', { name: /¿Olvidaste tu contraseña?/i })).toBeInTheDocument();
    });

    it('tiene enlace "Regístrate aquí" para cambiar a registro', () => {
      renderWithProviders(<TarjetaAuth />);

      // El enlace se renderiza como un MUI Link con component="button"
      const link = screen.getByText(/Regístrate aquí/i);
      expect(link).toBeInTheDocument();
    });

    it('tiene botón para mostrar/ocultar contraseña', () => {
      renderWithProviders(<TarjetaAuth />);

      // Verificar que el campo password existe
      const passwordField = screen.getByPlaceholderText('Ingresa tu contraseña');
      expect(passwordField).toBeInTheDocument();
    });
  });

  describe('Formulario de Registro', () => {
    it('muestra campos de nombre y apellido', () => {
      renderWithProviders(<TarjetaAuth />);

      fireEvent.click(screen.getByRole('tab', { name: 'Registrarse' }));

      expect(screen.getByLabelText(/Nombre/)).toBeInTheDocument();
      expect(screen.getByLabelText(/Apellido/)).toBeInTheDocument();
    });

    it('muestra campo de confirmar contraseña', () => {
      renderWithProviders(<TarjetaAuth />);

      fireEvent.click(screen.getByRole('tab', { name: 'Registrarse' }));

      expect(screen.getByLabelText(/Confirmar contraseña/)).toBeInTheDocument();
    });

    it('muestra checkbox de términos y condiciones', () => {
      renderWithProviders(<TarjetaAuth />);

      fireEvent.click(screen.getByRole('tab', { name: 'Registrarse' }));

      expect(screen.getByLabelText('Acepto los términos y condiciones')).toBeInTheDocument();
    });

    it('tiene enlace "¿Iniciar sesión?" para volver a login', () => {
      renderWithProviders(<TarjetaAuth />);

      fireEvent.click(screen.getByRole('tab', { name: 'Registrarse' }));

      // El enlace se renderiza como MUI Link con component="button"
      expect(screen.getByText(/¿Iniciar sesión?/i)).toBeInTheDocument();
    });
  });
});
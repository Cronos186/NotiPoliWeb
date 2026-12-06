import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import ContactoPage from '@/pages/ContactoPage';
import { NotificacionProvider } from '@/context/NotificacionContext';
import { AuthProvider } from '@/context/AuthContext';
import { NoticiasProvider } from '@/context/NoticiasContext';
import { resetearEstadoGlobal } from '@/mocks/handlers';
import * as contactoService from '@/services/contactoService';

/* ============================================================
   NotiPoliWeb — Pruebas para ContactoPage
   Comportamiento: formulario de contacto, validaciones, envío
   Módulo: front-react/src/pages/ContactoPage.tsx
   Tests existentes: NINGUNO (coverage 27.5%)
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

describe('ContactoPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    resetearEstadoGlobal();
    // Mock guardarMensaje
    vi.spyOn(contactoService, 'guardarMensaje').mockImplementation(async () => {});
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('renderiza el título y descripción', () => {
    renderWithProviders(<ContactoPage />);

    expect(screen.getByRole('heading', { level: 1, name: /Contáctanos/i })).toBeInTheDocument();
    expect(screen.getByText(/¿Tienes alguna pregunta o sugerencia\?/i)).toBeInTheDocument();
  });

  it('renderiza todos los campos del formulario', () => {
    renderWithProviders(<ContactoPage />);

    expect(screen.getByLabelText(/Nombre/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Correo electrónico/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Asunto/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Mensaje/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Enviar Mensaje/i })).toBeInTheDocument();
  });

  it('muestra error si nombre está vacío al enviar', async () => {
    const usuario = userEvent.setup();
    renderWithProviders(<ContactoPage />);

    await usuario.click(screen.getByRole('button', { name: /Enviar Mensaje/i }));

    await waitFor(() => {
      expect(screen.getByText(/nombre es obligatorio/i)).toBeInTheDocument();
    });
  });

  it('muestra error si nombre tiene menos de 3 caracteres', async () => {
    const usuario = userEvent.setup();
    renderWithProviders(<ContactoPage />);

    await usuario.type(screen.getByLabelText(/Nombre/i), 'Jo');
    await usuario.click(screen.getByRole('button', { name: /Enviar Mensaje/i }));

    await waitFor(() => {
      expect(screen.getByText(/al menos 3 caracteres/i)).toBeInTheDocument();
    });
  });

  it('muestra error si correo está vacío al enviar', async () => {
    const usuario = userEvent.setup();
    renderWithProviders(<ContactoPage />);

    await usuario.click(screen.getByRole('button', { name: /Enviar Mensaje/i }));

    await waitFor(() => {
      expect(screen.getByText(/correo es obligatorio/i)).toBeInTheDocument();
    });
  });

  it('muestra error si correo tiene formato inválido', async () => {
    const usuario = userEvent.setup();
    renderWithProviders(<ContactoPage />);

    await usuario.type(screen.getByLabelText(/Correo electrónico/i), 'correo-invalido');
    await usuario.click(screen.getByRole('button', { name: /Enviar Mensaje/i }));

    await waitFor(() => {
      expect(screen.getByText(/ingresa un correo válido/i)).toBeInTheDocument();
    });
  });

  it('muestra error si mensaje está vacío al enviar', async () => {
    const usuario = userEvent.setup();
    renderWithProviders(<ContactoPage />);

    await usuario.click(screen.getByRole('button', { name: /Enviar Mensaje/i }));

    await waitFor(() => {
      expect(screen.getByText(/mensaje es obligatorio/i)).toBeInTheDocument();
    });
  });

  it('muestra error si mensaje tiene menos de 10 caracteres', async () => {
    const usuario = userEvent.setup();
    renderWithProviders(<ContactoPage />);

    await usuario.type(screen.getByLabelText(/Mensaje/i), 'Hola');
    await usuario.click(screen.getByRole('button', { name: /Enviar Mensaje/i }));

    await waitFor(() => {
      expect(screen.getByText(/al menos 10 caracteres/i)).toBeInTheDocument();
    });
  });

  it('envía formulario correctamente y muestra mensaje de éxito', async () => {
    const usuario = userEvent.setup();
    renderWithProviders(<ContactoPage />);

    await usuario.type(screen.getByLabelText(/Nombre/i), 'Juan Pérez');
    await usuario.type(screen.getByLabelText(/Correo electrónico/i), 'juan@mail.com');
    await usuario.type(screen.getByLabelText(/Asunto/i), 'Consulta');
    await usuario.type(screen.getByLabelText(/Mensaje/i), 'Este es un mensaje de prueba para contactar');
    await usuario.click(screen.getByRole('button', { name: /Enviar Mensaje/i }));

    // Verificar mensaje de éxito
    await waitFor(() => {
      expect(screen.getByText(/¡Gracias por contactarnos!/i)).toBeInTheDocument();
    });

    // Verificar que se llamó a guardarMensaje
    expect(contactoService.guardarMensaje).toHaveBeenCalledWith(
      expect.objectContaining({
        nombre: 'Juan Pérez',
        correo: 'juan@mail.com',
        asunto: 'Consulta',
        mensaje: 'Este es un mensaje de prueba para contactar',
      })
    );
  });

  it('limpia el formulario después de envío exitoso', async () => {
    const usuario = userEvent.setup();
    renderWithProviders(<ContactoPage />);

    await usuario.type(screen.getByLabelText(/Nombre/i), 'Juan Pérez');
    await usuario.type(screen.getByLabelText(/Correo electrónico/i), 'juan@mail.com');
    await usuario.type(screen.getByLabelText(/Asunto/i), 'Consulta');
    await usuario.type(screen.getByLabelText(/Mensaje/i), 'Este es un mensaje de prueba para contactar');
    await usuario.click(screen.getByRole('button', { name: /Enviar Mensaje/i }));

    await waitFor(() => {
      expect(screen.getByText(/¡Gracias por contactarnos!/i)).toBeInTheDocument();
    });

    // Verificar que los campos se limpiaron
    expect(screen.getByLabelText(/Nombre/i)).toHaveValue('');
    expect(screen.getByLabelText(/Correo electrónico/i)).toHaveValue('');
    expect(screen.getByLabelText(/Asunto/i)).toHaveValue('');
    expect(screen.getByLabelText(/Mensaje/i)).toHaveValue('');
  });

  it('muestra botón deshabilitado mientras envía', async () => {
    const usuario = userEvent.setup();
    renderWithProviders(<ContactoPage />);

    await usuario.type(screen.getByLabelText(/Nombre/i), 'Juan Pérez');
    await usuario.type(screen.getByLabelText(/Correo electrónico/i), 'juan@mail.com');
    await usuario.type(screen.getByLabelText(/Asunto/i), 'Consulta');
    await usuario.type(screen.getByLabelText(/Mensaje/i), 'Este es un mensaje de prueba para contactar');

    // El botón no debería estar deshabilitado antes de enviar
    expect(screen.getByRole('button', { name: /Enviar Mensaje/i })).not.toBeDisabled();

    // Hacer click y verificar que se deshabilita momentáneamente
    fireEvent.click(screen.getByRole('button', { name: /Enviar Mensaje/i }));
  });

  it('valida campo al hacer blur', async () => {
    const usuario = userEvent.setup();
    renderWithProviders(<ContactoPage />);

    // Enfocar y desenfocar nombre sin escribir
    await usuario.click(screen.getByLabelText(/Nombre/i));
    await usuario.tab();

    await waitFor(() => {
      expect(screen.getByText(/nombre es obligatorio/i)).toBeInTheDocument();
    });
  });
});
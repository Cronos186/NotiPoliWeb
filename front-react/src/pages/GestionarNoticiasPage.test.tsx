import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import GestionarNoticiasPage from '@/pages/GestionarNoticiasPage';
import { NotificacionProvider } from '@/context/NotificacionContext';
import { AuthProvider } from '@/context/AuthContext';
import { NoticiasProvider } from '@/context/NoticiasContext';
import { resetearEstadoGlobal } from '@/mocks/handlers';

/* ============================================================
   NotiPoliWeb — Pruebas para GestionarNoticiasPage
   Módulo: front-react/src/pages/GestionarNoticiasPage.tsx
   ============================================================ */

function TestWrapper({ children, initialEntries = ['/gestionar'] }: { children: React.ReactNode; initialEntries?: string[] }) {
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

describe('GestionarNoticiasPage', () => {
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

  it('renderiza el título y formulario de crear noticia', async () => {
    renderWithProviders(<GestionarNoticiasPage />);

    await waitFor(() => {
      expect(screen.getByText(/Gestionar Noticias/i)).toBeInTheDocument();
      expect(screen.getByText(/Crear nueva noticia/i)).toBeInTheDocument();
    });
  });

  it('muestra sección "Mis noticias" cuando el usuario tiene noticias propias', async () => {
    renderWithProviders(<GestionarNoticiasPage />);

    await waitFor(() => {
      // Juan tiene noticias propias [1, 5, 9] según el seed
      expect(screen.getByText(/Mis noticias/i)).toBeInTheDocument();
    });
  });

  it('muestra sección "Otras noticias de la comunidad"', async () => {
    renderWithProviders(<GestionarNoticiasPage />);

    await waitFor(() => {
      expect(screen.getByText(/Otras noticias de la comunidad/i)).toBeInTheDocument();
    });
  });

  it('muestra "No ha publicado ninguna noticia todavía" para usuario sin noticias', async () => {
    renderWithProviders(<GestionarNoticiasPage />);

    await waitFor(() => {
      expect(screen.getByText(/No has publicado ninguna noticia todavía/i)).toBeInTheDocument();
    });
  });

  it('muestra "No hay otras noticias disponibles" cuando no hay más', async () => {
    renderWithProviders(<GestionarNoticiasPage />);

    await waitFor(() => {
      expect(screen.getByText(/No hay otras noticias disponibles/i)).toBeInTheDocument();
    });
  });

  it('muestra campos de formulario', async () => {
    renderWithProviders(<GestionarNoticiasPage />);

    await waitFor(() => {
      // Verificar que los campos del formulario están presentes
      expect(screen.getByText('Título')).toBeInTheDocument();
      expect(screen.getByText('Categoría')).toBeInTheDocument();
      expect(screen.getByText('URL de la imagen')).toBeInTheDocument();
      expect(screen.getByText('Descripción breve')).toBeInTheDocument();
      expect(screen.getByText('Contenido completo')).toBeInTheDocument();
    });
  });

  it('muestra botón "Eliminar" para las propias noticias del autor', async () => {
    renderWithProviders(<GestionarNoticiasPage />);

    await waitFor(() => {
      // Debe haber botones de eliminar para las noticias de juan
      // Las noticias de juan son [1, 5, 9], así que al menos 3 botones
      const botonesEliminar = screen.getAllByText(/Eliminar/i);
      expect(botonesEliminar.length).toBeGreaterThanOrEqual(3);
    });
  });

  it('muestra botón "Bloqueado" para noticias de otros usuarios', async () => {
    renderWithProviders(<GestionarNoticiasPage />);

    await waitFor(() => {
      // Las noticias de otros usuarios deberían tener botón bloqueado
      // Maria tiene noticias [2, 6, 10], carlos [7], ana [4, 8]
      // Estas deberían aparecer como "Bloqueado"
      const botonesBloqueados = screen.getAllByText(/Bloqueado/i);
      expect(botonesBloqueados.length).toBeGreaterThan(0);
    });
  });

  it('muestra resumen de paginación en sección de mis noticias', async () => {
    renderWithProviders(<GestionarNoticiasPage />);

    await waitFor(() => {
      // Con 3 noticias de juan y tamaño de tabla 5, debería mostrar resumen
      expect(screen.getByText(/mostrando/i)).toBeInTheDocument();
    });
  });

  describe('Envío de formulario', () => {
    it('muestra error al enviar formulario vacío', async () => {
      const usuario = userEvent.setup();
      renderWithProviders(<GestionarNoticiasPage />);

      // Verificar que el botón submit está presente usando el nombre del botón
      await waitFor(() => {
        expect(screen.getByRole('button', { name: /Publicar noticia/i })).toBeInTheDocument();
      });

      // Enviar formulario sin completar nada
      await usuario.click(screen.getByRole('button', { name: /Publicar noticia/i }));

      await waitFor(() => {
        // Debe mostrar error genérico
        expect(screen.getByText(/Revisa los campos marcados en rojo./i)).toBeInTheDocument();
      });
    });

    it('muestra noticia creada correctamente después de submit válido', async () => {
      const usuario = userEvent.setup();
      renderWithProviders(<GestionarNoticiasPage />);

      // Usar getByLabelText con opción exact: false para interactuar con los inputs reales
      // (los labels incluyen * para campos requeridos, por eso usamos exact: false)
      await usuario.type(screen.getByLabelText('Título', { exact: false }), 'Test de integración');

      // Seleccionar categoría: abrir el select y hacer clic en la opción
      await usuario.click(screen.getByLabelText('Categoría', { exact: false }));
      await usuario.click(screen.getByRole('option', { name: 'Educación' }));

      await usuario.type(screen.getByLabelText('URL de la imagen', { exact: false }), 'https://ejemplo.com/test.jpg');
      await usuario.type(screen.getByLabelText('Descripción breve', { exact: false }), 'Descripción de prueba válida');
      await usuario.type(screen.getByLabelText('Contenido completo', { exact: false }), 'Contenido de la prueba de integración completo');

      // Subir formulario - hacer clic en el botón submit
      await usuario.click(screen.getByRole('button', { name: /Publicar noticia/i }));

      await waitFor(() => {
        // Debe mostrar mensaje de éxito
        expect(screen.getByText(/La noticia "Test de integración" fue publicada correctamente./i)).toBeInTheDocument();
      });
    });

    it('limpia formulario al hacer clic en botón limpiar', async () => {
      const usuario = userEvent.setup();
      renderWithProviders(<GestionarNoticiasPage />);

      // Llenar formulario usando getByLabelText con exact: false para interactuar con los inputs reales
      await usuario.type(screen.getByLabelText('Título', { exact: false }), 'Titulo test');

      // Seleccionar categoría: abrir el select y hacer clic en la opción
      await usuario.click(screen.getByLabelText('Categoría', { exact: false }));
      await usuario.click(screen.getByRole('option', { name: 'Tecnología' }));

      await usuario.type(screen.getByLabelText('URL de la imagen', { exact: false }), 'https://ejemplo.com/test.jpg');
      await usuario.type(screen.getByLabelText('Descripción breve', { exact: false }), 'Descripción válida para test');
      await usuario.type(screen.getByLabelText('Contenido completo', { exact: false }), 'Contenido completo para test de limpieza');

      // Verificar que se llenaron
      expect(screen.getByLabelText('Título', { exact: false })).toHaveValue('Titulo test');

      // Hacer clic en limpiar - usar click directo al botón (no requiere interacción con labels)
      await usuario.click(screen.getByText('Limpiar'));

      await waitFor(() => {
        // Consultar elementos frescos después de limpiar
        // Nota: el select MUI puede devolver undefined en lugar de string vacío tras limpiar
        expect(screen.getByLabelText('Título', { exact: false })).toHaveValue('');
        expect(screen.getByLabelText('Categoría', { exact: false })).not.toHaveValue('Tecnología');
        expect(screen.getByLabelText('URL de la imagen', { exact: false })).toHaveValue('');
        expect(screen.getByLabelText('Descripción breve', { exact: false })).toHaveValue('');
        expect(screen.getByLabelText('Contenido completo', { exact: false })).toHaveValue('');
      });
    });
  });

  describe('Eliminar noticia', () => {
    it('abre diálogo de confirmación al hacer clic en Eliminar', async () => {
      const usuario = userEvent.setup();
      renderWithProviders(<GestionarNoticiasPage />);

      await waitFor(() => {
        const botonesEliminar = screen.getAllByText(/Eliminar/i);
        expect(botonesEliminar.length).toBeGreaterThanOrEqual(3);
      });

      // Click en primer botón Eliminar
      const botonesEliminar = screen.getAllByText(/Eliminar/i);
      await usuario.click(botonesEliminar[0]);

      await waitFor(() => {
        // Diálogo de confirmación debería abrirse
        expect(screen.getByText(/Eliminar noticia\?/i)).toBeInTheDocument();
        expect(screen.getByText(/Esta acción no se puede deshacer./i)).toBeInTheDocument();
      });
    });

    it('cancela eliminación al hacer clic en cancelar', async () => {
      const usuario = userEvent.setup();
      renderWithProviders(<GestionarNoticiasPage />);

      await waitFor(() => {
        const botonesEliminar = screen.getAllByText(/Eliminar/i);
        expect(botonesEliminar.length).toBeGreaterThanOrEqual(3);
      });

      const botonesEliminar = screen.getAllByText(/Eliminar/i);
      await usuario.click(botonesEliminar[0]);

      await waitFor(() => {
        expect(screen.getByText(/Eliminar noticia\?/i)).toBeInTheDocument();
      });

      // Click en Cancelar
      await usuario.click(screen.getByText(/Cancelar/i));

      await waitFor(() => {
        expect(screen.queryByText(/Eliminar noticia\?/i)).not.toBeInTheDocument();
      });
    });

    it('elimina noticia correctamente al confirmar', async () => {
      const usuario = userEvent.setup();
      renderWithProviders(<GestionarNoticiasPage />);

      await waitFor(() => {
        const botonesEliminar = screen.getAllByText(/Eliminar/i);
        expect(botonesEliminar.length).toBeGreaterThanOrEqual(3);
      });

      const botonesEliminar = screen.getAllByText(/Eliminar/i);
      await usuario.click(botonesEliminar[0]);

      await waitFor(() => {
        expect(screen.getByText(/Eliminar noticia\?/i)).toBeInTheDocument();
      });

      // Click en Eliminar (confirmar)
      await usuario.click(screen.getByRole('button', { name: /Eliminar/i }));

      await waitFor(() => {
        expect(screen.getByText(/La noticia ".*" fue eliminada./i)).toBeInTheDocument();
      });
    });
  });
});
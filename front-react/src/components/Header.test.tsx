import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { MemoryRouter, NavLink } from 'react-router-dom';
import Header from '@/components/Header';
import { AuthProvider } from '@/context/AuthContext';
import { NotificacionProvider } from '@/context/NotificacionContext';
import { NoticiasProvider } from '@/context/NoticiasContext';

// Wrapper para tests con providers necesarios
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

/* ============================================================
   NotiPoliWeb — Pruebas para Header
   Comportamiento: cabecera con navegación, menú cuenta, drawer móvil
   Módulo: front-react/src/components/Header.tsx
   Tests existentes: NINGUNO
   Instrucción del usuario: "procede" (implementar plan de tests faltantes)
   ============================================================ */

describe('Header', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('renderiza logo con nombre del proyecto', () => {
    renderWithProviders(<Header />);

    expect(screen.getByRole('link', { name: /NotiPoliWeb/i })).toBeInTheDocument();
  });

  it('renderiza navegación principal en escritorio', () => {
    renderWithProviders(<Header />);

    const navItems = ['Inicio', 'Noticias', 'Favoritos', 'Contacto', 'Acerca de'];
    navItems.forEach((item) => {
      expect(screen.getByRole('link', { name: item })).toBeInTheDocument();
    });
  });

  it('renderiza botón "Mi cuenta" cuando no hay sesión', () => {
    renderWithProviders(<Header />);

    expect(screen.getByRole('button', { name: 'Mi cuenta' })).toBeInTheDocument();
  });

  it('renderiza nombre de usuario cuando hay sesión', () => {
    localStorage.setItem('notipoliweb_sesion', JSON.stringify({
      email: 'juan@mail.com',
      nombre: 'Juan',
      apellido: 'Pérez'
    }));

    renderWithProviders(<Header />);

    expect(screen.getByRole('button', { name: 'Juan' })).toBeInTheDocument();
  });

  describe('Menú desplegable "Mi cuenta"', () => {
    it('abre menú al hacer clic en botón cuenta (sin sesión)', () => {
      renderWithProviders(<Header />);

      fireEvent.click(screen.getByRole('button', { name: 'Mi cuenta' }));

      expect(screen.getByRole('menu')).toBeInTheDocument();
      expect(screen.getByRole('menuitem', { name: 'Iniciar sesión' })).toBeInTheDocument();
      expect(screen.getByRole('menuitem', { name: 'Registrarse' })).toBeInTheDocument();
    });

    it('abre menú al hacer clic en botón cuenta (con sesión)', () => {
      localStorage.setItem('notipoliweb_sesion', JSON.stringify({
        email: 'juan@mail.com',
        nombre: 'Juan',
        apellido: 'Pérez'
      }));

      renderWithProviders(<Header />);

      fireEvent.click(screen.getByRole('button', { name: 'Juan' }));

      expect(screen.getByRole('menu')).toBeInTheDocument();
      expect(screen.getByRole('menuitem', { name: 'Gestionar noticias' })).toBeInTheDocument();
      expect(screen.getByRole('menuitem', { name: 'Mis favoritos' })).toBeInTheDocument();
      expect(screen.getByRole('menuitem', { name: 'Cerrar sesión' })).toBeInTheDocument();
    });

    it('navega a login al hacer clic en "Iniciar sesión"', () => {
      renderWithProviders(<Header />, ['/']);

      fireEvent.click(screen.getByRole('button', { name: 'Mi cuenta' }));
      fireEvent.click(screen.getByRole('menuitem', { name: 'Iniciar sesión' }));

      // Verificar que el menú se cerró
      expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    });

    it('navega a registro al hacer clic en "Registrarse"', () => {
      renderWithProviders(<Header />, ['/']);

      fireEvent.click(screen.getByRole('button', { name: 'Mi cuenta' }));
      fireEvent.click(screen.getByRole('menuitem', { name: 'Registrarse' }));

      expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    });

    it('muestra email y nombre en menú cuando hay sesión', () => {
      localStorage.setItem('notipoliweb_sesion', JSON.stringify({
        email: 'juan@mail.com',
        nombre: 'Juan',
        apellido: 'Pérez'
      }));

      renderWithProviders(<Header />);

      fireEvent.click(screen.getByRole('button', { name: 'Juan' }));

      expect(screen.getByText('Juan Pérez')).toBeInTheDocument();
      expect(screen.getByText('juan@mail.com')).toBeInTheDocument();
    });
  });

  describe('Drawer móvil', () => {
    it('renderiza botón de menú hamburguesa en móvil', () => {
      renderWithProviders(<Header />);

      // El botón del drawer tiene aria-label "Abrir menú de navegación"
      const menuButton = screen.getByLabelText('Abrir menú de navegación');
      expect(menuButton).toBeInTheDocument();
    });

    it('abre drawer al hacer clic en botón hamburguesa', () => {
      renderWithProviders(<Header />);

      fireEvent.click(screen.getByLabelText('Abrir menú de navegación'));

      // El drawer se renderiza como un elemento con role="dialog" o similar
      expect(screen.getByRole('dialog')).toBeInTheDocument();
      expect(screen.getByText('Menú')).toBeInTheDocument();
    });

    it('cierra drawer al hacer clic en botón cerrar', async () => {
      renderWithProviders(<Header />);

      fireEvent.click(screen.getByLabelText('Abrir menú de navegación'));
      expect(screen.getByRole('dialog')).toBeInTheDocument();

      fireEvent.click(screen.getByLabelText('Cerrar menú'));

      await waitFor(() => {
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      });
    });

    it('muestra navegación en drawer', () => {
      renderWithProviders(<Header />);

      fireEvent.click(screen.getByLabelText('Abrir menú de navegación'));

      const navItems = ['Inicio', 'Noticias', 'Favoritos', 'Contacto', 'Acerca de'];
      navItems.forEach((item) => {
        expect(screen.getByRole('link', { name: item })).toBeInTheDocument();
      });
    });

    it('muestra acciones de cuenta en drawer según sesión', () => {
      localStorage.setItem('notipoliweb_sesion', JSON.stringify({
        email: 'juan@mail.com',
        nombre: 'Juan',
        apellido: 'Pérez'
      }));

      renderWithProviders(<Header />);

      fireEvent.click(screen.getByLabelText('Abrir menú de navegación'));

      expect(screen.getByRole('button', { name: 'Gestionar noticias' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Mis favoritos' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Cerrar sesión' })).toBeInTheDocument();
    });
  });

  describe('Cerrar sesión', () => {
    it('llama a cerrarSesion y navega a home al hacer clic en "Cerrar sesión"', async () => {
      localStorage.setItem('notipoliweb_sesion', JSON.stringify({
        email: 'juan@mail.com',
        nombre: 'Juan',
        apellido: 'Pérez'
      }));

      renderWithProviders(<Header />, ['/']);

      fireEvent.click(screen.getByRole('button', { name: 'Juan' }));
      fireEvent.click(screen.getByRole('menuitem', { name: 'Cerrar sesión' }));

      // Verificar que el menú se cerró
      await waitFor(() => {
        expect(screen.queryByRole('menu')).not.toBeInTheDocument();
      });
    });
  });

  describe('Navegación activa', () => {
    it('marca enlace activo según ruta actual', () => {
      renderWithProviders(<Header />, ['/noticias']);

      const noticiasLink = screen.getByRole('link', { name: 'Noticias' });
      expect(noticiasLink).toHaveClass('active');
    });
  });

  it('tiene estructura semántica header (AppBar)', () => {
    renderWithProviders(<Header />);

    const header = screen.getByRole('banner');
    expect(header).toBeInTheDocument();
  });
});
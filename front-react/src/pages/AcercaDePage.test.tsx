import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import AcercaDePage from '@/pages/AcercaDePage';
import { NotificacionProvider } from '@/context/NotificacionContext';
import { AuthProvider } from '@/context/AuthContext';
import { NoticiasProvider } from '@/context/NoticiasContext';
import { resetearEstadoGlobal } from '@/mocks/handlers';
import * as authService from '@/services/authService';

/* ============================================================
   NotiPoliWeb — Pruebas para AcercaDePage
   Comportamiento: renderizado de estadísticas, pilares, historia, CTA
   Módulo: front-react/src/pages/AcercaDePage.tsx
   Tests existentes: NINGUNO (coverage 7.69%)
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

describe('AcercaDePage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    resetearEstadoGlobal();
    // Mock getUsuarios para evitar llamadas a API
    vi.spyOn(authService, 'getUsuarios').mockResolvedValue([
      { email: 'juan@mail.com', nombre: 'Juan', apellido: 'Pérez', password: '123456', fechaRegistro: '2025-01-01T00:00:00.000Z' },
      { email: 'maria@mail.com', nombre: 'María', apellido: 'González', password: '123456', fechaRegistro: '2025-01-02T00:00:00.000Z' },
    ]);
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('renderiza el título principal y eslogan', () => {
    renderWithProviders(<AcercaDePage />);

    expect(screen.getByRole('heading', { level: 1, name: /Acerca de NotiPoliWeb/i })).toBeInTheDocument();
    expect(screen.getByText(/plataforma de referencia regional/i)).toBeInTheDocument();
  });

  it('renderiza las estadísticas con contadores', () => {
    renderWithProviders(<AcercaDePage />);

    // Buscar etiquetas de estadísticas
    expect(screen.getByText(/Noticias publicadas/i)).toBeInTheDocument();
    expect(screen.getByText(/Categorias activas/i)).toBeInTheDocument();
    expect(screen.getByText(/Usuarios registrados/i)).toBeInTheDocument();
    expect(screen.getByText(/Gratuito y abierto/i)).toBeInTheDocument();
  });

  it('renderiza los tres pilares (Misión, Visión, Valores)', () => {
    renderWithProviders(<AcercaDePage />);

    expect(screen.getByRole('heading', { name: /Nuestros pilares/i })).toBeInTheDocument();
    expect(screen.getByText(/Misión/i)).toBeInTheDocument();
    expect(screen.getByText(/Visión/i)).toBeInTheDocument();
    expect(screen.getByText(/Valores/i)).toBeInTheDocument();

    // Verificar textos de cada pilar
    expect(screen.getByText(/espacio digital accesible/i)).toBeInTheDocument();
    expect(screen.getByText(/plataforma de referencia regional/i)).toBeInTheDocument();
    expect(screen.getByText(/Transparencia/i)).toBeInTheDocument();
  });

  it('renderiza la historia con párrafos', () => {
    renderWithProviders(<AcercaDePage />);

    expect(screen.getByRole('heading', { name: /Nuestra historia/i })).toBeInTheDocument();
    expect(screen.getByText(/NotiPoliWeb nació/i)).toBeInTheDocument();
    expect(screen.getByText(/plataforma permite a los usuarios/i)).toBeInTheDocument();
    expect(screen.getByText(/información debe ser accesible/i)).toBeInTheDocument();
  });

  it('renderiza CTA con botón para registrarse', () => {
    renderWithProviders(<AcercaDePage />);

    expect(screen.getByRole('heading', { name: /¿Listo para unirte\?/i })).toBeInTheDocument();
    // El botón es un Link component={RouterLink} - buscar como enlace
    expect(screen.getByRole('link', { name: /Crear mi cuenta/i })).toBeInTheDocument();
  });

  it('el botón CTA tiene href correcto', () => {
    renderWithProviders(<AcercaDePage />);

    const link = screen.getByRole('link', { name: /Crear mi cuenta/i });
    expect(link).toHaveAttribute('href', '/registro');
  });

  it('renderiza el footer con copyright', () => {
    renderWithProviders(<AcercaDePage />);

    const year = new Date().getFullYear();
    expect(screen.getByText(/NotiPoliWeb.*©.*\d{4}.*React/i)).toBeInTheDocument();
  });
});
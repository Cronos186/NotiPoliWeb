import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import NoticiaCard, { ListaNoticias, ListaNoticiasCompacta } from '@/components/NoticiaCard';
import { NoticiasProvider } from '@/context/NoticiasContext';
import { NotificacionProvider } from '@/context/NotificacionContext';
import { AuthProvider } from '@/context/AuthContext';
import { useFavorito } from '@/hooks/useFavorito';
import type { Noticia } from '@/types';

/* ============================================================
   NotiPoliWeb — Pruebas para NoticiaCard
   Comportamiento: tarjeta de noticia, lista, lista compacta
   Módulo: front-react/src/components/NoticiaCard.tsx
   Tests existentes: NINGUNO
   Instrucción del usuario: "el plan ya esta iniciado, continualo"
   ============================================================ */

const noticiaMock: Noticia = {
  id: 1,
  titulo: 'Noticia de prueba',
  categoria: 'Educación',
  imagen: 'https://ejemplo.com/imagen.jpg',
  descripcion: 'Descripción de prueba',
  contenido: 'Contenido completo',
  fecha: '2026-08-10',
  autorEmail: 'juan@mail.com',
  autorNombre: 'Juan Pérez',
};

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

// Mock de useFavorito
vi.mock('@/hooks/useFavorito', () => ({
  useFavorito: vi.fn(() => ({
    esFavorito: vi.fn(() => false),
    alternar: vi.fn(),
  })),
}));

describe('NoticiaCard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('renderiza imagen, título, categoría, descripción y botón Ver más', () => {
    renderWithProviders(<NoticiaCard noticia={noticiaMock} />);

    expect(screen.getByAltText('Noticia de prueba')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Noticia de prueba' })).toBeInTheDocument();
    expect(screen.getByText('Educación')).toBeInTheDocument();
    expect(screen.getByText('Descripción de prueba')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Ver más' })).toBeInTheDocument();
  });

  it('botón Ver más navega a detalle de noticia', () => {
    renderWithProviders(<NoticiaCard noticia={noticiaMock} />);

    const link = screen.getByRole('link', { name: 'Ver más' });
    expect(link).toHaveAttribute('href', '/noticias/1');
  });

  it('renderiza botón de favorito', () => {
    renderWithProviders(<NoticiaCard noticia={noticiaMock} />);

    // El botón de favorito tiene aria-label
    const favButton = screen.getByLabelText(/Agregar Noticia de prueba a favoritos/);
    expect(favButton).toBeInTheDocument();
  });

  it('llama a alternar al hacer clic en favorito', () => {
    const mockAlternar = vi.fn();
    vi.mocked(useFavorito).mockReturnValue({
      esFavorito: () => false,
      alternar: mockAlternar,
    });

    renderWithProviders(<NoticiaCard noticia={noticiaMock} />);

    fireEvent.click(screen.getByLabelText(/Agregar Noticia de prueba a favoritos/));
    expect(mockAlternar).toHaveBeenCalledWith(1, '/');
  });

  it('muestra estado favorito si esFavorito retorna true', () => {
    vi.mocked(useFavorito).mockReturnValue({
      esFavorito: () => true,
      alternar: vi.fn(),
    });

    renderWithProviders(<NoticiaCard noticia={noticiaMock} />);

    // Usar getByRole para botones con nombre accesible (Tooltip puede afectar getByLabelText)
    const favButton = screen.getByRole('button', { name: /Quitar Noticia de prueba de favoritos/ });
    expect(favButton).toBeInTheDocument();
  });
});

describe('ListaNoticias', () => {
  const noticias = [noticiaMock, { ...noticiaMock, id: 2, titulo: 'Noticia 2' }];

  it('renderiza grid con tarjetas', () => {
    renderWithProviders(<ListaNoticias noticias={noticias} />);

    expect(screen.getByRole('heading', { name: 'Noticia de prueba' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Noticia 2' })).toBeInTheDocument();
  });

  it('no renderiza nada si array vacío', () => {
    renderWithProviders(<ListaNoticias noticias={[]} />);

    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
  });
});

describe('ListaNoticiasCompacta', () => {
  const noticias = [noticiaMock, { ...noticiaMock, id: 2, titulo: 'Noticia 2' }];

  it('renderiza cards compactas con imagen miniatura y título', () => {
    renderWithProviders(<ListaNoticiasCompacta noticias={noticias} />);

    // El nombre accesible incluye título + categoría
    expect(screen.getByRole('link', { name: 'Noticia de prueba Educación' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Noticia 2 Educación' })).toBeInTheDocument();
  });

  it('cada card navega a detalle de noticia', () => {
    renderWithProviders(<ListaNoticiasCompacta noticias={noticias} />);

    const links = screen.getAllByRole('link');
    expect(links).toHaveLength(2);
    expect(links[0]).toHaveAttribute('href', '/noticias/1');
    expect(links[1]).toHaveAttribute('href', '/noticias/2');
  });

  it('muestra categoría en formato caption', () => {
    renderWithProviders(<ListaNoticiasCompacta noticias={noticias} />);

    // Hay 2 noticias, ambas de Educación
    const categorias = screen.getAllByText('Educación');
    expect(categorias).toHaveLength(2);
  });

  it('no renderiza nada si array vacío', () => {
    renderWithProviders(<ListaNoticiasCompacta noticias={[]} />);

    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });
});
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import TablaNoticias from '@/components/TablaNoticias';
import { NoticiasProvider } from '@/context/NoticiasContext';
import { NotificacionProvider } from '@/context/NotificacionContext';
import { AuthProvider } from '@/context/AuthContext';
import type { Noticia } from '@/types';

/* ============================================================
   NotiPoliWeb — Pruebas para TablaNoticias
   Comportamiento: tabla desktop/móvil, soloLectura, vacío, paginación
   Módulo: front-react/src/components/TablaNoticias.tsx
   Tests existentes: NINGUNO
   Instrucción del usuario: "el plan ya esta iniciado, continualo"
   ============================================================ */

const noticiasMock: Noticia[] = [
  {
    id: 1,
    titulo: 'Noticia 1',
    categoria: 'Educación',
    imagen: 'https://ejemplo.com/1.jpg',
    descripcion: 'Desc 1',
    contenido: 'Contenido 1',
    fecha: '2026-08-10',
    autorEmail: 'juan@mail.com',
    autorNombre: 'Juan Pérez',
  },
  {
    id: 2,
    titulo: 'Noticia 2',
    categoria: 'Tecnología',
    imagen: 'https://ejemplo.com/2.jpg',
    descripcion: 'Desc 2',
    contenido: 'Contenido 2',
    fecha: '2026-08-09',
    autorEmail: 'maria@mail.com',
    autorNombre: 'María González',
  },
  {
    id: 3,
    titulo: 'Noticia 3',
    categoria: 'Turismo',
    imagen: 'https://ejemplo.com/3.jpg',
    descripcion: 'Desc 3',
    contenido: 'Contenido 3',
    fecha: '2026-08-08',
    autorEmail: 'carlos@mail.com',
    autorNombre: 'Carlos Ruiz',
  },
  {
    id: 4,
    titulo: 'Noticia 4',
    categoria: 'Comercial',
    imagen: 'https://ejemplo.com/4.jpg',
    descripcion: 'Desc 4',
    contenido: 'Contenido 4',
    fecha: '2026-08-07',
    autorEmail: 'ana@mail.com',
    autorNombre: 'Ana Torres',
  },
  {
    id: 5,
    titulo: 'Noticia 5',
    categoria: 'Educación',
    imagen: 'https://ejemplo.com/5.jpg',
    descripcion: 'Desc 5',
    contenido: 'Contenido 5',
    fecha: '2026-08-06',
    autorEmail: 'juan@mail.com',
    autorNombre: 'Juan Pérez',
  },
  {
    id: 6,
    titulo: 'Noticia 6',
    categoria: 'Tecnología',
    imagen: 'https://ejemplo.com/6.jpg',
    descripcion: 'Desc 6',
    contenido: 'Contenido 6',
    fecha: '2026-08-05',
    autorEmail: 'maria@mail.com',
    autorNombre: 'María González',
  },
];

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

describe('TablaNoticias', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  describe('Modo desktop (esMovil=false)', () => {
    it('renderiza tabla con encabezados', () => {
      renderWithProviders(<TablaNoticias noticias={noticiasMock} esMovil={false} soloLectura={false} onEliminar={vi.fn()} mensajeVacio="Vacío" />);

      expect(screen.getByRole('columnheader', { name: 'Imagen' })).toBeInTheDocument();
      expect(screen.getByRole('columnheader', { name: 'Título' })).toBeInTheDocument();
      expect(screen.getByRole('columnheader', { name: 'Categoría' })).toBeInTheDocument();
      expect(screen.getByRole('columnheader', { name: 'Fecha' })).toBeInTheDocument();
      expect(screen.getByRole('columnheader', { name: 'Acciones' })).toBeInTheDocument();
    });

    it('renderiza filas con datos correctos', () => {
      renderWithProviders(<TablaNoticias noticias={noticiasMock} esMovil={false} soloLectura={false} onEliminar={vi.fn()} mensajeVacio="Vacío" />);

      expect(screen.getByRole('link', { name: 'Noticia 1' })).toBeInTheDocument();
      // Hay 2 noticias de Educación, verificar que aparece al menos una
      const educacionChips = screen.getAllByText('Educación');
      expect(educacionChips.length).toBeGreaterThanOrEqual(1);
      // Verificar que hay fechas renderizadas
      const fechas = screen.getAllByText(/2026/);
      expect(fechas.length).toBeGreaterThan(0);
    });

    it('renderiza botón Eliminar cuando no es soloLectura', () => {
      renderWithProviders(<TablaNoticias noticias={noticiasMock} esMovil={false} soloLectura={false} onEliminar={vi.fn()} mensajeVacio="Vacío" />);

      expect(screen.getAllByRole('button', { name: /Eliminar/i })).toHaveLength(5); // pageSize=5
    });

    it('renderiza botón Bloqueado cuando soloLectura=true', () => {
      renderWithProviders(<TablaNoticias noticias={noticiasMock} esMovil={false} soloLectura={true} mensajeVacio="Vacío" />);

      expect(screen.getAllByRole('button', { name: /Bloqueado/i })).toHaveLength(5);
    });

    it('muestra paginación', () => {
      renderWithProviders(<TablaNoticias noticias={noticiasMock} esMovil={false} soloLectura={false} onEliminar={vi.fn()} mensajeVacio="Vacío" />);

      // El Paginador muestra "Página X de Y"
      expect(screen.getByText(/Página 1 de 2/)).toBeInTheDocument();
    });
  });

  describe('Modo móvil (esMovil=true)', () => {
    it('renderiza cards apiladas', () => {
      renderWithProviders(<TablaNoticias noticias={noticiasMock} esMovil={true} soloLectura={false} onEliminar={vi.fn()} mensajeVacio="Vacío" />);

      expect(screen.getByRole('link', { name: 'Noticia 1' })).toBeInTheDocument();
      // Verificar categoría presente
      const educacionChips = screen.getAllByText('Educación');
      expect(educacionChips.length).toBeGreaterThanOrEqual(1);
    });

    it('renderiza botón Eliminar en modo móvil', () => {
      renderWithProviders(<TablaNoticias noticias={noticiasMock} esMovil={true} soloLectura={false} onEliminar={vi.fn()} mensajeVacio="Vacío" />);

      expect(screen.getAllByRole('button', { name: /Eliminar/i })).toHaveLength(5);
    });
  });

  describe('Estado vacío', () => {
    it('muestra mensaje vacío cuando no hay noticias', () => {
      renderWithProviders(<TablaNoticias noticias={[]} esMovil={false} soloLectura={false} onEliminar={vi.fn()} mensajeVacio="No hay noticias" />);

      expect(screen.getByText('No hay noticias')).toBeInTheDocument();
      expect(screen.queryByRole('table')).not.toBeInTheDocument();
    });
  });

  describe('Paginación', () => {
    it('navega a página 2', async () => {
      renderWithProviders(<TablaNoticias noticias={noticiasMock} esMovil={false} soloLectura={false} onEliminar={vi.fn()} mensajeVacio="Vacío" />);

      await fireEvent.click(screen.getByLabelText('Ir a la página 2'));

      expect(screen.getByText(/Página 2 de 2/)).toBeInTheDocument();
      expect(screen.getAllByRole('button', { name: /Eliminar/i })).toHaveLength(1); // 1 item en página 2
    });
  });

  describe('Acción eliminar', () => {
    it('llama a onEliminar al hacer clic en Eliminar', () => {
      const onEliminar = vi.fn();
      renderWithProviders(<TablaNoticias noticias={noticiasMock} esMovil={false} soloLectura={false} onEliminar={onEliminar} mensajeVacio="Vacío" />);

      fireEvent.click(screen.getAllByRole('button', { name: /Eliminar/i })[0]);

      expect(onEliminar).toHaveBeenCalledWith(noticiasMock[0]);
    });

    it('no llama onEliminar si soloLectura', () => {
      const onEliminar = vi.fn();
      renderWithProviders(<TablaNoticias noticias={noticiasMock} esMovil={false} soloLectura={true} onEliminar={onEliminar} mensajeVacio="Vacío" />);

      fireEvent.click(screen.getAllByRole('button', { name: /Bloqueado/i })[0]);

      expect(onEliminar).not.toHaveBeenCalled();
    });
  });
});
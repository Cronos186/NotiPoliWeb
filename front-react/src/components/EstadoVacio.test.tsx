import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import EstadoVacio, { AccionVacio } from '@/components/EstadoVacio';
import InboxIcon from '@mui/icons-material/Inbox';

/* ============================================================
   NotiPoliWeb — Pruebas para EstadoVacio
   Comportamiento: renderiza estado vacío con icono opcional, título, texto y acción
   Módulo: front-react/src/components/EstadoVacio.tsx
   Tests existentes: NINGUNO
   Instrucción del usuario: "procede" (implementar plan de tests faltantes)
   ============================================================ */

describe('EstadoVacio', () => {
  it('renderiza solo el título cuando no se pasan icono, texto ni acción', () => {
    render(<EstadoVacio titulo="Sin resultados" />);

    expect(screen.getByRole('heading', { level: 2, name: 'Sin resultados' })).toBeInTheDocument();
    expect(screen.queryByText(/No hay/i)).not.toBeInTheDocument();
  });

  it('renderiza el icono cuando se proporciona', () => {
    render(<EstadoVacio icono={<InboxIcon />} titulo="Bandeja vacía" />);

    // El icono se renderiza como SVG con data-testid="InboxIcon"
    const svg = screen.getByTestId('InboxIcon');
    expect(svg).toBeInTheDocument();
    expect(svg.tagName).toBe('svg');
  });

  it('renderiza el texto descriptivo cuando se proporciona', () => {
    render(<EstadoVacio titulo="Sin noticias" texto="No hay noticias disponibles aún." />);

    expect(screen.getByText('No hay noticias disponibles aún.')).toBeInTheDocument();
  });

  it('renderiza la acción (botón) cuando se proporciona', () => {
    render(
      <EstadoVacio
        titulo="Sin favoritos"
        accion={<button data-testid="btn-accion">Explorar</button>}
      />
    );

    expect(screen.getByTestId('btn-accion')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Explorar' })).toBeInTheDocument();
  });

  it('usa h1 como nivel de título cuando nivelTitulo="h1"', () => {
    render(<EstadoVacio titulo="Página no encontrada" nivelTitulo="h1" />);

    expect(screen.getByRole('heading', { level: 1, name: 'Página no encontrada' })).toBeInTheDocument();
  });

  it('aplica estilos sx personalizados', () => {
    const customSx = { textAlign: 'left', p: 4 };
    render(<EstadoVacio titulo="Test" sx={customSx} />);

    const container = screen.getByRole('heading', { name: 'Test' }).parentElement;
    expect(container).toBeInTheDocument();
    // Verificar que el contenedor padre tiene text-align: left (del sx personalizado)
    expect(container).toHaveStyle('text-align: left');
  });

  it('no renderiza elemento de texto cuando texto no se pasa', () => {
    render(<EstadoVacio titulo="Solo título" />);

    // Solo el título debería estar presente
    const heading = screen.getByRole('heading', { name: 'Solo título' });
    expect(heading.nextElementSibling).toBeNull();
  });
});

describe('AccionVacio', () => {
  it('renderiza un botón contenido con color primary y size large', () => {
    render(<AccionVacio>Continuar</AccionVacio>);

    const button = screen.getByRole('button', { name: 'Continuar' });
    // MUI Button pasa variant, color, size como props, no como atributos HTML
    // Verificamos que el botón existe y tiene las clases de MUI
    expect(button).toBeInTheDocument();
    expect(button.closest('.MuiButton-contained')).toBeInTheDocument();
    expect(button.closest('.MuiButton-colorPrimary')).toBeInTheDocument();
    expect(button.closest('.MuiButton-sizeLarge')).toBeInTheDocument();
  });

  it('llama a onClick cuando se hace clic', () => {
    const handleClick = vi.fn();
    render(<AccionVacio onClick={handleClick}>Click me</AccionVacio>);

    fireEvent.click(screen.getByRole('button', { name: 'Click me' }));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('funciona sin onClick (no lanza error)', () => {
    render(<AccionVacio>Sin handler</AccionVacio>);

    expect(() => fireEvent.click(screen.getByRole('button', { name: 'Sin handler' }))).not.toThrow();
  });
});
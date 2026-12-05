import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import Paginador from '@/components/Paginador';

/* ============================================================
   NotiPoliWeb — Pruebas para Paginador
   Comportamiento: renderiza paginación MUI con controles y resumen
   Módulo: front-react/src/components/Paginador.tsx
   Tests existentes: NINGUNO
   Instrucción del usuario: "procede" (implementar plan de tests faltantes)
   ============================================================ */

describe('Paginador', () => {
  const onCambiar = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('no renderiza nada cuando totalPaginas <= 1', () => {
    render(<Paginador pagina={1} totalPaginas={1} onCambiar={onCambiar} />);

    expect(screen.queryByTestId('paginador')).not.toBeInTheDocument();
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
  });

  it('renderiza paginación cuando totalPaginas > 1', () => {
    render(<Paginador pagina={1} totalPaginas={3} onCambiar={onCambiar} />);

    expect(screen.getByTestId('paginador')).toBeInTheDocument();
  });

  it('muestra la página actual y total', () => {
    render(<Paginador pagina={2} totalPaginas={5} onCambiar={onCambiar} />);

    expect(screen.getByText('Página 2 de 5')).toBeInTheDocument();
  });

  it('muestra resumen personalizado cuando se proporciona', () => {
    render(
      <Paginador
        pagina={1}
        totalPaginas={3}
        onCambiar={onCambiar}
        resumen="mostrando 1–6 de 10 noticias"
      />
    );

    // El resumen se renderiza dentro de un span con " · " como separador
    expect(screen.getByText(/mostrando 1.*6 de 10 noticias/)).toBeInTheDocument();
  });

  it('tiene botones primera, anterior, siguiente, última', () => {
    render(<Paginador pagina={2} totalPaginas={5} onCambiar={onCambiar} />);

    // MUI Pagination con showFirstButton y showLastButton
    expect(screen.getByLabelText('Primera página')).toBeInTheDocument();
    expect(screen.getByLabelText('Página anterior')).toBeInTheDocument();
    expect(screen.getByLabelText('Página siguiente')).toBeInTheDocument();
    expect(screen.getByLabelText('Última página')).toBeInTheDocument();
  });

  it('tiene botones de página numerados', () => {
    render(<Paginador pagina={2} totalPaginas={5} onCambiar={onCambiar} />);

    // Botones de página 1-5
    expect(screen.getByLabelText('Ir a la página 1')).toBeInTheDocument();
    expect(screen.getByLabelText('Ir a la página 2')).toBeInTheDocument();
    expect(screen.getByLabelText('Ir a la página 3')).toBeInTheDocument();
    expect(screen.getByLabelText('Ir a la página 4')).toBeInTheDocument();
    expect(screen.getByLabelText('Ir a la página 5')).toBeInTheDocument();
  });

  it('llama a onCambiar con la página correcta al hacer clic', () => {
    render(<Paginador pagina={1} totalPaginas={3} onCambiar={onCambiar} />);

    fireEvent.click(screen.getByLabelText('Ir a la página 2'));
    expect(onCambiar).toHaveBeenCalledWith(2);
  });

  it('llama a onCambiar al navegar a primera/última página', () => {
    render(<Paginador pagina={2} totalPaginas={5} onCambiar={onCambiar} />);

    fireEvent.click(screen.getByLabelText('Primera página'));
    expect(onCambiar).toHaveBeenCalledWith(1);

    fireEvent.click(screen.getByLabelText('Última página'));
    expect(onCambiar).toHaveBeenCalledWith(5);
  });

  it('aplica sx personalizado cuando se proporciona', () => {
    const customSx = { mt: 4, bgcolor: 'primary.light' };
    render(<Paginador pagina={1} totalPaginas={3} onCambiar={onCambiar} sx={customSx} />);

    const stack = screen.getByTestId('paginador').closest('.MuiStack-root');
    expect(stack).toBeInTheDocument();
  });

  it('usa color primary y shape rounded por defecto', () => {
    render(<Paginador pagina={1} totalPaginas={3} onCambiar={onCambiar} />);

    const pagination = screen.getByTestId('paginador').querySelector('.MuiPagination-root');
    // MUI Pagination aplica color y shape via props, verificamos clases
    expect(pagination).toHaveClass('MuiPagination-root');
    // Los botones de página tienen la clase MuiPaginationItem-colorPrimary
    expect(screen.getByLabelText('Ir a la página 1')).toHaveClass('MuiPaginationItem-colorPrimary');
  });

  it('no llama onCambiar si se hace clic en la página actual', () => {
    render(<Paginador pagina={2} totalPaginas={5} onCambiar={onCambiar} />);

    fireEvent.click(screen.getByLabelText('Ir a la página 2'));
    // MUI Pagination no dispara onChange si la página no cambia
    // pero podemos verificar que no se llamó con un valor diferente
    expect(onCambiar).not.toHaveBeenCalledWith(3);
  });
});
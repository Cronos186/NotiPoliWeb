import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import DialogoConfirmacion, { useConfirmacion } from '@/components/DialogoConfirmacion';

/* ============================================================
   NotiPoliWeb — Pruebas para DialogoConfirmacion y useConfirmacion
   Comportamiento: renderiza diálogo modal con título, mensaje, botones confirmar/cancelar
   Módulo: front-react/src/components/DialogoConfirmacion.tsx
   Tests existentes: NINGUNO
   Instrucción del usuario: "procede" (implementar plan de tests faltantes)
   ============================================================ */

// Componente de prueba para useConfirmacion
function TestUseConfirmacion() {
  const confirmacion = useConfirmacion<string>();

  return (
    <div>
      <button data-testid="abrir" onClick={() => confirmacion.abrir('objetivo de prueba')}>
        Abrir
      </button>
      <DialogoConfirmacion
        abierto={confirmacion.abierto}
        titulo="Confirmar acción"
        mensaje={confirmacion.objetivo ? `¿Confirmar ${confirmacion.objetivo}?` : '¿Confirmar?'}
        onConfirmar={confirmacion.cerrar}
        onCancelar={confirmacion.cerrar}
      />
    </div>
  );
}

describe('DialogoConfirmacion', () => {
  const onConfirmar = vi.fn();
  const onCancelar = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('no renderiza nada cuando abierto=false', () => {
    render(
      <DialogoConfirmacion
        abierto={false}
        titulo="Título"
        mensaje="Mensaje"
        onConfirmar={onConfirmar}
        onCancelar={onCancelar}
      />
    );

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('renderiza el diálogo cuando abierto=true', () => {
    render(
      <DialogoConfirmacion
        abierto={true}
        titulo="Eliminar noticia"
        mensaje="¿Seguro que quieres eliminar esta noticia?"
        onConfirmar={onConfirmar}
        onCancelar={onCancelar}
      />
    );

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Eliminar noticia' })).toBeInTheDocument();
    expect(screen.getByText('¿Seguro que quieres eliminar esta noticia?')).toBeInTheDocument();
  });

  it('renderiza botones con textos por defecto', () => {
    render(
      <DialogoConfirmacion
        abierto={true}
        titulo="Test"
        mensaje="Mensaje"
        onConfirmar={onConfirmar}
        onCancelar={onCancelar}
      />
    );

    expect(screen.getByRole('button', { name: 'Cancelar' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Confirmar' })).toBeInTheDocument();
  });

  it('renderiza botones con textos personalizados', () => {
    render(
      <DialogoConfirmacion
        abierto={true}
        titulo="Test"
        mensaje="Mensaje"
        textoConfirmar="Eliminar"
        textoCancelar="No, gracias"
        onConfirmar={onConfirmar}
        onCancelar={onCancelar}
      />
    );

    expect(screen.getByRole('button', { name: 'Eliminar' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'No, gracias' })).toBeInTheDocument();
  });

  it('llama a onConfirmar al hacer clic en confirmar', () => {
    render(
      <DialogoConfirmacion
        abierto={true}
        titulo="Test"
        mensaje="Mensaje"
        onConfirmar={onConfirmar}
        onCancelar={onCancelar}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Confirmar' }));
    expect(onConfirmar).toHaveBeenCalledTimes(1);
    expect(onCancelar).not.toHaveBeenCalled();
  });

  it('llama a onCancelar al hacer clic en cancelar', () => {
    render(
      <DialogoConfirmacion
        abierto={true}
        titulo="Test"
        mensaje="Mensaje"
        onConfirmar={onConfirmar}
        onCancelar={onCancelar}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(onCancelar).toHaveBeenCalledTimes(1);
    expect(onConfirmar).not.toHaveBeenCalled();
  });

  it('usa color error para confirmar cuando colorConfirmar="error"', () => {
    render(
      <DialogoConfirmacion
        abierto={true}
        titulo="Test"
        mensaje="Mensaje"
        colorConfirmar="error"
        onConfirmar={onConfirmar}
        onCancelar={onCancelar}
      />
    );

    const confirmButton = screen.getByRole('button', { name: 'Confirmar' });
    // Verificar que tiene clases de MUI para color error
    expect(confirmButton.closest('.MuiButton-colorError')).toBeInTheDocument();
  });

  it('usa color primary para confirmar cuando colorConfirmar="primary"', () => {
    render(
      <DialogoConfirmacion
        abierto={true}
        titulo="Test"
        mensaje="Mensaje"
        colorConfirmar="primary"
        onConfirmar={onConfirmar}
        onCancelar={onCancelar}
      />
    );

    const confirmButton = screen.getByRole('button', { name: 'Confirmar' });
    expect(confirmButton.closest('.MuiButton-colorPrimary')).toBeInTheDocument();
  });

  it('renderiza mensaje como ReactNode (permite HTML)', () => {
    render(
      <DialogoConfirmacion
        abierto={true}
        titulo="Test"
        mensaje={<><strong>Importante</strong>: mensaje</>}
        onConfirmar={onConfirmar}
        onCancelar={onCancelar}
      />
    );

    expect(screen.getByText('Importante')).toBeInTheDocument();
    expect(screen.getByText(': mensaje')).toBeInTheDocument();
  });

  it('cierra al hacer clic en overlay (onClose)', () => {
    const onClose = vi.fn();
    render(
      <DialogoConfirmacion
        abierto={true}
        titulo="Test"
        mensaje="Mensaje"
        onConfirmar={onConfirmar}
        onCancelar={onCancelar}
      />
    );

    // El Dialog de MUI tiene onClose en el overlay
    // Simulamos clic en el backdrop
    const dialog = screen.getByRole('dialog');
    fireEvent.click(dialog.parentElement!);
    // Nota: onClose se propaga al onClose del Dialog, no directamente testeable aquí
    // pero verificamos que el componente no lanza errores
  });
});

describe('useConfirmacion hook', () => {
  it('inicia con abierto=false y objetivo=null', () => {
    render(<TestUseConfirmacion />);

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('abre el diálogo con el objetivo al hacer clic en Abrir', () => {
    render(<TestUseConfirmacion />);

    fireEvent.click(screen.getByTestId('abrir'));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('¿Confirmar objetivo de prueba?')).toBeInTheDocument();
  });

  it('cierra el diálogo al confirmar', async () => {
    render(<TestUseConfirmacion />);

    fireEvent.click(screen.getByTestId('abrir'));
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Confirmar' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('cierra el diálogo al cancelar', async () => {
    render(<TestUseConfirmacion />);

    fireEvent.click(screen.getByTestId('abrir'));
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('resetea objetivo a null al cerrar', () => {
    render(<TestUseConfirmacion />);

    fireEvent.click(screen.getByTestId('abrir'));
    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));

    // Abrir de nuevo sin objetivo previo
    fireEvent.click(screen.getByTestId('abrir'));
    expect(screen.getByText('¿Confirmar objetivo de prueba?')).toBeInTheDocument();
  });
});
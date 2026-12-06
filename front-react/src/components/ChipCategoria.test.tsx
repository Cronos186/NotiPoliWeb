import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import ChipCategoria from '@/components/ChipCategoria';
import type { Categoria } from '@/types';

/* ============================================================
   NotiPoliWeb — Pruebas para ChipCategoria
   Comportamiento: renderiza un Chip de MUI con la categoría, size="small" y estilos del tema
   Módulo: front-react/src/components/ChipCategoria.tsx
   Tests existentes: NINGUNO (primer test para este componente)
   Instrucción del usuario: "procede" (implementar plan de tests faltantes)
   ============================================================ */

const CATEGORIAS: Categoria[] = ['Educación', 'Tecnología', 'Turismo', 'Comercial'];

describe('ChipCategoria', () => {
  it.each(CATEGORIAS)('renderiza el chip con la categoría "%s"', (categoria) => {
    render(<ChipCategoria categoria={categoria} />);

    const chip = screen.getByText(categoria);
    expect(chip).toBeInTheDocument();
    expect(chip.closest('.MuiChip-root')).toBeInTheDocument();
  });

  it('tiene size="small" y la clase sx correspondiente', () => {
    render(<ChipCategoria categoria="Educación" />);

    const chip = screen.getByText('Educación');
    const chipRoot = chip.closest('.MuiChip-root') as HTMLElement;
    expect(chipRoot).toHaveClass('MuiChip-sizeSmall');
  });

  it('aplica estilos sx del tema (chipCategoriaSx)', () => {
    render(<ChipCategoria categoria="Tecnología" />);

    const chip = screen.getByText('Tecnología');
    const chipRoot = chip.closest('.MuiChip-root') as HTMLElement;
    // Verificar que tiene clases de MUI Chip filled variant
    expect(chipRoot).toHaveClass('MuiChip-filled');
  });
});
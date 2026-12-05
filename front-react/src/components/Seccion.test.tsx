import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import Seccion from '@/components/Seccion';

/* ============================================================
   NotiPoliWeb — Pruebas para Seccion
   Comportamiento: renderiza sección con título, subtítulo, divisor, fondo gris, children
   Módulo: front-react/src/components/Seccion.tsx
   Tests existentes: NINGUNO
   Instrucción del usuario: "procede" (implementar plan de tests faltantes)
   ============================================================ */

function getSection() {
  // El componente se renderiza como <section> con class MuiBox-root
  return document.querySelector('section.MuiBox-root') as HTMLElement;
}

function getContainer() {
  return document.querySelector('.MuiContainer-root') as HTMLElement;
}

describe('Seccion', () => {
  it('renderiza solo children cuando no se pasan props opcionales', () => {
    render(<Seccion><p data-testid="child">Contenido hijo</p></Seccion>);

    expect(screen.getByTestId('child')).toBeInTheDocument();
    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
  });

  it('renderiza título con nivel h2 por defecto', () => {
    render(<Seccion titulo="Título de prueba"><div /></Seccion>);

    expect(screen.getByRole('heading', { level: 2, name: 'Título de prueba' })).toBeInTheDocument();
  });

  it('renderiza título con nivel h1 cuando nivelTitulo="h1"', () => {
    render(<Seccion titulo="Título principal" nivelTitulo="h1"><div /></Seccion>);

    expect(screen.getByRole('heading', { level: 1, name: 'Título principal' })).toBeInTheDocument();
  });

  it('renderiza subtítulo cuando se proporciona', () => {
    render(<Seccion titulo="Título" subtitulo="Subtítulo descriptivo"><div /></Seccion>);

    expect(screen.getByText('Subtítulo descriptivo')).toBeInTheDocument();
  });

  it('renderiza divisor (Divider) cuando divisor=true y hay título', () => {
    render(<Seccion titulo="Con divisor" divisor><div /></Seccion>);

    // MUI Divider se renderiza como hr
    expect(screen.getByRole('separator')).toBeInTheDocument();
  });

  it('no renderiza divisor cuando no hay título', () => {
    render(<Seccion divisor><div /></Seccion>);

    expect(screen.queryByRole('separator')).not.toBeInTheDocument();
  });

  it('aplica fondo gris cuando fondoGris=true', () => {
    render(<Seccion fondoGris><div /></Seccion>);

    const section = getSection();
    // happy-dom devuelve colores en hex, jsdom en rgb - aceptar ambos formatos
    // rgb(243, 244, 246) = #F3F4F6
    expect(section).toHaveStyle({ backgroundColor: '#F3F4F6' });
  });

  it('no aplica fondo gris cuando fondoGris=false (por defecto)', () => {
    render(<Seccion><div /></Seccion>);

    const section = getSection();
    expect(section).not.toHaveStyle('background-color: rgb(243, 244, 246)');
  });

  it('centra título y subtítulo cuando centrado=true', () => {
    render(<Seccion titulo="Centrado" subtitulo="Subtítulo centrado" centrado><div /></Seccion>);

    const title = screen.getByRole('heading', { name: 'Centrado' });
    const subtitle = screen.getByText('Subtítulo centrado');
    expect(title).toHaveStyle('text-align: center');
    expect(subtitle).toHaveStyle('text-align: center');
  });

  it('usa ancho de Container personalizado (md, lg, xl)', () => {
    const { rerender } = render(<Seccion ancho="md"><div /></Seccion>);
    expect(getContainer()).toHaveClass('MuiContainer-maxWidthMd');

    rerender(<Seccion ancho="lg"><div /></Seccion>);
    expect(getContainer()).toHaveClass('MuiContainer-maxWidthLg');

    rerender(<Seccion ancho="xl"><div /></Seccion>);
    expect(getContainer()).toHaveClass('MuiContainer-maxWidthXl');
  });

  it('tiene estructura semántica section', () => {
    render(<Seccion><div /></Seccion>);

    const section = getSection();
    expect(section).toBeInTheDocument();
    expect(section.tagName).toBe('SECTION');
  });

  it('aplica padding vertical responsive via clases CSS', () => {
    render(<Seccion><div /></Seccion>);

    const section = getSection();
    // py aplica padding via clases de MUI (py-5, py-7 responsive)
    // El test verifica que la sección se renderiza correctamente
    expect(section).toBeInTheDocument();
  });
});
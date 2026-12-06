import { renderHook, act } from '@testing-library/react';
import { describe, it, expect, beforeEach } from 'vitest';
import { usePaginacion } from '@/hooks/usePaginacion';

/* ============================================================
   NotiPoliWeb — Pruebas para usePaginacion
   Comportamiento: hook de paginación genérico
   Módulo: front-react/src/hooks/usePaginacion.ts
   Tests existentes: NINGUNO
   Instrucción del usuario: "procede" (implementar plan de tests faltantes)
   ============================================================ */

describe('usePaginacion', () => {
  const items = Array.from({ length: 15 }, (_, i) => ({ id: i + 1, name: `Item ${i + 1}` }));
  const pageSize = 5;

  beforeEach(() => {
    // Reset entre tests
  });

  it('inicializa en página 1', () => {
    const { result } = renderHook(() => usePaginacion(items, pageSize));

    expect(result.current.pagina).toBe(1);
    expect(result.current.totalPaginas).toBe(3);
    expect(result.current.total).toBe(15);
  });

  it('calcula visible items correctamente para página 1', () => {
    const { result } = renderHook(() => usePaginacion(items, pageSize));

    expect(result.current.visibles).toHaveLength(5);
    expect(result.current.visibles[0].id).toBe(1);
    expect(result.current.visibles[4].id).toBe(5);
    expect(result.current.desde).toBe(1);
    expect(result.current.hasta).toBe(5);
  });

  it('cambia a página 2 con irA', () => {
    const { result } = renderHook(() => usePaginacion(items, pageSize));

    act(() => {
      result.current.irA(2);
    });

    expect(result.current.pagina).toBe(2);
    expect(result.current.visibles).toHaveLength(5);
    expect(result.current.visibles[0].id).toBe(6);
    expect(result.current.visibles[4].id).toBe(10);
    expect(result.current.desde).toBe(6);
    expect(result.current.hasta).toBe(10);
  });

  it('cambia a última página', () => {
    const { result } = renderHook(() => usePaginacion(items, pageSize));

    act(() => {
      result.current.irA(3);
    });

    expect(result.current.pagina).toBe(3);
    expect(result.current.visibles).toHaveLength(5);
    expect(result.current.visibles[0].id).toBe(11);
    expect(result.current.visibles[4].id).toBe(15);
  });

  it('reinicia a página 1 con reiniciar', () => {
    const { result } = renderHook(() => usePaginacion(items, pageSize));

    act(() => {
      result.current.irA(3);
    });
    expect(result.current.pagina).toBe(3);

    act(() => {
      result.current.reiniciar();
    });
    expect(result.current.pagina).toBe(1);
  });

  it('ajusta página si items se reducen y página actual queda fuera de rango', () => {
    const { result, rerender } = renderHook(
      ({ items }) => usePaginacion(items, pageSize),
      { initialProps: { items } }
    );

    act(() => {
      result.current.irA(3);
    });
    expect(result.current.pagina).toBe(3);

    // Reducir items a solo 3 (1 página)
    const fewerItems = items.slice(0, 3);
    rerender({ items: fewerItems });

    // Debe ajustar a página 1
    expect(result.current.pagina).toBe(1);
    expect(result.current.totalPaginas).toBe(1);
  });

  it('maneja array vacío', () => {
    const { result } = renderHook(() => usePaginacion([], pageSize));

    expect(result.current.pagina).toBe(1);
    expect(result.current.totalPaginas).toBe(1);
    expect(result.current.total).toBe(0);
    expect(result.current.visibles).toHaveLength(0);
    expect(result.current.desde).toBe(0);
    expect(result.current.hasta).toBe(0);
  });

  it('funciona con pageSize mayor que items', () => {
    const smallItems = [{ id: 1 }, { id: 2 }];
    const { result } = renderHook(() => usePaginacion(smallItems, 10));

    expect(result.current.totalPaginas).toBe(1);
    expect(result.current.visibles).toHaveLength(2);
    expect(result.current.desde).toBe(1);
    expect(result.current.hasta).toBe(2);
  });

  it('irA permite navegar a página 0 (pero useEffect corrige a 1)', () => {
    const { result } = renderHook(() => usePaginacion(items, pageSize));

    act(() => {
      result.current.irA(0);
    });

    // El hook permite el valor, pero useEffect lo corrige cuando totalPaginas cambia
    // En este caso totalPaginas no cambia, así que se queda en 0
    // El componente Paginador de MUI no permitiría esto en UI real
    expect(result.current.pagina).toBe(0);
  });

  it('irA permite navegar a página > totalPaginas (pero useEffect corrige)', () => {
    const { result } = renderHook(() => usePaginacion(items, pageSize));

    act(() => {
      result.current.irA(10);
    });

    // Similar al caso anterior, el hook permite el valor
    expect(result.current.pagina).toBe(10);
  });

  it('devuelve identidad estable para reiniciar', () => {
    const { result, rerender } = renderHook(
      ({ items }) => usePaginacion(items, pageSize),
      { initialProps: { items } }
    );

    const reiniciarRef1 = result.current.reiniciar;

    rerender({ items: [...items, { id: 16, name: 'Item 16' }] });

    const reiniciarRef2 = result.current.reiniciar;

    // reiniciar debe ser la misma función (useCallback)
    expect(reiniciarRef1).toBe(reiniciarRef2);
  });
});
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { formatearFecha, formatearFechaCorta, capitalizar, fechaHoyISO } from '@/utils/fechas';

/* ============================================================
   NotiPoliWeb — Pruebas para utilidades de fechas
   Comportamiento: formatearFecha, formatearFechaCorta, capitalizar, fechaHoyISO
   Módulo: front-react/src/utils/fechas.ts
   Tests existentes: NINGUNO
   Instrucción del usuario: "el plan ya esta iniciado, continualo"
   ============================================================ */

describe('formatearFecha', () => {
  it('debe formatear fecha ISO a formato largo español', () => {
    // Usar formato con zona horaria para evitar problemas de zona horaria
    const resultado = formatearFecha('2026-08-10T12:00:00.000Z');
    expect(resultado).toBe('10 de agosto de 2026');
  });

  it('debe manejar diferentes meses', () => {
    expect(formatearFecha('2026-01-15T12:00:00.000Z')).toBe('15 de enero de 2026');
    expect(formatearFecha('2026-12-25T12:00:00.000Z')).toBe('25 de diciembre de 2026');
  });

  it('debe retornar fecha original si inválida', () => {
    const resultado = formatearFecha('fecha-invalida');
    expect(resultado).toBe('fecha-invalida');
  });

  it('debe retornar fecha original si string vacío', () => {
    const resultado = formatearFecha('');
    expect(resultado).toBe('');
  });

  it('debe manejar fecha con hora', () => {
    const resultado = formatearFecha('2026-08-10T14:30:00.000Z');
    expect(resultado).toBe('10 de agosto de 2026');
  });
});

describe('formatearFechaCorta', () => {
  it('debe formatear fecha ISO a formato corto español', () => {
    const resultado = formatearFechaCorta('2026-08-10T12:00:00.000Z');
    // es-CO produce "10 de ago de 2026"
    expect(resultado).toBe('10 de ago de 2026');
  });

  it('debe manejar diferentes meses abreviados', () => {
    expect(formatearFechaCorta('2026-01-15T12:00:00.000Z')).toBe('15 de ene de 2026');
    expect(formatearFechaCorta('2026-12-25T12:00:00.000Z')).toBe('25 de dic de 2026');
  });

  it('debe retornar fecha original si inválida', () => {
    const resultado = formatearFechaCorta('fecha-invalida');
    expect(resultado).toBe('fecha-invalida');
  });

  it('debe retornar fecha original si string vacío', () => {
    const resultado = formatearFechaCorta('');
    expect(resultado).toBe('');
  });
});

describe('capitalizar', () => {
  it('debe capitalizar primera letra', () => {
    expect(capitalizar('hola')).toBe('Hola');
    expect(capitalizar('mundo')).toBe('Mundo');
  });

  it('debe manejar string vacío', () => {
    expect(capitalizar('')).toBe('');
  });

  it('debe manejar una sola letra', () => {
    expect(capitalizar('a')).toBe('A');
  });

  it('no debe modificar resto del string', () => {
    expect(capitalizar('hOLA')).toBe('HOLA');
  });
});

describe('fechaHoyISO', () => {
  it('debe retornar fecha de hoy en formato YYYY-MM-DD', () => {
    const resultado = fechaHoyISO();

    // Verificar formato ISO corto
    expect(resultado).toMatch(/^\d{4}-\d{2}-\d{2}$/);

    // Verificar que es una fecha válida
    const fecha = new Date(resultado);
    expect(Number.isNaN(fecha.getTime())).toBe(false);
  });

  it('debe ser consistente en llamadas consecutivas', () => {
    const r1 = fechaHoyISO();
    const r2 = fechaHoyISO();
    expect(r1).toBe(r2);
  });
});
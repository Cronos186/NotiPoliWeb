import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import * as contactoService from '@/services/contactoService';
import { STORAGE_KEYS } from '@/services/storage';
import type { MensajeContacto } from '@/types';

/* ============================================================
   NotiPoliWeb — Pruebas para contactoService
   Comportamiento: guardar/obtener mensajes de contacto (localStorage)
   Módulo: front-react/src/services/contactoService.ts
   Tests existentes: NINGUNO
   Instrucción del usuario: "el plan ya esta iniciado, continualo"
   ============================================================ */

describe('contactoService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  describe('guardarMensaje', () => {
    it('debe guardar mensaje en localStorage', () => {
      const mensaje: MensajeContacto = {
        nombre: 'Juan',
        correo: 'juan@mail.com',
        asunto: 'Test',
        mensaje: 'Mensaje de prueba',
        fecha: '2026-01-01T00:00:00.000Z',
      };

      contactoService.guardarMensaje(mensaje);

      const mensajes = localStorage.getItem(STORAGE_KEYS.MENSAJES);
      expect(mensajes).toBeTruthy();

      const parsed = JSON.parse(mensajes!);
      expect(parsed).toHaveLength(1);
      expect(parsed[0]).toEqual(mensaje);
    });

    it('debe agregar a mensajes existentes', () => {
      const mensaje1: MensajeContacto = {
        nombre: 'Juan',
        correo: 'juan@mail.com',
        asunto: 'Test 1',
        mensaje: 'Mensaje 1',
        fecha: '2026-01-01T00:00:00.000Z',
      };
      const mensaje2: MensajeContacto = {
        nombre: 'María',
        correo: 'maria@mail.com',
        asunto: 'Test 2',
        mensaje: 'Mensaje 2',
        fecha: '2026-01-02T00:00:00.000Z',
      };

      contactoService.guardarMensaje(mensaje1);
      contactoService.guardarMensaje(mensaje2);

      const mensajes = JSON.parse(localStorage.getItem(STORAGE_KEYS.MENSAJES)!);
      expect(mensajes).toHaveLength(2);
      expect(mensajes[0]).toEqual(mensaje1);
      expect(mensajes[1]).toEqual(mensaje2);
    });
  });

  describe('getMensajes', () => {
    it('debe retornar array vacío si no hay mensajes', () => {
      const mensajes = contactoService.getMensajes();
      expect(mensajes).toEqual([]);
    });

    it('debe retornar mensajes guardados', () => {
      const mensaje: MensajeContacto = {
        nombre: 'Juan',
        correo: 'juan@mail.com',
        asunto: 'Test',
        mensaje: 'Mensaje de prueba',
        fecha: '2026-01-01T00:00:00.000Z',
      };
      localStorage.setItem(STORAGE_KEYS.MENSAJES, JSON.stringify([mensaje]));

      const mensajes = contactoService.getMensajes();
      expect(mensajes).toHaveLength(1);
      expect(mensajes[0]).toEqual(mensaje);
    });

    it('debe retornar array vacío si localStorage corrupto', () => {
      localStorage.setItem(STORAGE_KEYS.MENSAJES, 'json-invalido');

      const mensajes = contactoService.getMensajes();
      expect(mensajes).toEqual([]);
    });
  });
});
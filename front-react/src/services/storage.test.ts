import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { STORAGE_KEYS, leer, escribir, eliminarClave, existeClave } from '@/services/storage';

/* ============================================================
   NotiPoliWeb — Pruebas para storage
   Comportamiento: acceso tipado a localStorage
   Módulo: front-react/src/services/storage.ts
   Tests existentes: NINGUNO
   Instrucción del usuario: "el plan ya esta iniciado, continualo"
   ============================================================ */

describe('storage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  describe('STORAGE_KEYS', () => {
    it('debe tener todas las claves definidas', () => {
      expect(STORAGE_KEYS.USUARIOS).toBe('notipoliweb_usuarios');
      expect(STORAGE_KEYS.SESION).toBe('notipoliweb_sesion');
      expect(typeof STORAGE_KEYS.FAVORITOS).toBe('function');
      expect(STORAGE_KEYS.NOTICIAS_CREADAS).toBe('notipoliweb_noticias_creadas');
      expect(STORAGE_KEYS.ELIMINADAS).toBe('notipoliweb_eliminadas');
      expect(STORAGE_KEYS.MENSAJES).toBe('notipoliweb_mensajes');
    });

    it('FAVORITOS debe generar clave única por email', () => {
      const clave1 = STORAGE_KEYS.FAVORITOS('juan@mail.com');
      const clave2 = STORAGE_KEYS.FAVORITOS('maria@mail.com');

      expect(clave1).toBe('notipoliweb_favoritos_juan@mail.com');
      expect(clave2).toBe('notipoliweb_favoritos_maria@mail.com');
      expect(clave1).not.toBe(clave2);
    });
  });

  describe('leer', () => {
    it('debe retornar valor por defecto si clave no existe', () => {
      const valor = leer('clave-inexistente', 'default');
      expect(valor).toBe('default');
    });

    it('debe leer y parsear valor existente', () => {
      localStorage.setItem('test-key', JSON.stringify({ foo: 'bar' }));
      const valor = leer('test-key', { foo: 'default' });
      expect(valor).toEqual({ foo: 'bar' });
    });

    it('debe retornar default si JSON corrupto', () => {
      localStorage.setItem('test-key', 'json-invalido');
      const valor = leer('test-key', { foo: 'default' });
      expect(valor).toEqual({ foo: 'default' });
    });

    it('debe funcionar con arrays', () => {
      localStorage.setItem('test-key', JSON.stringify([1, 2, 3]));
      const valor = leer('test-key', []);
      expect(valor).toEqual([1, 2, 3]);
    });

    it('debe funcionar con tipos primitivos', () => {
      localStorage.setItem('test-key', JSON.stringify(42));
      const valor = leer('test-key', 0);
      expect(valor).toBe(42);
    });
  });

  describe('escribir', () => {
    it('debe serializar y guardar valor', () => {
      escribir('test-key', { foo: 'bar', num: 123 });

      const guardado = localStorage.getItem('test-key');
      expect(guardado).toBe('{"foo":"bar","num":123}');
    });

    it('debe manejar arrays', () => {
      escribir('test-key', [1, 2, 3]);

      const guardado = localStorage.getItem('test-key');
      expect(guardado).toBe('[1,2,3]');
    });

    it('debe sobrescribir valor existente', () => {
      escribir('test-key', 'valor1');
      escribir('test-key', 'valor2');

      const guardado = localStorage.getItem('test-key');
      expect(guardado).toBe('"valor2"');
    });

    it('no debe lanzar error si localStorage falla', () => {
      // Simular error de cuota
      vi.spyOn(localStorage, 'setItem').mockImplementationOnce(() => {
        throw new Error('Quota exceeded');
      });

      expect(() => escribir('test-key', 'valor')).not.toThrow();
    });
  });

  describe('eliminarClave', () => {
    it('debe eliminar clave existente', () => {
      localStorage.setItem('test-key', 'valor');
      eliminarClave('test-key');

      expect(localStorage.getItem('test-key')).toBeNull();
    });

    it('no debe lanzar error si clave no existe', () => {
      expect(() => eliminarClave('clave-inexistente')).not.toThrow();
    });
  });

  describe('existeClave', () => {
    it('debe retornar true si clave existe', () => {
      localStorage.setItem('test-key', 'valor');
      expect(existeClave('test-key')).toBe(true);
    });

    it('debe retornar false si clave no existe', () => {
      expect(existeClave('clave-inexistente')).toBe(false);
    });

    it('debe retornar false si valor es null', () => {
      localStorage.setItem('test-key', 'valor');
      localStorage.removeItem('test-key');
      expect(existeClave('test-key')).toBe(false);
    });
  });
});
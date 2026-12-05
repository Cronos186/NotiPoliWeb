import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { STORAGE_KEYS, leer, escribir } from '@/services/storage';
import type { Usuario, Noticia } from '@/types';

/* ============================================================
   NotiPoliWeb — Pruebas para seeds
   Comportamiento: carga semillas de datos iniciales
   Módulo: front-react/src/services/seeds.ts
   Tests existentes: NINGUNO
   Instrucción del usuario: "el plan ya esta iniciado, continualo"
   ============================================================ */

// Nota: cargarSemillas usa una variable de módulo yaSembrado que impide re-ejecución.
// Los tests deben ejecutarse en orden o resetear el estado del módulo.

// Helper para obtener cargarSemillas fresco después de resetModules
async function getCargarSemillas() {
  const { cargarSemillas } = await import('@/services/seeds');
  return cargarSemillas;
}

describe('seeds', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.resetModules(); // Reset module state (yaSembrado variable)
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  describe('cargarSemillas - primera ejecución', () => {
    it('debe cargar usuarios, favoritos y noticias creadas', async () => {
      const cargarSemillas = await getCargarSemillas();
      cargarSemillas();

      // Verificar usuarios
      const usuarios = leer<Usuario[]>(STORAGE_KEYS.USUARIOS, []);
      expect(usuarios.length).toBeGreaterThan(0);

      // Verificar favoritos
      const favoritosJuan = leer<number[]>(STORAGE_KEYS.FAVORITOS('juan@mail.com'), []);
      const favoritosMaria = leer<number[]>(STORAGE_KEYS.FAVORITOS('maria@mail.com'), []);
      expect(favoritosJuan).toContain(1);
      expect(favoritosJuan).toContain(3);
      expect(favoritosJuan).toContain(5);
      expect(favoritosMaria).toContain(2);
      expect(favoritosMaria).toContain(6);

      // Verificar noticias creadas
      const noticias = leer<Noticia[]>(STORAGE_KEYS.NOTICIAS_CREADAS, []);
      expect(noticias.length).toBeGreaterThan(0);
    });
  });

  describe('cargarSemillas - no sobrescribe datos existentes', () => {
    it('no debe sobrescribir usuarios existentes', async () => {
      const usuarioExistente: Usuario = {
        email: 'existente@mail.com',
        nombre: 'Existente',
        apellido: 'Usuario',
        password: '123456',
        fechaRegistro: '2025-01-01T00:00:00.000Z',
      };
      escribir(STORAGE_KEYS.USUARIOS, [usuarioExistente]);

      const cargarSemillas = await getCargarSemillas();
      cargarSemillas();

      const usuarios = leer<Usuario[]>(STORAGE_KEYS.USUARIOS, []);
      expect(usuarios).toHaveLength(1);
      expect(usuarios[0].email).toBe('existente@mail.com');
    });

    it('no debe sobrescribir favoritos existentes', async () => {
      const favoritosPropios = [99, 100];
      escribir(STORAGE_KEYS.FAVORITOS('juan@mail.com'), favoritosPropios);

      const cargarSemillas = await getCargarSemillas();
      cargarSemillas();

      const favoritos = leer<number[]>(STORAGE_KEYS.FAVORITOS('juan@mail.com'), []);
      expect(favoritos).toEqual(favoritosPropios);
    });

    it('no debe sobrescribir noticias creadas existentes', async () => {
      const noticiaPropia: Noticia = {
        id: 999,
        titulo: 'Mi Noticia',
        categoria: 'Educación',
        imagen: 'https://ejemplo.com/img.jpg',
        descripcion: 'Desc',
        contenido: 'Contenido',
        fecha: '2026-01-01',
        autorEmail: 'test@mail.com',
        autorNombre: 'Test User',
      };
      escribir(STORAGE_KEYS.NOTICIAS_CREADAS, [noticiaPropia]);

      const cargarSemillas = await getCargarSemillas();
      cargarSemillas();

      const noticias = leer<Noticia[]>(STORAGE_KEYS.NOTICIAS_CREADAS, []);
      expect(noticias).toHaveLength(1);
      expect(noticias[0].id).toBe(999);
    });
  });

  describe('cargarSemillas - yaSembrado', () => {
    it('no debe volver a sembrar si ya se ejecutó', async () => {
      const cargarSemillas = await getCargarSemillas();
      cargarSemillas();
      const usuariosAntes = leer<Usuario[]>(STORAGE_KEYS.USUARIOS, []).length;

      cargarSemillas();
      const usuariosDespues = leer<Usuario[]>(STORAGE_KEYS.USUARIOS, []).length;

      expect(usuariosDespues).toBe(usuariosAntes);
    });
  });
});
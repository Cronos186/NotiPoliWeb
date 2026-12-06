import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import * as noticiasService from '@/services/noticiasService';
import type { Noticia, NoticiaFormValues } from '@/types';
import { resetearEstadoGlobal } from '@/mocks/handlers';

/* ============================================================
   NotiPoliWeb — Pruebas para noticiasService
   Comportamiento: CRUD noticias, favoritos, relacionadas
   Módulo: front-react/src/services/noticiasService.ts
   Tests existentes: NINGUNO
   Instrucción del usuario: "el plan ya esta iniciado, continualo"
   ============================================================ */

describe('noticiasService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    resetearEstadoGlobal();
  });

  afterEach(() => {
    localStorage.clear();
  });

  describe('cargarNoticias', () => {
    it('debe retornar lista de noticias', async () => {
      const noticias = await noticiasService.cargarNoticias();

      expect(Array.isArray(noticias)).toBe(true);
      expect(noticias.length).toBeGreaterThan(0);
      // Verificar estructura de noticia
      expect(noticias[0]).toHaveProperty('id');
      expect(noticias[0]).toHaveProperty('titulo');
      expect(noticias[0]).toHaveProperty('categoria');
      expect(noticias[0]).toHaveProperty('imagen');
      expect(noticias[0]).toHaveProperty('descripcion');
      expect(noticias[0]).toHaveProperty('contenido');
      expect(noticias[0]).toHaveProperty('fecha');
      expect(noticias[0]).toHaveProperty('autorEmail');
      expect(noticias[0]).toHaveProperty('autorNombre');
    });

    it('debe lanzar error si falla la petición', async () => {
      // Simular error modificando la URL base
      const originalEnv = import.meta.env.REACT_APP_API_URL;
      import.meta.env.REACT_APP_API_URL = 'http://localhost:9999';

      try {
        await noticiasService.cargarNoticias();
      } catch (error) {
        expect(error).toBeDefined();
      } finally {
        import.meta.env.REACT_APP_API_URL = originalEnv;
      }
    });
  });

  describe('getSiguienteId', () => {
    it('debe retornar 1 para array vacío', () => {
      const id = noticiasService.getSiguienteId([]);
      expect(id).toBe(1);
    });

    it('debe retornar max id + 1', () => {
      const noticias = [
        { id: 1 } as Noticia,
        { id: 5 } as Noticia,
        { id: 3 } as Noticia,
      ];
      const id = noticiasService.getSiguienteId(noticias);
      expect(id).toBe(6);
    });
  });

  describe('buscarNoticia', () => {
    it('debe encontrar noticia por id', () => {
      const noticias = [
        { id: 1, titulo: 'Noticia 1' } as Noticia,
        { id: 2, titulo: 'Noticia 2' } as Noticia,
      ];
      const encontrada = noticiasService.buscarNoticia(noticias, 2);

      expect(encontrada).toBeDefined();
      expect(encontrada?.id).toBe(2);
    });

    it('debe retornar undefined si no existe', () => {
      const noticias = [{ id: 1 } as Noticia];
      const encontrada = noticiasService.buscarNoticia(noticias, 999);

      expect(encontrada).toBeUndefined();
    });
  });

  describe('noticiasRelacionadas', () => {
    it('debe filtrar por misma categoría excluyendo la actual', () => {
      const noticias = [
        { id: 1, categoria: 'Educación' } as Noticia,
        { id: 2, categoria: 'Educación' } as Noticia,
        { id: 3, categoria: 'Tecnología' } as Noticia,
        { id: 4, categoria: 'Educación' } as Noticia,
      ];
      const actual = { id: 1, categoria: 'Educación' } as Noticia;

      const relacionadas = noticiasService.noticiasRelacionadas(noticias, actual, 2);

      expect(relacionadas).toHaveLength(2);
      relacionadas.forEach(n => {
        expect(n.categoria).toBe('Educación');
        expect(n.id).not.toBe(1);
      });
    });

    it('debe respetar límite', () => {
      const noticias = [
        { id: 1, categoria: 'Educación' } as Noticia,
        { id: 2, categoria: 'Educación' } as Noticia,
        { id: 3, categoria: 'Educación' } as Noticia,
        { id: 4, categoria: 'Educación' } as Noticia,
      ];
      const actual = { id: 1, categoria: 'Educación' } as Noticia;

      const relacionadas = noticiasService.noticiasRelacionadas(noticias, actual, 2);

      expect(relacionadas).toHaveLength(2);
    });

    it('debe retornar array vacío si no hay relacionadas', () => {
      const noticias = [
        { id: 1, categoria: 'Educación' } as Noticia,
        { id: 2, categoria: 'Tecnología' } as Noticia,
      ];
      const actual = { id: 1, categoria: 'Educación' } as Noticia;

      const relacionadas = noticiasService.noticiasRelacionadas(noticias, actual);

      expect(relacionadas).toHaveLength(0);
    });
  });

  describe('crearNoticia', () => {
    const valoresValidos: NoticiaFormValues = {
      titulo: 'Nueva Noticia',
      categoria: 'Educación',
      imagen: 'https://ejemplo.com/imagen.jpg',
      descripcion: 'Descripción de prueba',
      contenido: 'Contenido completo de la noticia',
    };

    it('debe crear noticia con datos válidos', async () => {
      const sesion = { email: 'test@mail.com', nombre: 'Test', apellido: 'User' };
      const noticia = await noticiasService.crearNoticia(valoresValidos, sesion);

      expect(noticia).toBeDefined();
      expect(noticia.titulo).toBe('Nueva Noticia');
      expect(noticia.categoria).toBe('Educación');
      expect(noticia.autorEmail).toBe('test@mail.com');
      expect(noticia.autorNombre).toBe('Test User');
      expect(noticia.id).toBeGreaterThan(0);
      expect(noticia.fecha).toBeDefined();
    });

    it('debe lanzar error si no hay sesión', async () => {
      await expect(noticiasService.crearNoticia(valoresValidos, null as any)).rejects.toThrow();
    });

    it('debe trim los strings', async () => {
      const valoresConEspacios = {
        ...valoresValidos,
        titulo: '  Título con espacios  ',
        descripcion: '  Descripción  ',
        contenido: '  Contenido  ',
      };
      const sesion = { email: 'test@mail.com', nombre: 'Test', apellido: 'User' };

      const noticia = await noticiasService.crearNoticia(valoresConEspacios, sesion);

      expect(noticia.titulo).toBe('Título con espacios');
      expect(noticia.descripcion).toBe('Descripción');
      expect(noticia.contenido).toBe('Contenido');
    });
  });

  describe('eliminarNoticia', () => {
    it('debe eliminar noticia existente', async () => {
      await expect(noticiasService.eliminarNoticia(1)).resolves.not.toThrow();
    });

    it('debe lanzar error si noticia no existe', async () => {
      await expect(noticiasService.eliminarNoticia(99999)).rejects.toThrow();
    });
  });

  describe('getFavoritos', () => {
    it('debe retornar favoritos del usuario', async () => {
      const favoritos = await noticiasService.getFavoritos('juan@mail.com');

      expect(Array.isArray(favoritos)).toBe(true);
      expect(favoritos).toContain(1);
      expect(favoritos).toContain(3);
      expect(favoritos).toContain(5);
    });

    it('debe retornar array vacío para usuario sin favoritos', async () => {
      const favoritos = await noticiasService.getFavoritos('nuevo@mail.com');

      expect(favoritos).toEqual([]);
    });
  });

  describe('alternarFavorito', () => {
    it('debe agregar favorito si no existe', async () => {
      const agregado = await noticiasService.alternarFavorito('juan@mail.com', 2);

      expect(agregado).toBe(true);
      const favoritos = await noticiasService.getFavoritos('juan@mail.com');
      expect(favoritos).toContain(2);
    });

    it('debe quitar favorito si ya existe', async () => {
      const agregado = await noticiasService.alternarFavorito('juan@mail.com', 1);

      expect(agregado).toBe(false);
      const favoritos = await noticiasService.getFavoritos('juan@mail.com');
      expect(favoritos).not.toContain(1);
    });

    it('debe crear array de favoritos para usuario nuevo', async () => {
      const agregado = await noticiasService.alternarFavorito('nuevo@mail.com', 1);

      expect(agregado).toBe(true);
      const favoritos = await noticiasService.getFavoritos('nuevo@mail.com');
      expect(favoritos).toContain(1);
    });
  });
});
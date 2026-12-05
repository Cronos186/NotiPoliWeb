import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import * as authService from '@/services/authService';
import { resetearEstadoGlobal } from '@/mocks/handlers';

/* ============================================================
   NotiPoliWeb — Pruebas para authService
   Comportamiento: registro, login, validación email único, gestión sesión
   Módulo: front-react/src/services/authService.ts
   Tests existentes: front-react/src/services/authService.test.ts
   Instrucción del usuario: "tengo algunos errores en los test automaticos de front-react"
   ============================================================ */

describe('authService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    resetearEstadoGlobal();
  });

  afterEach(() => {
    localStorage.clear();
  });

  describe('getUsuarios', () => {
    it('debe retornar lista de usuarios sin passwords', async () => {
      const usuarios = await authService.getUsuarios();

      expect(Array.isArray(usuarios)).toBe(true);
      expect(usuarios.length).toBeGreaterThan(0);
      // Verificar que no incluyen password
      usuarios.forEach(u => {
        expect(u).not.toHaveProperty('password');
      });
    });
  });

  describe('buscarUsuario', () => {
    it('debe encontrar usuario existente', async () => {
      const usuario = await authService.buscarUsuario('juan@mail.com');

      expect(usuario).toBeDefined();
      expect(usuario?.email).toBe('juan@mail.com');
      expect(usuario?.nombre).toBe('Juan');
    });

    it('debe retornar undefined para usuario inexistente', async () => {
      const usuario = await authService.buscarUsuario('noexiste@mail.com');

      expect(usuario).toBeUndefined();
    });

    it('debe manejar email con encoding', async () => {
      const usuario = await authService.buscarUsuario('juan%40mail.com');

      expect(usuario).toBeDefined();
      expect(usuario?.email).toBe('juan@mail.com');
    });
  });

  describe('validarCorreoUnico', () => {
    it('debe retornar error si email ya existe', async () => {
      const error = await authService.validarCorreoUnico('juan@mail.com');

      expect(error).toBe('Ya existe una cuenta con este correo.');
    });

    it('debe retornar vacío si email es único', async () => {
      const error = await authService.validarCorreoUnico('nuevo@mail.com');

      expect(error).toBe('');
    });

    it('debe retornar error de formato si email inválido', async () => {
      const error = await authService.validarCorreoUnico('email-invalido');

      expect(error).toContain('correo');
    });
  });

  describe('getSesion / setSesion / limpiarSesion', () => {
    it('debe retornar null si no hay sesión', () => {
      const sesion = authService.getSesion();
      expect(sesion).toBeNull();
    });

    it('debe guardar y recuperar sesión', () => {
      const sesion = { email: 'test@mail.com', nombre: 'Test', apellido: 'User' };
      authService.setSesion(sesion);

      const recuperada = authService.getSesion();
      expect(recuperada).toEqual(sesion);
    });

    it('debe limpiar sesión', () => {
      authService.setSesion({ email: 'test@mail.com', nombre: 'Test' });
      authService.limpiarSesion();

      const sesion = authService.getSesion();
      expect(sesion).toBeNull();
    });
  });

  describe('iniciarSesion', () => {
    it('debe retornar error si correo inválido', async () => {
      const resultado = await authService.iniciarSesion('email-invalido', '123456');

      expect(resultado.ok).toBe(false);
      expect(resultado.error).toContain('correo');
    });

    it('debe retornar error si contraseña vacía', async () => {
      const resultado = await authService.iniciarSesion('juan@mail.com', '');

      expect(resultado.ok).toBe(false);
      expect(resultado.error).toContain('contraseña');
    });

    it('debe retornar error si usuario no existe', async () => {
      const resultado = await authService.iniciarSesion('noexiste@mail.com', '123456');

      expect(resultado.ok).toBe(false);
      expect(resultado.error).toBe('No existe una cuenta con ese correo.');
    });

    it('debe retornar error si contraseña incorrecta', async () => {
      const resultado = await authService.iniciarSesion('juan@mail.com', 'wrongpass');

      expect(resultado.ok).toBe(false);
      expect(resultado.error).toBe('Contraseña incorrecta. Inténtalo de nuevo.');
    });

    it('debe iniciar sesión correctamente y guardar sesión', async () => {
      const resultado = await authService.iniciarSesion('juan@mail.com', '123456');

      expect(resultado.ok).toBe(true);
      expect(resultado.sesion).toBeDefined();
      expect(resultado.sesion?.email).toBe('juan@mail.com');
      expect(resultado.sesion?.nombre).toBe('Juan');

      // Verificar que se guardó en localStorage
      const guardada = authService.getSesion();
      expect(guardada).toEqual(resultado.sesion);
    });
  });

  describe('registrarUsuario', () => {
    const datosValidos = {
      nombre: 'Nuevo',
      apellido: 'Usuario',
      correo: 'nuevo@mail.com',
      password: '123456',
      password2: '123456',
      terminos: true,
    };

    it('debe retornar error si nombre vacío', async () => {
      const resultado = await authService.registrarUsuario({ ...datosValidos, nombre: '' });

      expect(resultado.ok).toBe(false);
      expect(resultado.error).toContain('nombre');
    });

    it('debe retornar error si apellido vacío', async () => {
      const resultado = await authService.registrarUsuario({ ...datosValidos, apellido: '' });

      expect(resultado.ok).toBe(false);
      expect(resultado.error).toContain('apellido');
    });

    it('debe retornar error si email ya existe', async () => {
      const resultado = await authService.registrarUsuario({ ...datosValidos, correo: 'juan@mail.com' });

      expect(resultado.ok).toBe(false);
      expect(resultado.error).toBe('Ya existe una cuenta con este correo.');
    });

    it('debe retornar error si password muy corta', async () => {
      const resultado = await authService.registrarUsuario({ ...datosValidos, password: '123', password2: '123' });

      expect(resultado.ok).toBe(false);
      expect(resultado.error).toContain('contraseña');
    });

    it('debe retornar error si passwords no coinciden', async () => {
      const resultado = await authService.registrarUsuario({ ...datosValidos, password2: 'otra' });

      expect(resultado.ok).toBe(false);
      expect(resultado.error).toContain('coinciden');
    });

    it('debe retornar error si no acepta términos', async () => {
      const resultado = await authService.registrarUsuario({ ...datosValidos, terminos: false });

      expect(resultado.ok).toBe(false);
      expect(resultado.error).toContain('términos');
    });

    it('debe registrar usuario correctamente', async () => {
      const resultado = await authService.registrarUsuario(datosValidos);

      expect(resultado.ok).toBe(true);
      expect(resultado.sesion).toBeDefined();
      expect(resultado.sesion?.email).toBe('nuevo@mail.com');
      expect(resultado.sesion?.nombre).toBe('Nuevo');

      // Verificar que se guardó sesión
      const guardada = authService.getSesion();
      expect(guardada).toEqual(resultado.sesion);
    });
  });

  describe('nombreCompleto', () => {
    it('debe retornar nombre completo con apellido', () => {
      const nombre = authService.nombreCompleto({ email: 'test@mail.com', nombre: 'Juan', apellido: 'Pérez' });
      expect(nombre).toBe('Juan Pérez');
    });

    it('debe retornar solo nombre si no hay apellido', () => {
      const nombre = authService.nombreCompleto({ email: 'test@mail.com', nombre: 'Juan' });
      expect(nombre).toBe('Juan');
    });

    it('debe retornar string vacío si sesión null', () => {
      const nombre = authService.nombreCompleto(null);
      expect(nombre).toBe('');
    });
  });
});
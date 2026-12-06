import { describe, it, expect } from 'vitest';
import {
  validarCorreo,
  validarPassword,
  validarNombre,
  validarApellido,
  validarConfirmacionPassword,
  validarTerminos,
  validarTitulo,
  validarCategoria,
  validarImagen,
  validarDescripcion,
  validarContenido,
  validarMensaje,
} from '@/utils/validaciones';

/* ============================================================
   NotiPoliWeb — Pruebas para validaciones
   Comportamiento: todas las funciones de validación de formularios
   Módulo: front-react/src/utils/validaciones.ts
   Tests existentes: NINGUNO
   Instrucción del usuario: "el plan ya esta iniciado, continualo"
   ============================================================ */

describe('validarCorreo', () => {
  it('debe retornar error si vacío', () => {
    expect(validarCorreo('')).toBe('El correo es obligatorio.');
    expect(validarCorreo('   ')).toBe('El correo es obligatorio.');
  });

  it('debe retornar error si formato inválido', () => {
    expect(validarCorreo('email')).toBe('Ingresa un correo válido.');
    expect(validarCorreo('email@')).toBe('Ingresa un correo válido.');
    expect(validarCorreo('@dominio.com')).toBe('Ingresa un correo válido.');
    expect(validarCorreo('email@dominio')).toBe('Ingresa un correo válido.');
  });

  it('debe retornar vacío si válido', () => {
    expect(validarCorreo('test@mail.com')).toBe('');
    expect(validarCorreo('  test@mail.com  ')).toBe('');
    expect(validarCorreo('usuario.nombre@dominio.co')).toBe('');
  });
});

describe('validarPassword', () => {
  it('debe retornar error si vacío', () => {
    expect(validarPassword('')).toBe('La contraseña es obligatoria.');
  });

  it('debe retornar error si menor a 6 caracteres', () => {
    expect(validarPassword('12345')).toBe('La contraseña debe tener al menos 6 caracteres.');
    expect(validarPassword('1')).toBe('La contraseña debe tener al menos 6 caracteres.');
  });

  it('debe retornar vacío si 6 o más caracteres', () => {
    expect(validarPassword('123456')).toBe('');
    expect(validarPassword('password123')).toBe('');
  });
});

describe('validarNombre', () => {
  it('debe retornar error si vacío', () => {
    expect(validarNombre('')).toBe('El nombre es obligatorio.');
    expect(validarNombre('   ')).toBe('El nombre es obligatorio.');
  });

  it('debe retornar error si menor a mínimo (default 2)', () => {
    expect(validarNombre('a')).toBe('El nombre debe tener al menos 2 caracteres.');
  });

  it('debe respetar mínimo personalizado', () => {
    expect(validarNombre('ab', 3)).toBe('El nombre debe tener al menos 3 caracteres.');
    expect(validarNombre('abc', 3)).toBe('');
  });

  it('debe retornar vacío si válido', () => {
    expect(validarNombre('Juan')).toBe('');
    expect(validarNombre('  Juan  ')).toBe('');
  });
});

describe('validarApellido', () => {
  it('debe retornar error si vacío', () => {
    expect(validarApellido('')).toBe('El apellido es obligatorio.');
    expect(validarApellido('   ')).toBe('El apellido es obligatorio.');
  });

  it('debe retornar error si menor a 2 caracteres', () => {
    expect(validarApellido('a')).toBe('El apellido debe tener al menos 2 caracteres.');
  });

  it('debe retornar vacío si válido', () => {
    expect(validarApellido('Pérez')).toBe('');
    expect(validarApellido('  Pérez  ')).toBe('');
  });
});

describe('validarConfirmacionPassword', () => {
  it('debe retornar error si vacío', () => {
    expect(validarConfirmacionPassword('', '123456')).toBe('Debes confirmar la contraseña.');
  });

  it('debe retornar error si no coinciden', () => {
    expect(validarConfirmacionPassword('otra', '123456')).toBe('Las contraseñas no coinciden.');
  });

  it('debe retornar vacío si coinciden', () => {
    expect(validarConfirmacionPassword('123456', '123456')).toBe('');
  });
});

describe('validarTerminos', () => {
  it('debe retornar error si false', () => {
    expect(validarTerminos(false)).toBe('Debes aceptar los términos y condiciones.');
  });

  it('debe retornar vacío si true', () => {
    expect(validarTerminos(true)).toBe('');
  });
});

describe('validarTitulo', () => {
  it('debe retornar error si vacío', () => {
    expect(validarTitulo('')).toBe('El título es obligatorio.');
    expect(validarTitulo('   ')).toBe('El título es obligatorio.');
  });

  it('debe retornar error si menor a 5 caracteres', () => {
    expect(validarTitulo('Tit')).toBe('El título debe tener al menos 5 caracteres.');
  });

  it('debe retornar vacío si válido', () => {
    expect(validarTitulo('Título válido')).toBe('');
    expect(validarTitulo('  Título  ')).toBe('');
  });
});

describe('validarCategoria', () => {
  it('debe retornar error si vacío', () => {
    expect(validarCategoria('')).toBe('Debes seleccionar una categoría.');
    expect(validarCategoria(null as any)).toBe('Debes seleccionar una categoría.');
    expect(validarCategoria(undefined as any)).toBe('Debes seleccionar una categoría.');
  });

  it('debe retornar vacío si válido', () => {
    expect(validarCategoria('Educación')).toBe('');
    expect(validarCategoria('Tecnología')).toBe('');
  });
});

describe('validarImagen', () => {
  it('debe retornar error si vacío', () => {
    expect(validarImagen('')).toBe('La URL de la imagen es obligatoria.');
    expect(validarImagen('   ')).toBe('La URL de la imagen es obligatoria.');
  });

  it('debe retornar error si URL inválida', () => {
    expect(validarImagen('no-es-url')).toBe('Ingresa una URL válida (ej: https://...).');
    // String que no es URL válida (contiene espacio en medio)
    expect(validarImagen('http:// ejemplo.com')).toBe('Ingresa una URL válida (ej: https://...).');
  });

  it('debe retornar vacío si URL válida', () => {
    expect(validarImagen('https://ejemplo.com/imagen.jpg')).toBe('');
    expect(validarImagen('http://ejemplo.com/imagen.png')).toBe('');
    expect(validarImagen('  https://ejemplo.com/imagen.jpg  ')).toBe('');
    // ftp:// es técnicamente válido
    expect(validarImagen('ftp://ejemplo.com/imagen.jpg')).toBe('');
  });
});

describe('validarDescripcion', () => {
  it('debe retornar error si vacío', () => {
    expect(validarDescripcion('')).toBe('La descripción es obligatoria.');
    expect(validarDescripcion('   ')).toBe('La descripción es obligatoria.');
  });

  it('debe retornar error si menor a 10 caracteres', () => {
    expect(validarDescripcion('Corta')).toBe('La descripción debe tener al menos 10 caracteres.');
  });

  it('debe retornar error si mayor a 150 caracteres', () => {
    const largo = 'a'.repeat(151);
    expect(validarDescripcion(largo)).toBe('La descripción no puede superar los 150 caracteres.');
  });

  it('debe retornar vacío si válida', () => {
    expect(validarDescripcion('Descripción válida con suficiente longitud')).toBe('');
    expect(validarDescripcion('  Descripción válida  ')).toBe('');
  });

  it('debe aceptar exactamente 10 caracteres', () => {
    expect(validarDescripcion('1234567890')).toBe('');
  });

  it('debe aceptar exactamente 150 caracteres', () => {
    expect(validarDescripcion('a'.repeat(150))).toBe('');
  });
});

describe('validarContenido', () => {
  it('debe retornar error si vacío', () => {
    expect(validarContenido('')).toBe('El contenido es obligatorio.');
    expect(validarContenido('   ')).toBe('El contenido es obligatorio.');
  });

  it('debe retornar error si menor a 30 caracteres', () => {
    expect(validarContenido('Contenido corto')).toBe('El contenido debe tener al menos 30 caracteres.');
  });

  it('debe retornar vacío si válido', () => {
    // String > 30 caracteres después de trim
    expect(validarContenido('Contenido valido con mas de treinta caracteres')).toBe('');
    // String con padding pero contenido > 30 chars después de trim
    expect(validarContenido('  Contenido valido con mas de treinta caracteres  ')).toBe('');
  });

  it('debe aceptar exactamente 30 caracteres', () => {
    expect(validarContenido('a'.repeat(30))).toBe('');
  });
});

describe('validarMensaje', () => {
  it('debe retornar error si vacío', () => {
    expect(validarMensaje('')).toBe('El mensaje es obligatorio.');
    expect(validarMensaje('   ')).toBe('El mensaje es obligatorio.');
  });

  it('debe retornar error si menor a 10 caracteres', () => {
    expect(validarMensaje('Corto')).toBe('El mensaje debe tener al menos 10 caracteres.');
  });

  it('debe retornar vacío si válido', () => {
    expect(validarMensaje('Mensaje válido con suficiente longitud')).toBe('');
    expect(validarMensaje('  Mensaje válido  ')).toBe('');
  });

  it('debe aceptar exactamente 10 caracteres', () => {
    expect(validarMensaje('1234567890')).toBe('');
  });
});
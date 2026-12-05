import { http, HttpResponse } from 'msw';
import type { Noticia, Categoria, Usuario, MensajeContacto } from '@/types';

/**
 * Fábrica de estado para tests aislados.
 * Cada test puede obtener una instancia fresca llamando a crearEstadoInicial().
 */
function crearEstadoInicial() {
  // Datos semilla para pruebas - usar los mismos datos que seed
  const noticiasSeed: Noticia[] = [
    {
      id: 1,
      titulo: 'Innovación Educativa',
      categoria: 'Educación' as Categoria,
      imagen: 'https://picsum.photos/400/200?random=1',
      descripcion: 'Nuevas metodologías transforman el aula.',
      contenido: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
      fecha: '2026-08-10',
      autorEmail: 'juan@mail.com',
      autorNombre: 'Juan Pérez',
    },
    {
      id: 2,
      titulo: 'Turismo Sostenible',
      categoria: 'Turismo' as Categoria,
      imagen: 'https://picsum.photos/400/200?random=2',
      descripcion: 'Descubre destinos responsables.',
      contenido: 'Lorem ipsum dolor sit amet...',
      fecha: '2026-08-08',
      autorEmail: 'maria@mail.com',
      autorNombre: 'María González',
    },
    {
      id: 3,
      titulo: 'Tecnología 2026',
      categoria: 'Tecnología' as Categoria,
      imagen: 'https://picsum.photos/400/200?random=3',
      descripcion: 'Avances que marcarán el año.',
      contenido: 'Lorem ipsum dolor sit amet...',
      fecha: '2026-08-05',
      autorEmail: 'carlos@mail.com',
      autorNombre: 'Carlos Ruiz',
    },
    {
      id: 4,
      titulo: 'Comercio Local',
      categoria: 'Comercial' as Categoria,
      imagen: 'https://picsum.photos/400/200?random=4',
      descripcion: 'Emprendimientos que crecen en la región.',
      contenido: 'Lorem ipsum dolor sit amet...',
      fecha: '2026-08-03',
      autorEmail: 'ana@mail.com',
      autorNombre: 'Ana Torres',
    },
    {
      id: 5,
      titulo: 'Aulas Digitales',
      categoria: 'Educación' as Categoria,
      imagen: 'https://picsum.photos/400/200?random=5',
      descripcion: 'La tecnología llega a las escuelas rurales.',
      contenido: 'Lorem ipsum dolor sit amet...',
      fecha: '2026-08-01',
      autorEmail: 'juan@mail.com',
      autorNombre: 'Juan Pérez',
    },
    {
      id: 6,
      titulo: 'Rutas Ecoturísticas',
      categoria: 'Turismo' as Categoria,
      imagen: 'https://picsum.photos/400/200?random=6',
      descripcion: 'Nuevos senderos para los amantes de la naturaleza.',
      contenido: 'Lorem ipsum dolor sit amet...',
      fecha: '2026-07-28',
      autorEmail: 'maria@mail.com',
      autorNombre: 'María González',
    },
    {
      id: 7,
      titulo: 'Inteligencia Artificial',
      categoria: 'Tecnología' as Categoria,
      imagen: 'https://picsum.photos/400/200?random=7',
      descripcion: 'Cómo la IA transforma la vida cotidiana.',
      contenido: 'Lorem ipsum dolor sit amet...',
      fecha: '2026-07-25',
      autorEmail: 'carlos@mail.com',
      autorNombre: 'Carlos Ruiz',
    },
    {
      id: 8,
      titulo: 'Mercado Artesanal',
      categoria: 'Comercial' as Categoria,
      imagen: 'https://picsum.photos/400/200?random=8',
      descripcion: 'Productos únicos de artesanos locales.',
      contenido: 'Lorem ipsum dolor sit amet...',
      fecha: '2026-07-20',
      autorEmail: 'ana@mail.com',
      autorNombre: 'Ana Torres',
    },
    {
      id: 9,
      titulo: 'Educación Financiera',
      categoria: 'Educación' as Categoria,
      imagen: 'https://picsum.photos/400/200?random=9',
      descripcion: 'Aprende a manejar tu dinero.',
      contenido: 'Lorem ipsum dolor sit amet...',
      fecha: '2026-07-15',
      autorEmail: 'juan@mail.com',
      autorNombre: 'Juan Pérez',
    },
    {
      id: 10,
      titulo: 'Playas Paradisíacas',
      categoria: 'Turismo' as Categoria,
      imagen: 'https://picsum.photos/400/200?random=10',
      descripcion: 'Los mejores destinos de sol y playa.',
      contenido: 'Lorem ipsum dolor sit amet...',
      fecha: '2026-07-10',
      autorEmail: 'maria@mail.com',
      autorNombre: 'María González',
    },
    {
      id: 101,
      titulo: 'Nueva noticia de prueba',
      categoria: 'Educación' as Categoria,
      imagen: 'https://picsum.photos/400/200?random=101',
      descripcion: 'Descripción de prueba',
      contenido: 'Contenido de prueba',
      fecha: '2026-08-20',
      autorEmail: 'juan@mail.com',
      autorNombre: 'Juan Pérez',
    },
  ];

  const usuariosSeed: Usuario[] = [
    { email: 'juan@mail.com', nombre: 'Juan', apellido: 'Pérez', password: '123456', fechaRegistro: '2025-01-01T00:00:00.000Z' },
    { email: 'maria@mail.com', nombre: 'María', apellido: 'González', password: '123456', fechaRegistro: '2025-01-02T00:00:00.000Z' },
    { email: 'carlos@mail.com', nombre: 'Carlos', apellido: 'Ruiz', password: '123456', fechaRegistro: '2025-01-03T00:00:00.000Z' },
    { email: 'ana@mail.com', nombre: 'Ana', apellido: 'Torres', password: '123456', fechaRegistro: '2025-01-04T00:00:00.000Z' },
  ];

  const usuariosFavoritos: Record<string, number[]> = {
    'juan@mail.com': [1, 3, 5],
    'maria@mail.com': [2, 6],
    'carlos@mail.com': [7],
    'ana@mail.com': [4, 8],
  };

  const mensajesContacto: MensajeContacto[] = [];

  return {
    noticiasSeed,
    usuariosSeed,
    usuariosFavoritos,
    mensajesContacto,
  };
}

const API_BASE = 'http://localhost:3000';

// Estado global (para compatibilidad, pero se recomienda usar la fábrica)
const estadoGlobal = crearEstadoInicial();

/**
 * Resetea el estado global a valores iniciales.
 * Útil para tests que necesitan limpieza manual entre tests.
 */
export function resetearEstadoGlobal() {
  const nuevoEstado = crearEstadoInicial();
  estadoGlobal.noticiasSeed.length = 0;
  estadoGlobal.noticiasSeed.push(...nuevoEstado.noticiasSeed);
  estadoGlobal.usuariosSeed.length = 0;
  estadoGlobal.usuariosSeed.push(...nuevoEstado.usuariosSeed);
  Object.keys(estadoGlobal.usuariosFavoritos).forEach(key => delete estadoGlobal.usuariosFavoritos[key]);
  Object.assign(estadoGlobal.usuariosFavoritos, nuevoEstado.usuariosFavoritos);
  estadoGlobal.mensajesContacto.length = 0;
  estadoGlobal.mensajesContacto.push(...nuevoEstado.mensajesContacto);
}

// Handlers MSW - Usan la misma URL base que los servicios (REACT_APP_API_URL)
export const handlers = [
  // GET /noticias - Listar noticias
  http.get(`${API_BASE}/noticias`, () => {
    return HttpResponse.json(estadoGlobal.noticiasSeed);
  }),

  // GET /noticias/:id - Obtener noticia por ID
  http.get(`${API_BASE}/noticias/:id`, ({ params }) => {
    const id = Number(params.id);
    const noticia = estadoGlobal.noticiasSeed.find(n => n.id === id);
    if (!noticia) {
      return new HttpResponse(null, { status: 404 });
    }
    return HttpResponse.json(noticia);
  }),

  // POST /noticias - Crear noticia
  http.post(`${API_BASE}/noticias`, async ({ request }) => {
    const body = await request.json() as Omit<Noticia, 'id'>;
    const nuevaNoticia: Noticia = {
      ...body,
      id: Math.max(...estadoGlobal.noticiasSeed.map(n => n.id)) + 1,
    };
    estadoGlobal.noticiasSeed.push(nuevaNoticia);
    return HttpResponse.json(nuevaNoticia, { status: 201 });
  }),

  // DELETE /noticias/:id - Eliminar noticia
  http.delete(`${API_BASE}/noticias/:id`, ({ params }) => {
    const id = Number(params.id);
    const index = estadoGlobal.noticiasSeed.findIndex(n => n.id === id);
    if (index === -1) {
      return new HttpResponse(null, { status: 404 });
    }
    estadoGlobal.noticiasSeed.splice(index, 1);
    return new HttpResponse(null, { status: 204 });
  }),

  // GET /usuarios - Listar usuarios
  http.get(`${API_BASE}/usuarios`, () => {
    return HttpResponse.json(estadoGlobal.usuariosSeed.map(({ password, ...u }) => u));
  }),

  // GET /usuarios/:email - Obtener usuario por email (maneja encoding)
  http.get(`${API_BASE}/usuarios/:email`, ({ params }) => {
    const email = decodeURIComponent(params.email as string);
    const usuario = estadoGlobal.usuariosSeed.find(u => u.email === email);
    if (!usuario) {
      return new HttpResponse(null, { status: 404 });
    }
    return HttpResponse.json(usuario);
  }),

  // POST /usuarios - Crear usuario
  http.post(`${API_BASE}/usuarios`, async ({ request }) => {
    const body = await request.json() as Usuario;
    estadoGlobal.usuariosSeed.push(body);
    const sesion = { email: body.email, nombre: body.nombre, apellido: body.apellido };
    return HttpResponse.json({ ok: true, sesion }, { status: 201 });
  }),

  // GET /usuarios/:email/favoritos - Obtener favoritos
  http.get(`${API_BASE}/usuarios/:email/favoritos`, ({ params }) => {
    const email = decodeURIComponent(params.email as string);
    const favoritos = estadoGlobal.usuariosFavoritos[email] || [];
    return HttpResponse.json([...favoritos]); // Retornar copia para evitar mutaciones
  }),

  // POST /usuarios/:email/favoritos/:id - Agregar favorito
  http.post(`${API_BASE}/usuarios/:email/favoritos/:id`, ({ params }) => {
    const email = decodeURIComponent(params.email as string);
    const id = Number(params.id);
    if (!estadoGlobal.usuariosFavoritos[email]) {
      estadoGlobal.usuariosFavoritos[email] = [];
    }
    const agregado = !estadoGlobal.usuariosFavoritos[email].includes(id);
    if (agregado) {
      estadoGlobal.usuariosFavoritos[email].push(id);
    }
    return HttpResponse.json(agregado);
  }),

  // DELETE /usuarios/:email/favoritos/:id - Quitar favorito
  http.delete(`${API_BASE}/usuarios/:email/favoritos/:id`, ({ params }) => {
    const email = decodeURIComponent(params.email as string);
    const id = Number(params.id);
    if (estadoGlobal.usuariosFavoritos[email]) {
      estadoGlobal.usuariosFavoritos[email] = estadoGlobal.usuariosFavoritos[email].filter(fav => fav !== id);
    }
    return HttpResponse.json(false);
  }),

  // POST /contacto - Guardar mensaje de contacto
  http.post(`${API_BASE}/contacto`, async ({ request }) => {
    const body = await request.json() as MensajeContacto;
    estadoGlobal.mensajesContacto.push(body);
    return HttpResponse.json({ success: true }, { status: 201 });
  }),

  // GET /contacto - Obtener mensajes de contacto
  http.get(`${API_BASE}/contacto`, () => {
    return HttpResponse.json(estadoGlobal.mensajesContacto);
  }),

  // POST /auth/login - Login mock
  http.post(`${API_BASE}/auth/login`, async ({ request }) => {
    const body = await request.json() as { email: string; password: string };
    const usuario = estadoGlobal.usuariosSeed.find(u => u.email === body.email && u.password === body.password);

    if (!usuario) {
      return new HttpResponse(JSON.stringify({ error: 'Credenciales inválidas' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const { password, ...userWithoutPassword } = usuario;
    return HttpResponse.json(userWithoutPassword);
  }),
];
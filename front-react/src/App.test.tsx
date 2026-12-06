import { render, screen, within, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import App from '@/App';
import { STORAGE_KEYS } from '@/services/storage';
import { cargarSemillas } from '@/services/seeds';

/* ============================================================
   NotiPoliWeb — Pruebas de humo de la migración a React
   Verifican el enrutado, las vistas principales, la protección de
   rutas y la paginación, siguiendo los wireframes de la Entrega 1.
   ============================================================ */

/** Coloca el navegador simulado en una ruta antes de montar la app. */
function irA(ruta: string) {
  window.history.pushState({}, '', ruta);
}

/** Simula una sesión ya iniciada, como la que deja el login. */
function iniciarSesionPrueba(email: string, nombre: string, apellido: string) {
  localStorage.setItem(STORAGE_KEYS.SESION, JSON.stringify({ email, nombre, apellido }));
}

beforeAll(() => {
  localStorage.clear();
  cargarSemillas();
});

// Las pruebas de rutas públicas no deben heredar una sesión previa.
afterEach(() => {
  localStorage.removeItem(STORAGE_KEYS.SESION);
});

describe('Rutas y vistas principales', () => {
  it('renderiza el inicio con las tres noticias destacadas', async () => {
    irA('/');
    render(<App />);

    expect(
      screen.getByRole('heading', { level: 1, name: /Bienvenido a NotiPoliWeb/i }),
    ).toBeInTheDocument();

    expect(screen.getByRole('heading', { name: /Noticias Destacadas/i })).toBeInTheDocument();
    // Links "Ver más" en NoticiaCard tienen data-testid="ver-mas"
    // Esperar a que las noticias se carguen desde la API (async en NoticiasContext)
    await waitFor(() => {
      expect(screen.getAllByTestId('ver-mas')).toHaveLength(3);
    });
  });

  it('redirige a iniciar sesión al abrir favoritos sin sesión', () => {
    irA('/favoritos');
    render(<App />);

    expect(screen.getByRole('heading', { level: 1, name: /Mi cuenta/i })).toBeInTheDocument();
    expect(screen.getByText(/Inicia sesión para ver tus favoritos/i)).toBeInTheDocument();
  });

  it('muestra el detalle con sus noticias relacionadas', async () => {
    irA('/noticias/1');
    render(<App />);

    // Esperar a que cargue la noticia (no el estado vacío)
    await waitFor(() => {
      // Verificar que NO está el estado de "no existe"
      expect(screen.queryByText(/La noticia que buscas no existe/i)).not.toBeInTheDocument();
    });

    // Buscar heading con el título de la noticia
    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
    }, { timeout: 5000 });
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Noticias Relacionadas/i })).toBeInTheDocument();
    }, { timeout: 5000 });
    // Innovación Educativa (1) es de Educación: relacionadas = ids 5 y 101.
    // Verificar que la sección de noticias relacionadas tiene contenido (cards con títulos)
    await waitFor(() => {
      // Las noticias relacionadas de Educación son: "Aulas Digitales" (id 5) y "Nueva noticia de prueba" (id 101)
      expect(screen.getByText(/Aulas Digitales/i)).toBeInTheDocument();
      expect(screen.getByText(/Nueva noticia de prueba/i)).toBeInTheDocument();
    }, { timeout: 5000 });
  });

  it('la página 404 aparece en una ruta desconocida', () => {
    irA('/ruta-que-no-existe');
    render(<App />);

    expect(screen.getByRole('heading', { name: /Página no encontrada/i })).toBeInTheDocument();
  });
});

/* ============================================================
   Paginación: evita que los listados crezcan sin control
   ============================================================ */

describe('Paginación', () => {
  it('pagina el listado de noticias de 6 en 6', async () => {
    const usuario = userEvent.setup();
    irA('/noticias');
    render(<App />);

    // Esperar a que las noticias se carguen
    await waitFor(() => {
      expect(screen.getAllByRole('link', { name: /Ver más/ })).toHaveLength(6);
    }, { timeout: 5000 });

    // MUI Pagination usa botones con aria-label "Ir a la página X"
    await usuario.click(screen.getByLabelText('Ir a la página 2'));

    // Con 11 noticias (1-10 + 101), página 1 tiene 6, página 2 tiene 5
    await waitFor(() => {
      expect(screen.getAllByRole('link', { name: /Ver más/ })).toHaveLength(5);
    }, { timeout: 5000 });
  });

  it('vuelve a la primera página al cambiar de categoría', async () => {
    const usuario = userEvent.setup();
    irA('/noticias');
    render(<App />);

    await waitFor(() => {
      expect(screen.getAllByRole('link', { name: /Ver más/ })).toHaveLength(6);
    }, { timeout: 5000 });

    await usuario.click(screen.getByLabelText('Ir a la página 2'));
    await waitFor(() => {
      expect(screen.getByText(/Página 2 de 2/i)).toBeInTheDocument();
    }, { timeout: 5000 });

    // El filtro usa etiqueta "Educativas" pero el valor es "Educación"
    await usuario.click(screen.getByRole('button', { name: /Educativas/i }));
    // Educación tiene 4 noticias (ids 1, 5, 9, 101): una sola página, sin paginador.
    await waitFor(() => {
      expect(screen.queryByText(/Página 2 de/i)).not.toBeInTheDocument();
    }, { timeout: 5000 });
    // Con 4 noticias de educación y pageSize 6, deberían aparecer 4
    await waitFor(() => {
      expect(screen.getAllByRole('link', { name: /Ver más/ })).toHaveLength(4);
    }, { timeout: 5000 });
  });

  it('pagina el listado de comunidad del CRUD de 5 en 5', async () => {
    const usuario = userEvent.setup();
    iniciarSesionPrueba('juan@mail.com', 'Juan', 'Pérez');
    irA('/gestionar-noticias');
    render(<App />);

    // Flujo C: las noticias ajenas (7) se bloquean; se ven 5 por página.
    // El botón "Bloqueado" es un Button (no menuitem)
    await waitFor(() => {
      expect(screen.getAllByRole('button', { name: /Bloqueado/i })).toHaveLength(5);
    }, { timeout: 5000 });

    await usuario.click(screen.getByLabelText('Ir a la página 2'));

    await waitFor(() => {
      expect(screen.getAllByRole('button', { name: /Bloqueado/i })).toHaveLength(2);
    }, { timeout: 5000 });
  });
});

/* ============================================================
   Contacto: formulario con el diseño de tarjeta del resto de vistas
   ============================================================ */

describe('Contacto', () => {
  it('muestra el formulario de contacto sin la caja de acceso', () => {
    irA('/contacto');
    render(<App />);

    expect(screen.getByRole('heading', { level: 1, name: /Contáctanos/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/Nombre/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Mensaje/i)).toBeInTheDocument();

    // La tarjeta "Mi cuenta" no debe aparecer en esta vista.
    expect(screen.queryByRole('heading', { name: /Mi cuenta/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('tab', { name: /Iniciar sesión/i })).not.toBeInTheDocument();
  });
});

/* ============================================================
   Autenticación: la tarjeta compartida por Login, Registro y Contacto
   ============================================================ */

describe('Autenticación', () => {
  it('permite iniciar sesión desde el formulario y redirige a favoritos', async () => {
    const usuario = userEvent.setup();
    irA('/login');
    render(<App />);

    await usuario.type(screen.getByLabelText(/Correo electrónico/i), 'juan@mail.com');
    await usuario.type(screen.getByLabelText(/^Contraseña/i), '123456');
    // El botón de login es un Button type="submit", no un menuitem
    await usuario.click(screen.getByRole('button', { name: /Iniciar sesión/i }));

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1, name: /Mis Favoritos/i })).toBeInTheDocument();
    });
    expect(screen.getByText(/3 noticias guardadas por Juan/i)).toBeInTheDocument();
  });

  it('cambia entre las pestañas de la tarjeta sin salir de la página', async () => {
    const usuario = userEvent.setup();
    irA('/login');
    render(<App />);

    await usuario.click(screen.getByRole('tab', { name: /Registrarse/i }));

    expect(screen.getByLabelText(/Apellido/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Confirmar contraseña/i)).toBeInTheDocument();
  });
});

/* ============================================================
   Vista unificada de gestión de noticias
   El wireframe 08 concentra los tres bloques en una sola pantalla.
   ============================================================ */

describe('Vista unificada de noticias', () => {
  it('reúne creación, mis noticias y comunidad en una sola pantalla', async () => {
    iniciarSesionPrueba('juan@mail.com', 'Juan', 'Pérez');
    irA('/gestionar-noticias');
    render(<App />);

    // Headings principales en GestionarNoticiasPage
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Gestionar Noticias/i })).toBeInTheDocument();
    });
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Crear nueva noticia/i })).toBeInTheDocument();
    });
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Mis Noticias/i })).toBeInTheDocument();
    });
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Otras Noticias de la comunidad/i })).toBeInTheDocument();
    });

    // Juan es autor de las noticias 1, 5, 101, 102: las 4 tienen acción de borrado.
    await waitFor(() => {
      expect(screen.getAllByRole('button', { name: /Eliminar/ })).toHaveLength(4);
    });
  });

  it('redirige la antigua ruta /mis-noticias a la vista unificada', async () => {
    iniciarSesionPrueba('juan@mail.com', 'Juan', 'Pérez');
    irA('/mis-noticias');
    render(<App />);

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Gestionar Noticias/i })).toBeInTheDocument();
    });
  });

  it('el menú privado ya no ofrece dos destinos para lo mismo', async () => {
    const usuario = userEvent.setup();
    iniciarSesionPrueba('juan@mail.com', 'Juan', 'Pérez');
    irA('/');
    render(<App />);

    await usuario.click(screen.getByRole('button', { name: 'Juan' }));
    const menu = screen.getByRole('menu');

    await waitFor(() => {
      expect(
        within(menu).getByRole('menuitem', { name: /Gestionar noticias/i }),
      ).toBeInTheDocument();
    });
    expect(
      within(menu).queryByRole('menuitem', { name: /Mis noticias/i }),
    ).not.toBeInTheDocument();
  });
});
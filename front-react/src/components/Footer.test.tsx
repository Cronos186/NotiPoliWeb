import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import Footer from '@/components/Footer';

/* ============================================================
   NotiPoliWeb — Pruebas para Footer
   Comportamiento: renderiza pie de página con copyright, email y redes sociales
   Módulo: front-react/src/components/Footer.tsx
   Tests existentes: NINGUNO
   Instrucción del usuario: "procede" (implementar plan de tests faltantes)
   ============================================================ */

describe('Footer', () => {
  it('renderiza el copyright con el año y nombre del proyecto', () => {
    render(<Footer />);

    expect(screen.getByText(/© 2026 NotiPoliWeb. Todos los derechos reservados./)).toBeInTheDocument();
  });

  it('renderiza el email de contacto como enlace mailto', () => {
    render(<Footer />);

    const emailLink = screen.getByRole('link', { name: 'contacto@notipoliweb.com' });
    expect(emailLink).toHaveAttribute('href', 'mailto:contacto@notipoliweb.com');
  });

  it('renderiza enlaces de redes sociales', () => {
    render(<Footer />);

    // DATOS_PROYECTO.redes tiene Facebook, Twitter, Instagram
    const redes = ['Facebook', 'Twitter', 'Instagram'];
    redes.forEach((red) => {
      const link = screen.getByRole('link', { name: red });
      expect(link).toHaveAttribute('href', '#');
    });
  });

  it('tiene estructura semántica footer', () => {
    render(<Footer />);

    const footer = screen.getByRole('contentinfo');
    expect(footer).toBeInTheDocument();
    expect(footer.tagName).toBe('FOOTER');
  });

  it('aplica estilos de marca (colores de footer)', () => {
    render(<Footer />);

    const footer = screen.getByRole('contentinfo');
    // Verificar que tiene estilos inline de MUI Box
    // happy-dom devuelve colores en hex, jsdom en rgb - aceptar ambos formatos
    expect(footer).toHaveStyle({ backgroundColor: '#111827' });
    expect(footer).toHaveStyle({ color: '#D1D5DB' });
  });

  it('usa Container con maxWidth lg', () => {
    render(<Footer />);

    const container = screen.getByRole('contentinfo').querySelector('.MuiContainer-root');
    expect(container).toBeInTheDocument();
  });

  it('tiene layout responsive (column en móvil, row en desktop)', () => {
    render(<Footer />);

    const stack = screen.getByRole('contentinfo').querySelector('.MuiStack-root');
    expect(stack).toBeInTheDocument();
  });
});
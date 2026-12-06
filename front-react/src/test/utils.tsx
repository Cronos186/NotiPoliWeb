import type { ReactNode } from 'react';
import { render, type RenderOptions } from '@testing-library/react';
import { MemoryRouter, type MemoryRouterProps } from 'react-router-dom';
import { NoticiasProvider } from '@/context/NoticiasContext';
import { AuthProvider } from '@/context/AuthContext';
import { NotificacionProvider } from '@/context/NotificacionContext';

interface WrapperProps {
  children: ReactNode;
  initialEntries?: MemoryRouterProps['initialEntries'];
}

/**
 * Wrapper que provee todos los contextos necesarios para tests unitarios.
 * Incluye MemoryRouter para react-router-dom, y los tres providers de la app.
 */
export function TestWrapper({
  children,
  initialEntries = ['/'],
}: WrapperProps) {
  return (
    <MemoryRouter initialEntries={initialEntries}>
      <NotificacionProvider>
        <AuthProvider>
          <NoticiasProvider>
            {children}
          </NoticiasProvider>
        </AuthProvider>
      </NotificacionProvider>
    </MemoryRouter>
  );
}

/**
 * Render personalizado que incluye el wrapper completo.
 * Uso: renderWithProviders(<Componente />)
 */
export function renderWithProviders(
  ui: ReactNode,
  options?: Omit<RenderOptions, 'wrapper'>
) {
  return render(ui, {
    wrapper: TestWrapper,
    ...options,
  });
}

/**
 * Helper para simular una sesión activa en localStorage.
 * Útil para tests que requieren usuario autenticado.
 */
export function mockSession(email = 'juan@mail.com', nombre = 'Juan', apellido = 'Pérez') {
  const session = { email, nombre, apellido };
  localStorage.setItem('notipoliweb_sesion', JSON.stringify(session));
  return session;
}

/**
 * Limpia localStorage y resetea el estado de sembrado.
 */
export function cleanupStorage() {
  localStorage.clear();
  // Nota: yaSembrado en seeds.ts es un module-level variable que no se puede resetear fácilmente
  // Los tests que necesiten datos limpios deben usar MSW o mockear los servicios.
}

/**
 * Espera a que aparezca un elemento (wrapper de findBy con timeout por defecto).
 */
export const waitForElement = (callback: () => HTMLElement | null, timeout = 3000) => {
  return new Promise<HTMLElement>((resolve, reject) => {
    const start = Date.now();
    const interval = setInterval(() => {
      const element = callback();
      if (element) {
        clearInterval(interval);
        resolve(element);
      } else if (Date.now() - start > timeout) {
        clearInterval(interval);
        reject(new Error('Timeout waiting for element'));
      }
    }, 50);
  });
};
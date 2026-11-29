import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { RutaPorRol } from '../../../src/features/entrevistas/components/RutaPorRol';
import { useAuth } from '../../../src/features/auth/hooks/useAuth';
import type { UserRole } from '../../../src/types/auth.types';

// Sesión de M01 simulada en el borde.
vi.mock('../../../src/features/auth/hooks/useAuth', () => ({ useAuth: vi.fn() }));

function sesion(rol: UserRole) {
  vi.mocked(useAuth).mockReturnValue({
    user: { id: 1, ci: '1', email: 'x@example.com', nombres: 'X', primerApellido: 'Y', rol },
    token: 't',
    isAuthenticated: true,
    isLoading: false,
  } as unknown as ReturnType<typeof useAuth>);
}

function renderizar() {
  render(
    <MemoryRouter>
      <RutaPorRol roles={['ADMIN_PASTORAL']}>
        <p>Contenido confidencial P-09</p>
      </RutaPorRol>
    </MemoryRouter>,
  );
}

/**
 * Prueba la protección de M03. Las rutas de App.tsx (M01) hoy declaran CATOLIDER
 * para /psicologia; eso es ajeno a M03 y está reportado a Leonardo Delgado.
 */
describe('RutaPorRol — acceso a P-09 solo para Administración Pastoral (componente)', () => {
  it('Administración Pastoral ve el contenido', () => {
    sesion('ADMIN_PASTORAL');
    renderizar();
    expect(screen.getByText('Contenido confidencial P-09')).toBeInTheDocument();
  });

  it.each(['CATOLIDER', 'POSTULANTE', 'VOLUNTARIO'] as UserRole[])('%s recibe acceso restringido', (rol) => {
    sesion(rol);
    renderizar();
    expect(screen.queryByText('Contenido confidencial P-09')).not.toBeInTheDocument();
    expect(screen.getByText('Acceso Restringido')).toBeInTheDocument();
  });
});

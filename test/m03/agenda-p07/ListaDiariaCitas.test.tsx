import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { ListaDiariaCitas } from '../../../src/features/entrevistas/components/P07AgendaEntrevistas/ListaDiariaCitas';
import type { CitaVista } from '../../../src/features/entrevistas/types/entrevistas.types';
import { crearCita } from '../dobles/fixtures';

function renderizar(cita: CitaVista, onMarcar = vi.fn(), onReprogramar = vi.fn(), onEntrevistar = vi.fn()) {
  render(
    <MemoryRouter>
      <ListaDiariaCitas
        fecha="2026-11-23"
        citas={[cita]}
        procesandoId={null}
        onMarcar={onMarcar}
        onReprogramar={onReprogramar}
        entrevistandoId={null}
        onEntrevistar={onEntrevistar}
      />
    </MemoryRouter>,
  );
  const fila = within(screen.getByTestId(`cita-${cita.id}`));
  return {
    asistio: fila.getByRole('button', { name: /Asistió/ }),
    noAsistio: fila.getByRole('button', { name: /No asistió/ }),
    reprogramar: fila.getByRole('button', { name: /Reprogramar/ }),
    onMarcar,
    onReprogramar,
    onEntrevistar,
  };
}

describe('ListaDiariaCitas — marcado rápido (componente)', () => {
  it('una cita programada permite los tres botones y marca No asistió', () => {
    const { asistio, noAsistio, reprogramar, onMarcar } = renderizar(crearCita());
    expect(asistio).toBeEnabled();
    expect(noAsistio).toBeEnabled();
    expect(reprogramar).toBeEnabled();
    fireEvent.click(noAsistio);
    expect(onMarcar).toHaveBeenCalledWith(expect.objectContaining({ id: 7 }), 'NO_ASISTIO');
  });

  it('una cita en No asistió puede corregirse a Asistió o recibir un turno nuevo', () => {
    const { asistio, noAsistio, reprogramar } = renderizar(crearCita({ estado: 'NO_ASISTIO' }));
    expect(asistio).toBeEnabled();
    expect(noAsistio).toBeDisabled();
    expect(reprogramar).toBeEnabled();
  });

  it('una cita por reprogramar solo admite una fecha nueva', () => {
    const { asistio, noAsistio, reprogramar } = renderizar(crearCita({ estado: 'REPROGRAMADA' }));
    expect(asistio).toBeDisabled();
    expect(noAsistio).toBeDisabled();
    expect(reprogramar).toBeEnabled();
  });

  it('con la ficha registrada todo queda bloqueado', () => {
    const { asistio, noAsistio, reprogramar } = renderizar(
      crearCita({ estado: 'ASISTIO', fichaRegistrada: true, fichaFinalizada: true, puedeEditarFicha: false }),
    );
    expect(asistio).toBeDisabled();
    expect(noAsistio).toBeDisabled();
    expect(reprogramar).toBeDisabled();
    expect(screen.getByRole('link', { name: /Ver ficha/ })).toHaveAttribute('href', '/ficha-entrevista/7');
  });

  it('sin permiso de gestión no se puede marcar la cita', () => {
    const { asistio, noAsistio, reprogramar } = renderizar(crearCita({ puedeGestionar: false }));
    expect(asistio).toBeDisabled();
    expect(noAsistio).toBeDisabled();
    expect(reprogramar).toBeDisabled();
  });

  it('una cita sin entrevistador muestra «Pendiente» y el botón Entrevistar', () => {
    const { onEntrevistar } = renderizar(
      crearCita({ catoliderId: null, catoliderNombre: null, puedeEntrevistar: true, puedeEditarFicha: false }),
    );
    expect(screen.getByText(/Entrevistador: Pendiente/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Entrevistar/ }));
    expect(onEntrevistar).toHaveBeenCalledWith(7);
  });

  it('el entrevistador asignado continúa su ficha en borrador', () => {
    renderizar(crearCita({ estado: 'ASISTIO', puedeEntrevistar: true, puedeEditarFicha: true }));
    expect(screen.getByRole('link', { name: /Continuar ficha/ })).toHaveAttribute('href', '/ficha-entrevista/7');
  });
});

import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { ListaDiariaCitas } from '../../../src/features/entrevistas/components/P07AgendaEntrevistas/ListaDiariaCitas';
import type { CitaVista } from '../../../src/features/entrevistas/types/entrevistas.types';
import { crearCita } from '../dobles/fixtures';

function renderizar(cita: CitaVista, onMarcar = vi.fn(), onReprogramar = vi.fn()) {
  render(
    <MemoryRouter>
      <ListaDiariaCitas fecha="2026-11-23" citas={[cita]} procesandoId={null} onMarcar={onMarcar} onReprogramar={onReprogramar} />
    </MemoryRouter>,
  );
  const fila = within(screen.getByTestId(`cita-${cita.id}`));
  return {
    asistio: fila.getByRole('button', { name: /Asistió/ }),
    noAsistio: fila.getByRole('button', { name: /No asistió/ }),
    reprogramar: fila.getByRole('button', { name: /Reprogramar/ }),
    onMarcar,
    onReprogramar,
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
    const { asistio, noAsistio, reprogramar } = renderizar(crearCita({ estado: 'ASISTIO', fichaRegistrada: true }));
    expect(asistio).toBeDisabled();
    expect(noAsistio).toBeDisabled();
    expect(reprogramar).toBeDisabled();
    expect(screen.getByRole('link', { name: /Ver ficha/ })).toHaveAttribute('href', '/ficha-entrevista/7');
  });

  it('un Catolíder no asignado no puede marcar la cita', () => {
    const { asistio, noAsistio, reprogramar } = renderizar(crearCita({ puedeGestionar: false }));
    expect(asistio).toBeDisabled();
    expect(noAsistio).toBeDisabled();
    expect(reprogramar).toBeDisabled();
  });
});

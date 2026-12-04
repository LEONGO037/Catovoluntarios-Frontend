import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ActiveSemesterContext } from '../../../src/components/layout/active-semester';
import { ModalAsignarEntrevista } from '../../../src/features/entrevistas/components/P07AgendaEntrevistas/ModalAsignarEntrevista';
import { entrevistasApi } from '../../../src/services/entrevistas.service';
import { crearAsignable, crearDisponibilidad } from '../dobles/fixtures';

// El cliente HTTP se reemplaza por dobles: no se llama al backend real.
vi.mock('../../../src/services/entrevistas.service', () => ({
  entrevistasApi: {
    disponibilidad: vi.fn(),
    postulantesAsignables: vi.fn(),
    agendar: vi.fn(),
  },
}));

const api = vi.mocked(entrevistasApi);

function renderizar(onAsignada = vi.fn()) {
  render(
    <ActiveSemesterContext.Provider value="1/2027">
      <ModalAsignarEntrevista onCerrar={vi.fn()} onAsignada={onAsignada} />
    </ActiveSemesterContext.Provider>,
  );
  return { onAsignada };
}

describe('ModalAsignarEntrevista — agendar sin Catolíder fijo (componente)', () => {
  beforeEach(() => {
    api.disponibilidad.mockResolvedValue(crearDisponibilidad());
    api.postulantesAsignables.mockResolvedValue([
      crearAsignable({ postulacionId: 10, nombreCompleto: 'Carla Flores' }),
      crearAsignable({
        postulacionId: 11,
        codigoPostulacion: 'POST-0011',
        nombreCompleto: 'Diego Ríos',
        estadoCitaPrevia: 'NO_ASISTIO',
        entrevistaId: 5,
      }),
      crearAsignable({
        postulacionId: 12,
        codigoPostulacion: 'POST-0012',
        nombreCompleto: 'Elsa Choque',
        estadoCitaPrevia: 'REPROGRAMADA',
        entrevistaId: 6,
      }),
    ]);
    api.agendar.mockResolvedValue({} as never);
  });

  it('pide los postulantes asignables de la gestión del Sidebar', async () => {
    renderizar();
    await screen.findByRole('option', { name: /Carla Flores/ });
    expect(api.postulantesAsignables).toHaveBeenCalledWith('1/2027');
    expect(api.disponibilidad).toHaveBeenCalledWith(expect.any(String), '1/2027');
  });

  it('no preselecciona ningún postulante', async () => {
    renderizar();
    const select = (await screen.findByLabelText(/Postulante/)) as HTMLSelectElement;
    expect(select.value).toBe('');
    expect(screen.getByRole('button', { name: /Confirmar y agendar/ })).toBeDisabled();
  });

  it('ya no ofrece elegir Catolíder entrevistador', async () => {
    renderizar();
    await screen.findByLabelText(/Postulante/);
    expect(screen.queryByLabelText(/Catolíder entrevistador/)).not.toBeInTheDocument();
  });

  it('identifica a quien quedó en No asistió o Por reprogramar', async () => {
    renderizar();
    expect(await screen.findByRole('option', { name: /Diego Ríos.*No asistió: nuevo turno/ })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: /Elsa Choque.*Por reprogramar: nuevo turno/ })).toBeInTheDocument();
  });

  it('muestra la capacidad del bloque elegido', async () => {
    renderizar();
    fireEvent.click(await screen.findByRole('button', { name: /2026-11-23 12:30/ }));
    expect(screen.getByTestId('cupos-bloque')).toHaveTextContent('Cupos libres: 1 de 2');
  });

  it('agenda solo con el postulante, el bloque y la gestión elegidos', async () => {
    const { onAsignada } = renderizar();
    fireEvent.change(await screen.findByLabelText(/Postulante/), { target: { value: '11' } });
    fireEvent.click(await screen.findByRole('button', { name: /2026-11-23 12:30/ }));
    fireEvent.click(screen.getByRole('button', { name: /Confirmar y agendar/ }));

    await waitFor(() => expect(onAsignada).toHaveBeenCalled());
    expect(api.agendar).toHaveBeenCalledWith('2026-11-23T16:30:00.000Z', {
      postulacionId: 11,
      semestre: '1/2027',
    });
  });

  it('muestra el error de la API sin cerrar el modal', async () => {
    api.agendar.mockRejectedValue(new Error('La franja elegida ya no tiene cupo'));
    const { onAsignada } = renderizar();
    fireEvent.change(await screen.findByLabelText(/Postulante/), { target: { value: '10' } });
    fireEvent.click(await screen.findByRole('button', { name: /2026-11-23 12:00/ }));
    fireEvent.click(screen.getByRole('button', { name: /Confirmar y agendar/ }));
    expect(await screen.findByText(/ya no tiene cupo/)).toBeInTheDocument();
    expect(onAsignada).not.toHaveBeenCalled();
  });

  it('avisa cuando no hay postulantes por agendar', async () => {
    api.postulantesAsignables.mockResolvedValue([]);
    renderizar();
    expect(await screen.findByText(/No hay postulantes aptos sin turno en la gestión 1\/2027/)).toBeInTheDocument();
  });
});

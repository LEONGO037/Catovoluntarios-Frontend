import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { SelectorTurnoPostulante } from '../../../src/features/entrevistas/components/P07AgendaEntrevistas/SelectorTurnoPostulante';
import { entrevistasApi } from '../../../src/services/entrevistas.service';
import { crearCita, crearDisponibilidad } from '../dobles/fixtures';

vi.mock('../../../src/services/entrevistas.service', () => ({
  entrevistasApi: {
    miEntrevista: vi.fn(),
    disponibilidad: vi.fn(),
    agendar: vi.fn(),
    reprogramar: vi.fn(),
  },
}));

const api = vi.mocked(entrevistasApi);
const POSTULACION = { codigoPostulacion: 'POST-0010', estadoPostulacion: 'APTO_ENTREVISTA', nombreCompleto: 'Carla Flores' };

// Para el Postulante la API no envía entrevistadores; se simula esa respuesta.
const disponibilidadPostulante = () => {
  const d = crearDisponibilidad({ catolideres: [] });
  d.dias.forEach((dia) => dia.franjas.forEach((f) => (f.entrevistadoresOcupados = [])));
  return d;
};

describe('SelectorTurnoPostulante — vista del Postulante en P-07 (componente)', () => {
  beforeEach(() => {
    api.disponibilidad.mockResolvedValue(disponibilidadPostulante());
    api.agendar.mockResolvedValue(crearCita());
    api.reprogramar.mockResolvedValue(crearCita());
  });

  it('no envía la gestión del Sidebar y no muestra entrevistadores', async () => {
    api.miEntrevista.mockResolvedValue({ postulacion: POSTULACION, entrevista: null });
    render(<SelectorTurnoPostulante />);
    await screen.findByRole('button', { name: /2026-11-23 12:00/ });
    expect(api.disponibilidad).toHaveBeenCalledWith(expect.any(String), undefined);
    expect(screen.queryByTitle('Ana Quispe')).not.toBeInTheDocument();
  });

  it('agenda el turno elegido tras confirmarlo', async () => {
    api.miEntrevista.mockResolvedValue({ postulacion: POSTULACION, entrevista: null });
    render(<SelectorTurnoPostulante />);
    fireEvent.click(await screen.findByRole('button', { name: /2026-11-23 12:00/ }));
    fireEvent.click(screen.getByRole('button', { name: /Agendar entrevista/ }));
    fireEvent.click(await screen.findByRole('button', { name: 'Confirmar' }));
    await waitFor(() => expect(api.agendar).toHaveBeenCalledWith('2026-11-23T16:00:00.000Z'));
  });

  it('con la cita por reprogramar elige un turno nuevo sobre la misma cita', async () => {
    api.miEntrevista.mockResolvedValue({ postulacion: POSTULACION, entrevista: crearCita({ id: 7, estado: 'REPROGRAMADA' }) });
    render(<SelectorTurnoPostulante />);
    expect(await screen.findByText(/Tu cita debe reprogramarse/)).toBeInTheDocument();
    fireEvent.click(await screen.findByRole('button', { name: /2026-11-23 12:30/ }));
    fireEvent.click(screen.getByRole('button', { name: /Confirmar nuevo turno/ }));
    fireEvent.click(await screen.findByRole('button', { name: 'Confirmar' }));
    await waitFor(() => expect(api.reprogramar).toHaveBeenCalledWith(7, '2026-11-23T16:30:00.000Z'));
  });

  it('en No asistió informa que el personal le asignará un nuevo turno', async () => {
    api.miEntrevista.mockResolvedValue({ postulacion: POSTULACION, entrevista: crearCita({ estado: 'NO_ASISTIO' }) });
    render(<SelectorTurnoPostulante />);
    expect(await screen.findByText(/te asignarán un nuevo turno/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Agendar entrevista/ })).not.toBeInTheDocument();
  });

  it('si la postulación no está apta no muestra el calendario', async () => {
    api.miEntrevista.mockResolvedValue({ postulacion: { ...POSTULACION, estadoPostulacion: 'PENDIENTE' }, entrevista: null });
    render(<SelectorTurnoPostulante />);
    expect(await screen.findByText(/Aún no puedes agendar tu entrevista/)).toBeInTheDocument();
  });
});

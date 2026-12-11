import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ModalDetalleHorario } from '../../../src/features/entrevistas/components/P07AgendaEntrevistas/ModalDetalleHorario';
import { entrevistasApi } from '../../../src/services/entrevistas.service';
import { crearAsignable, crearFranja } from '../dobles/fixtures';

vi.mock('../../../src/services/entrevistas.service', () => ({ entrevistasApi: { citasDelDia: vi.fn(), agendar: vi.fn() } }));
vi.mock('../../../src/features/entrevistas/hooks/useAgendaEntrevistas', () => ({
  useGestionM03: () => '2/2026',
  usePostulantesAsignables: () => ({ datos: [crearAsignable()], cargando: false, error: null, recargar: vi.fn() }),
}));

describe('Agendar dentro del horario', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(Date, 'now').mockReturnValue(new Date('2026-11-20T12:00:00Z').getTime());
    vi.mocked(entrevistasApi.citasDelDia).mockResolvedValue({ citas: [], fecha: '2026-11-23', gestion: '2/2026', catolideres: [] });
    vi.mocked(entrevistasApi.agendar).mockResolvedValue({} as never);
  });
  it('busca y selecciona a una persona y confirma sin salir del horario', async () => {
    const actualizar = vi.fn().mockResolvedValue(undefined);
    const cerrar = vi.fn();
    render(<ModalDetalleHorario franja={crearFranja()} onCerrar={cerrar} onActualizada={actualizar} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Agregar postulante a este horario' }));
    const campo = screen.getByRole('combobox');
    fireEvent.change(campo, { target: { value: 'Carla' } });
    expect(screen.getByRole('button', { name: 'Confirmar cita' })).toBeDisabled();
    const p = crearAsignable();
    fireEvent.change(campo, { target: { value: `${p.nombreCompleto} · CI ${p.ci} · ${p.codigoPostulacion}` } });
    fireEvent.click(screen.getByRole('button', { name: 'Confirmar cita' }));
    await waitFor(() => expect(entrevistasApi.agendar).toHaveBeenCalledWith(crearFranja().inicio, { postulacionId: p.postulacionId, semestre: '2/2026' }));
    await screen.findByText('Entrevista agendada correctamente.');
    expect(actualizar).toHaveBeenCalled();
    expect(cerrar).not.toHaveBeenCalled();
  });
  it('no permite agregar personas a un horario lleno', async () => {
    render(<ModalDetalleHorario franja={crearFranja({ libres: 0, disponible: false })} onCerrar={vi.fn()} onActualizada={vi.fn()} />);
    await screen.findByText('No hay cupos disponibles en este horario.');
    expect(screen.queryByRole('button', { name: 'Agregar postulante a este horario' })).toBeNull();
  });
});

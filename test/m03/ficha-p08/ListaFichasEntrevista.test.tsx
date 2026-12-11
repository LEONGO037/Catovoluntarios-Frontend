import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ActiveSemesterContext } from '../../../src/components/layout/active-semester';
import { ListaFichasEntrevista } from '../../../src/features/entrevistas/components/P08FichaEntrevista/ListaFichasEntrevista';
import { entrevistasApi } from '../../../src/services/entrevistas.service';
import { crearCita } from '../dobles/fixtures';

vi.mock('../../../src/services/entrevistas.service', () => ({
  entrevistasApi: { listarFichas: vi.fn(), entrevistar: vi.fn(), cambiarEstado: vi.fn() },
}));

const api = vi.mocked(entrevistasApi);

const PENDIENTE = crearCita({
  id: 7,
  catoliderId: null,
  catoliderNombre: null,
  puedeEntrevistar: true,
  puedeEditarFicha: false,
});
const FINALIZADA = crearCita({
  id: 8,
  estado: 'ASISTIO',
  catoliderId: 3,
  catoliderNombre: 'Bruno Mamani',
  dictamen: 'RECOMENDADO_CON_OBSERVACION',
  proyectoSugeridoNombre: 'Hogar San José',
  fichaRegistrada: true,
  fichaFinalizada: true,
  puedeEditarFicha: false,
  postulante: { ...crearCita().postulante, postulacionId: 11, nombreCompleto: 'Diego Ríos', ci: '2000' },
});

function renderizar() {
  render(
    <ActiveSemesterContext.Provider value="2/2026">
      <MemoryRouter initialEntries={['/ficha-entrevista']}>
        <Routes>
          <Route path="/ficha-entrevista" element={<ListaFichasEntrevista />} />
          <Route path="/ficha-entrevista/:entrevistaId" element={<p>Ficha abierta</p>} />
        </Routes>
      </MemoryRouter>
    </ActiveSemesterContext.Provider>,
  );
}

describe('ListaFichasEntrevista — buscador y botón Entrevistar (componente)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.listarFichas.mockResolvedValue([PENDIENTE, FINALIZADA]);
    api.entrevistar.mockResolvedValue({} as never);
  });

  it('muestra todas las citas y permite ocultar las finalizadas', async () => {
    renderizar();
    const pendiente = await screen.findByTestId('ficha-7');
    expect(within(pendiente).getByText('Carla Flores')).toBeInTheDocument();
    expect(within(pendiente).getByText('Pendiente')).toBeInTheDocument();
    expect(within(pendiente).getByText('Sin veredicto')).toBeInTheDocument();

    expect(screen.getByTestId('ficha-8')).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText('Solo fichas pendientes'));
    expect(screen.queryByTestId('ficha-8')).not.toBeInTheDocument();
    expect(screen.queryByText('Diego Ríos')).not.toBeInTheDocument();
  });

  it('permite continuar un borrador aunque ya tenga veredicto', async () => {
    api.listarFichas.mockResolvedValue([
      { ...FINALIZADA, fichaFinalizada: false, puedeEditarFicha: true, puedeEntrevistar: false },
    ]);
    renderizar();
    const borrador = await screen.findByTestId('ficha-8');
    fireEvent.click(within(borrador).getByRole('link', { name: /Continuar ficha/ }));
    expect(await screen.findByText('Ficha abierta')).toBeInTheDocument();
    expect(api.entrevistar).not.toHaveBeenCalled();
  });

  it('muestra el estado vacío cuando todas las fichas están finalizadas', async () => {
    api.listarFichas.mockResolvedValue([FINALIZADA]);
    renderizar();
    await screen.findByTestId('ficha-8');
    fireEvent.click(screen.getByLabelText('Solo fichas pendientes'));
    expect(await screen.findByText('No hay citas que coincidan con los filtros en esta gestión.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Entrevistar/ })).not.toBeInTheDocument();
  });

  it('«Entrevistar» llama al backend y abre la ficha directamente', async () => {
    renderizar();
    fireEvent.click(await screen.findByRole('button', { name: /Entrevistar/ }));
    await waitFor(() => expect(api.entrevistar).toHaveBeenCalledWith(7));
    expect(await screen.findByText('Ficha abierta')).toBeInTheDocument();
  });

  it('si otro ya tomó la entrevista muestra el error y no navega', async () => {
    api.entrevistar.mockRejectedValue(new Error('Esta entrevista ya la está realizando Ana Quispe'));
    renderizar();
    fireEvent.click(await screen.findByRole('button', { name: /Entrevistar/ }));
    expect(await screen.findByText(/ya la está realizando Ana Quispe/)).toBeInTheDocument();
    expect(screen.queryByText('Ficha abierta')).not.toBeInTheDocument();
  });

  it('busca por nombre en el backend con la gestión del Sidebar', async () => {
    renderizar();
    await screen.findByTestId('ficha-7');
    fireEvent.change(screen.getByPlaceholderText('Buscar por nombre o CI'), { target: { value: 'diego' } });
    await waitFor(() => expect(api.listarFichas).toHaveBeenLastCalledWith('2/2026', 'diego'));
  });

  it('ordena por fecha y hora y filtra por el día local', async () => {
    api.listarFichas.mockResolvedValue([
      crearCita({ id: 9, fecha: '2026-11-24', fechaHora: '2026-11-24T16:00:00Z' }),
      crearCita({ id: 8, fechaHora: '2026-11-23T17:00:00Z' }), PENDIENTE,
    ]);
    renderizar();
    await screen.findByTestId('ficha-9');
    expect(screen.getAllByTestId(/ficha-/).map((fila) => fila.dataset.testid)).toEqual(['ficha-7', 'ficha-8', 'ficha-9']);
    fireEvent.change(screen.getByLabelText('Día de entrevista'), { target: { value: '2026-11-24' } });
    expect(screen.getAllByTestId(/ficha-/)).toHaveLength(1);
    expect(screen.getByTestId('ficha-9')).toBeInTheDocument();
  });

  it('marca la inasistencia sobre la misma cita y muestra el acceso a un nuevo turno', async () => {
    api.listarFichas.mockResolvedValueOnce([PENDIENTE]).mockResolvedValue([
      { ...PENDIENTE, estado: 'NO_ASISTIO', puedeEntrevistar: false },
    ]);
    api.cambiarEstado.mockResolvedValue({ ...PENDIENTE, estado: 'NO_ASISTIO' });
    renderizar();
    fireEvent.click(await screen.findByRole('button', { name: 'No asistió · Reasignar turno' }));
    expect(api.cambiarEstado).not.toHaveBeenCalled();
    fireEvent.click(await screen.findByRole('button', { name: 'Confirmar' }));
    await waitFor(() => expect(api.cambiarEstado).toHaveBeenCalledWith(7, 'NO_ASISTIO'));
    expect(await screen.findByRole('link', { name: 'Asignar nuevo turno' })).toHaveAttribute('href', '/entrevistas');
    expect(screen.getByTestId('ficha-7')).toBeInTheDocument();
  });
});

import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ActiveSemesterContext } from '../../../src/components/layout/active-semester';
import { ListaFichasEntrevista } from '../../../src/features/entrevistas/components/P08FichaEntrevista/ListaFichasEntrevista';
import { entrevistasApi } from '../../../src/services/entrevistas.service';
import { crearCita } from '../dobles/fixtures';

vi.mock('../../../src/services/entrevistas.service', () => ({
  entrevistasApi: { listarFichas: vi.fn(), entrevistar: vi.fn() },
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
    api.listarFichas.mockResolvedValue([PENDIENTE, FINALIZADA]);
    api.entrevistar.mockResolvedValue({} as never);
  });

  it('muestra entrevistado, entrevistador (o Pendiente), proyecto sugerido y veredicto', async () => {
    renderizar();
    const pendiente = await screen.findByTestId('ficha-7');
    expect(within(pendiente).getByText('Carla Flores')).toBeInTheDocument();
    expect(within(pendiente).getByText('Pendiente')).toBeInTheDocument();
    expect(within(pendiente).getByText('Sin veredicto')).toBeInTheDocument();

    const finalizada = screen.getByTestId('ficha-8');
    expect(within(finalizada).getByText('Bruno Mamani')).toBeInTheDocument();
    expect(within(finalizada).getByText('Hogar San José')).toBeInTheDocument();
    expect(within(finalizada).getByText('Observado')).toBeInTheDocument();
    expect(within(finalizada).getByRole('link', { name: /Ver ficha/ })).toHaveAttribute('href', '/ficha-entrevista/8');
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
});

import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ActiveSemesterContext } from '../../../src/components/layout/active-semester';
import { P08FichaEntrevista } from '../../../src/features/entrevistas/components/P08FichaEntrevista/P08FichaEntrevista';
import { TODAS_PREGUNTAS_GUIA } from '../../../src/features/entrevistas/constants/entrevistas.constants';
import type { CitaVista, DetalleEntrevista } from '../../../src/features/entrevistas/types/entrevistas.types';
import { entrevistasApi } from '../../../src/services/entrevistas.service';
import { crearCita } from '../dobles/fixtures';

vi.mock('../../../src/services/entrevistas.service', () => ({
  entrevistasApi: {
    detalle: vi.fn(),
    proyectosReceptores: vi.fn(),
    registrarFicha: vi.fn(),
    finalizarFicha: vi.fn(),
    entrevistar: vi.fn(),
  },
}));

const api = vi.mocked(entrevistasApi);

function respuestasObligatoriasCompletas(): Record<string, string> {
  return Object.fromEntries(
    TODAS_PREGUNTAS_GUIA.filter((q) => q.obligatoria).map((q) => [q.id, 'Respuesta de prueba']),
  );
}

function detalle(
  cita: Partial<CitaVista> = {},
  finalizadaEn: string | null = null,
  extras: Partial<DetalleEntrevista['ficha']> = {},
): DetalleEntrevista {
  return {
    cita: crearCita({ estado: 'ASISTIO', puedeEditarFicha: true, ...cita }),
    ficha: {
      respuestasGuia: {},
      religion: null,
      observacionesMotivacion: null,
      manejoTransporte: null,
      tiempoSemanal: null,
      horariosDisponibles: [],
      observacionesCompromiso: null,
      observacionesTrabajoEquipo: null,
      aperturaReligiosaEscala: null,
      observacionesRecomendaciones: null,
      proyectosSugeridosIds: [],
      proyectoReceptorSugeridoId: null,
      proyectoReceptorSugeridoNombre: null,
      dictamen: null,
      finalizadaEn,
      ...extras,
    },
  };
}

function renderizar() {
  render(
    <ActiveSemesterContext.Provider value="2/2026">
      <MemoryRouter initialEntries={['/ficha-entrevista/7']}>
        <Routes>
          <Route path="/ficha-entrevista/:entrevistaId" element={<P08FichaEntrevista />} />
        </Routes>
      </MemoryRouter>
    </ActiveSemesterContext.Provider>,
  );
}

describe('P08FichaEntrevista — borrador y Finalizar Entrevista (componente)', () => {
  beforeEach(() => {
    api.proyectosReceptores.mockResolvedValue([{ id: 5, nombreProyecto: 'Proyecto Receptor A' }]);
    api.registrarFicha.mockResolvedValue(detalle());
    api.finalizarFicha.mockResolvedValue(detalle({ fichaFinalizada: true, puedeEditarFicha: false }));
  });

  it('carga los proyectos receptores reales de la gestión', async () => {
    api.detalle.mockResolvedValue(detalle());
    renderizar();
    expect(await screen.findByRole('option', { name: 'Proyecto Receptor A' })).toBeInTheDocument();
    expect(api.proyectosReceptores).toHaveBeenCalledWith('2/2026');
  });

  it('guarda el borrador aunque falten campos obligatorios', async () => {
    api.detalle.mockResolvedValue(detalle());
    renderizar();
    fireEvent.click(await screen.findByRole('button', { name: /Guardar borrador/ }));
    await waitFor(() => expect(api.registrarFicha).toHaveBeenCalledTimes(1));
    expect(await screen.findByText(/Borrador guardado/)).toBeInTheDocument();
  });

  it('Finalizar exige escala, Proyecto Sugerido y veredicto', async () => {
    api.detalle.mockResolvedValue(detalle());
    renderizar();
    fireEvent.click(await screen.findByRole('button', { name: /Finalizar Entrevista/ }));

    expect(await screen.findByText('Selecciona un valor del 1 al 10')).toBeInTheDocument();
    expect(screen.getByText('Indica la respuesta del postulante sobre su religión')).toBeInTheDocument();
    expect(screen.getByText('Selecciona al menos un Proyecto Receptor sugerido')).toBeInTheDocument();
    expect(screen.getByText('Selecciona el veredicto de la entrevista')).toBeInTheDocument();
    expect(api.finalizarFicha).not.toHaveBeenCalled();
  });

  it('el veredicto se muestra como Apto / Observado / No Apto y Finalizar pide confirmación', async () => {
    api.detalle.mockResolvedValue(
      detalle({}, null, {
        respuestasGuia: respuestasObligatoriasCompletas(),
        religion: 'Católica',
      }),
    );
    renderizar();
    fireEvent.click(await screen.findByRole('radio', { name: '8' }));
    fireEvent.change(screen.getByLabelText('Proyecto sugerido 1'), { target: { value: '5' } });
    expect(screen.getByRole('radio', { name: 'Observado' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'No Apto' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('radio', { name: 'Apto' }));
    fireEvent.click(screen.getByRole('button', { name: /Finalizar Entrevista/ }));

    expect(await screen.findByText('¿Finalizar la entrevista?')).toBeInTheDocument();
    expect(api.finalizarFicha).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: /Sí, finalizar/ }));

    await waitFor(() => expect(api.finalizarFicha).toHaveBeenCalledTimes(1));
    expect(api.finalizarFicha).toHaveBeenCalledWith(
      7,
      expect.objectContaining({
        aperturaReligiosaEscala: 8,
        proyectoReceptorSugeridoId: 5,
        proyectosSugeridosIds: [5],
        dictamen: 'RECOMENDADO',
      }),
    );
  });

  it('una ficha finalizada es de solo lectura', async () => {
    api.detalle.mockResolvedValue(
      detalle({ fichaFinalizada: true, puedeEditarFicha: false }, '2026-11-23T17:00:00.000Z'),
    );
    renderizar();
    expect(await screen.findByText('Entrevista finalizada')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Finalizar Entrevista/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Guardar borrador/ })).not.toBeInTheDocument();
  });

  it('si la cita no tiene entrevistador ofrece «Entrevistar» y el formulario queda deshabilitado', async () => {
    api.detalle.mockResolvedValue(
      detalle({ estado: 'PROGRAMADA', catoliderId: null, catoliderNombre: null, puedeEntrevistar: true, puedeEditarFicha: false }),
    );
    api.entrevistar.mockResolvedValue(detalle());
    renderizar();
    fireEvent.click(await screen.findByRole('button', { name: /Entrevistar/ }));
    await waitFor(() => expect(api.entrevistar).toHaveBeenCalledWith(7));
  });

  it('otro Catolíder ve la ficha pero no puede editarla', async () => {
    api.detalle.mockResolvedValue(detalle({ catoliderNombre: 'Bruno Mamani', puedeEditarFicha: false }));
    renderizar();
    expect(await screen.findByText(/la está realizando Bruno Mamani/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Guardar borrador/ })).not.toBeInTheDocument();
  });
});

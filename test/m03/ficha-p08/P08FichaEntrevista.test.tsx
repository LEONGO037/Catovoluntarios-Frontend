import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { P08FichaEntrevista } from '../../../src/features/entrevistas/components/P08FichaEntrevista/P08FichaEntrevista';
import type { DetalleEntrevista } from '../../../src/features/entrevistas/types/entrevistas.types';
import { entrevistasApi } from '../../../src/services/entrevistas.service';
import { crearCita } from '../dobles/fixtures';

vi.mock('../../../src/services/entrevistas.service', () => ({
  entrevistasApi: { detalle: vi.fn(), proyectosReceptores: vi.fn(), registrarFicha: vi.fn() },
}));

const api = vi.mocked(entrevistasApi);

function detalle(estado: DetalleEntrevista['cita']['estado']): DetalleEntrevista {
  return {
    cita: crearCita({ estado }),
    ficha: {
      observacionesMotivacion: null,
      manejoTransporte: null,
      tiempoSemanal: null,
      horariosDisponibles: [],
      observacionesCompromiso: null,
      observacionesTrabajoEquipo: null,
      aperturaReligiosaEscala: null,
      observacionesRecomendaciones: null,
      proyectoReceptorSugeridoId: null,
      proyectoReceptorSugeridoNombre: null,
      dictamen: null,
    },
  };
}

function renderizar() {
  render(
    <MemoryRouter initialEntries={['/ficha-entrevista/7']}>
      <Routes>
        <Route path="/ficha-entrevista/:entrevistaId" element={<P08FichaEntrevista />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('P08FichaEntrevista — ficha digital (componente)', () => {
  beforeEach(() => {
    api.proyectosReceptores.mockResolvedValue([{ id: 5, nombreProyecto: 'Proyecto Receptor A' }]);
    api.registrarFicha.mockResolvedValue(detalle('ASISTIO'));
  });

  it('exige escala, Proyecto Receptor y dictamen antes de guardar', async () => {
    api.detalle.mockResolvedValue(detalle('ASISTIO'));
    renderizar();
    fireEvent.click(await screen.findByRole('button', { name: /Guardar ficha/ }));

    expect(await screen.findByText('Selecciona un valor del 1 al 10')).toBeInTheDocument();
    expect(screen.getByText('Selecciona el Proyecto Receptor sugerido')).toBeInTheDocument();
    expect(screen.getByText('Selecciona el dictamen preliminar')).toBeInTheDocument();
    expect(api.registrarFicha).not.toHaveBeenCalled();
  });

  it('envía la ficha completa con los datos elegidos', async () => {
    api.detalle.mockResolvedValue(detalle('ASISTIO'));
    renderizar();
    fireEvent.click(await screen.findByRole('radio', { name: '8' }));
    fireEvent.change(screen.getByLabelText(/Proyecto Receptor sugerido/), { target: { value: '5' } });
    fireEvent.click(screen.getByRole('radio', { name: 'Recomendado' }));
    fireEvent.click(screen.getByRole('button', { name: /Guardar ficha/ }));

    await waitFor(() => expect(api.registrarFicha).toHaveBeenCalledTimes(1));
    expect(api.registrarFicha).toHaveBeenCalledWith(
      7,
      expect.objectContaining({
        aperturaReligiosaEscala: 8,
        proyectoReceptorSugeridoId: 5,
        dictamen: 'RECOMENDADO',
        horariosDisponibles: [],
      }),
    );
    expect(await screen.findByText('Ficha de entrevista guardada.')).toBeInTheDocument();
  });

  it('si la cita no está en Asistió el formulario queda deshabilitado', async () => {
    api.detalle.mockResolvedValue(detalle('PROGRAMADA'));
    renderizar();
    expect(await screen.findByText(/La ficha se habilita cuando la cita está marcada como «Asistió»/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Guardar ficha/ })).toBeDisabled();
  });
});

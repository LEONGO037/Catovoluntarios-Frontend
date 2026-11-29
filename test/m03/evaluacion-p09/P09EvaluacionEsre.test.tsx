import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { P09EvaluacionEsre } from '../../../src/features/entrevistas/components/P09EvaluacionEsre/P09EvaluacionEsre';
import type { EvaluacionVista, FichaPsicologica } from '../../../src/features/entrevistas/types/entrevistas.types';
import { psicologiaApi } from '../../../src/services/psicologia.service';

vi.mock('../../../src/services/psicologia.service', () => ({
  psicologiaApi: { obtenerFicha: vi.fn(), crear: vi.fn(), actualizar: vi.fn(), abrirInforme: vi.fn() },
}));

const api = vi.mocked(psicologiaApi);
const NOMBRE = 'Informe_Psicologico_1000004.pdf';

const EVALUACION: EvaluacionVista = {
  id: 30,
  postulacionId: 10,
  puntajeGlobalEsre: 82.5,
  subdimensionesEsre: { socializacion: 20 },
  dictamen: 'APROBADO',
  poblacionesSugeridas: ['ADULTOS_MAYORES'],
  observacionesConfidenciales: null,
  registradoPorId: 1,
  registradoPorNombre: 'Admin Prueba',
  nombreInforme: NOMBRE,
};

function ficha(evaluacion: EvaluacionVista | null = null): FichaPsicologica {
  return {
    postulante: {
      postulacionId: 10,
      codigoPostulacion: 'POST-0010',
      nombreCompleto: 'Carla Flores',
      ci: '1000004',
      carrera: 'Medicina',
      edad: 21,
      gestion: '2/2026',
    },
    fechaEntrevista: '2026-11-23T16:00:00.000Z',
    dictamenEntrevista: 'RECOMENDADO',
    nombreInformeEsperado: NOMBRE,
    evaluacion,
  };
}

function renderizar() {
  const vista = render(
    <MemoryRouter initialEntries={['/psicologia/10']}>
      <Routes>
        <Route path="/psicologia/:postulacionId" element={<P09EvaluacionEsre />} />
      </Routes>
    </MemoryRouter>,
  );
  const entradaArchivo = () => vista.container.querySelector('input[type="file"]') as HTMLInputElement;
  return { entradaArchivo };
}

async function llenarCamposObligatorios() {
  fireEvent.change(await screen.findByLabelText(/Puntaje global E-SRE/), { target: { value: '82.5' } });
  fireEvent.click(screen.getByRole('radio', { name: 'Apto' }));
  fireEvent.click(screen.getByLabelText('Adultos mayores'));
}

describe('P09EvaluacionEsre — formulario confidencial (componente)', () => {
  beforeEach(() => {
    api.crear.mockResolvedValue(EVALUACION);
    api.actualizar.mockResolvedValue(EVALUACION);
  });

  it('el PDF es obligatorio al registrar', async () => {
    api.obtenerFicha.mockResolvedValue(ficha());
    renderizar();
    await llenarCamposObligatorios();
    fireEvent.click(screen.getByRole('button', { name: /Registrar evaluación/ }));
    expect(await screen.findByText('El informe psicológico en PDF es obligatorio')).toBeInTheDocument();
    expect(api.crear).not.toHaveBeenCalled();
  });

  it('exige al menos una población sugerida y un puntaje válido', async () => {
    api.obtenerFicha.mockResolvedValue(ficha());
    renderizar();
    fireEvent.change(await screen.findByLabelText(/Puntaje global E-SRE/), { target: { value: '1000' } });
    fireEvent.click(screen.getByRole('button', { name: /Registrar evaluación/ }));
    expect(await screen.findByText('Selecciona al menos una población sugerida')).toBeInTheDocument();
    expect(screen.getByText('Valor entre 0 y 999.99')).toBeInTheDocument();
    expect(screen.getByText('Selecciona el dictamen psicológico')).toBeInTheDocument();
  });

  it('avisa si el PDF no tiene el nombre exigido', async () => {
    api.obtenerFicha.mockResolvedValue(ficha());
    const { entradaArchivo } = renderizar();
    await screen.findByLabelText(/Puntaje global E-SRE/);
    fireEvent.change(entradaArchivo(), {
      target: { files: [new File(['%PDF-1.4'], 'otro.pdf', { type: 'application/pdf' })] },
    });
    expect(screen.getByText(`El archivo debe llamarse exactamente ${NOMBRE}`)).toBeInTheDocument();
  });

  it('registra la evaluación con el PDF, el dictamen y las poblaciones', async () => {
    api.obtenerFicha.mockResolvedValue(ficha());
    const { entradaArchivo } = renderizar();
    await llenarCamposObligatorios();
    const informe = new File(['%PDF-1.4'], NOMBRE, { type: 'application/pdf' });
    fireEvent.change(entradaArchivo(), { target: { files: [informe] } });
    fireEvent.click(screen.getByRole('button', { name: /Registrar evaluación/ }));

    await waitFor(() => expect(api.crear).toHaveBeenCalledTimes(1));
    expect(api.crear).toHaveBeenCalledWith(
      10,
      expect.objectContaining({ puntajeGlobalEsre: 82.5, dictamen: 'APROBADO', poblacionesSugeridas: ['ADULTOS_MAYORES'] }),
      informe,
    );
  });

  it('al editar el PDF es opcional y se muestra quién la registró', async () => {
    api.obtenerFicha.mockResolvedValue(ficha(EVALUACION));
    renderizar();
    expect(await screen.findByText('Admin Prueba')).toBeInTheDocument();
    fireEvent.click(await screen.findByRole('button', { name: /Guardar cambios/ }));
    await waitFor(() => expect(api.actualizar).toHaveBeenCalledWith(30, expect.objectContaining({ dictamen: 'APROBADO' }), null));
  });

  it('muestra «Baremo pendiente» junto al puntaje mientras no haya baremos oficiales', async () => {
    api.obtenerFicha.mockResolvedValue(ficha());
    renderizar();
    fireEvent.change(await screen.findByLabelText(/Puntaje global E-SRE/), { target: { value: '70' } });
    expect(await screen.findByTestId('baremo-puntajeGlobalEsre')).toHaveTextContent('Baremo pendiente');
  });

  it('el dictamen usa las etiquetas del documento', async () => {
    api.obtenerFicha.mockResolvedValue(ficha());
    renderizar();
    expect(await screen.findByRole('radio', { name: 'Apto' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Observado' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'No apto' })).toBeInTheDocument();
  });
});

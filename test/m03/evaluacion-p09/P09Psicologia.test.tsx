import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ActiveSemesterContext } from '../../../src/components/layout/active-semester';
import { TabDiasPsicologicos } from '../../../src/features/entrevistas/components/P09Psicologia/TabDiasPsicologicos';
import { TabInformesDictamen } from '../../../src/features/entrevistas/components/P09Psicologia/TabInformesDictamen';
import type {
  DiaPsicologia,
  PostulantePsicologia,
} from '../../../src/features/entrevistas/types/entrevistas.types';
import { psicologiaApi } from '../../../src/services/psicologia.service';

vi.mock('../../../src/services/psicologia.service', () => ({
  psicologiaApi: {
    listarDias: vi.fn(),
    guardarDia: vi.fn(),
    citar: vi.fn(),
    quitarCita: vi.fn(),
    descargarCitadosPdf: vi.fn(),
    listarPostulantes: vi.fn(),
    guardarInforme: vi.fn(),
    descargarInforme: vi.fn(),
  },
}));

const api = vi.mocked(psicologiaApi);

const DIA_1: DiaPsicologia = {
  id: 1,
  numero: 1,
  gestion: '2/2026',
  fecha: '2026-12-07',
  horaInicio: '08:30',
  horaFin: '12:30',
  citados: [],
};

function apto(parcial: Partial<PostulantePsicologia> = {}): PostulantePsicologia {
  return {
    postulacionId: 10,
    codigoPostulacion: 'POST-0010',
    nombreCompleto: 'Carla Flores',
    ci: '1000004',
    carrera: 'Medicina',
    edad: 21,
    gestion: '2/2026',
    entrevistaId: 7,
    fechaEntrevista: '2026-11-23T16:00:00.000Z',
    diaPsicologia: null,
    evaluacion: null,
    ...parcial,
  };
}

const conGestion = (ui: React.ReactNode) =>
  render(<ActiveSemesterContext.Provider value="2/2026">{ui}</ActiveSemesterContext.Provider>);

describe('P-09 · Agenda de Días Psicológicos (componente)', () => {
  beforeEach(() => {
    api.listarDias.mockResolvedValue({ gestion: '2/2026', dias: [DIA_1] });
    api.listarPostulantes.mockResolvedValue([apto()]);
    api.citar.mockResolvedValue(DIA_1);
    api.descargarCitadosPdf.mockResolvedValue();
  });

  it('Administración Pastoral puede definir los 2 días', async () => {
    conGestion(<TabDiasPsicologicos puedeDefinirDias />);
    expect(await within(await screen.findByTestId('dia-psicologico-1')).findByRole('button', { name: 'Editar' })).toBeInTheDocument();
    expect(within(screen.getByTestId('dia-psicologico-2')).getByRole('button', { name: 'Definir' })).toBeInTheDocument();
  });

  it('el Catolíder no define días, pero sí asigna postulantes Aptos', async () => {
    conGestion(<TabDiasPsicologicos puedeDefinirDias={false} />);
    await screen.findByTestId('dia-psicologico-1');
    expect(screen.queryByRole('button', { name: /Editar|Definir/ })).not.toBeInTheDocument();

    fireEvent.click(await screen.findByRole('button', { name: /Asignar/ }));
    await waitFor(() => expect(api.citar).toHaveBeenCalledWith(1, 10));
  });

  it('descarga la lista de citados en PDF', async () => {
    conGestion(<TabDiasPsicologicos puedeDefinirDias={false} />);
    fireEvent.click(await screen.findByRole('button', { name: /Descargar lista \(PDF\)/ }));
    await waitFor(() => expect(api.descargarCitadosPdf).toHaveBeenCalledWith(1, 1));
  });
});

describe('P-09 · Informes y Dictamen (componente)', () => {
  beforeEach(() => {
    api.listarPostulantes.mockResolvedValue([apto()]);
    api.guardarInforme.mockResolvedValue({
      evaluacion: {
        id: 30,
        postulacionId: 10,
        dictamen: 'APROBADO',
        informeNombre: 'Informe Ana.docx',
        informeMime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        dictaminadoEn: null,
        registradoPorId: 1,
        registradoPorNombre: 'Admin',
        altaNotificada: true,
      },
      alta: 'NOTIFICADA',
    });
  });

  const elegirArchivo = (nombre: string) =>
    fireEvent.change(screen.getByLabelText(/Subir informe/), {
      target: { files: [new File(['contenido'], nombre)] },
    });

  it('ofrece Aprobado / Observado / Rechazado y avisa que Observado sí se acepta con alerta', async () => {
    conGestion(<TabInformesDictamen />);
    const select = await screen.findByLabelText(/Dictamen de Carla Flores/);
    expect(within(select).getByRole('option', { name: 'Aprobado' })).toBeInTheDocument();
    expect(within(select).getByRole('option', { name: 'Rechazado' })).toBeInTheDocument();
    fireEvent.change(select, { target: { value: 'OBSERVADO' } });
    expect(screen.getByText(/sí se acepta como Catovoluntario/)).toBeInTheDocument();
  });

  it('rechaza un archivo que no es Word ni PDF', async () => {
    conGestion(<TabInformesDictamen />);
    await screen.findByLabelText(/Dictamen de Carla Flores/);
    elegirArchivo('foto.png');
    expect(screen.getByText(/Word \(.doc, .docx\) o PDF/)).toBeInTheDocument();
  });

  it('sube un .docx con el dictamen y muestra el resultado del alta', async () => {
    conGestion(<TabInformesDictamen />);
    const select = await screen.findByLabelText(/Dictamen de Carla Flores/);
    elegirArchivo('Informe Ana.docx');
    fireEvent.change(select, { target: { value: 'APROBADO' } });
    fireEvent.click(screen.getByRole('button', { name: /Guardar/ }));

    await waitFor(() => expect(api.guardarInforme).toHaveBeenCalledWith(10, 'APROBADO', expect.any(File)));
    expect(await screen.findByText(/se envió la contraseña temporal/)).toBeInTheDocument();
  });

  it('sin informe previo no se puede guardar solo el dictamen', async () => {
    conGestion(<TabInformesDictamen />);
    fireEvent.change(await screen.findByLabelText(/Dictamen de Carla Flores/), { target: { value: 'APROBADO' } });
    expect(screen.getByRole('button', { name: /Guardar/ })).toBeDisabled();
  });

  it('tras el alta ya no se ofrece Rechazado', async () => {
    api.listarPostulantes.mockResolvedValue([
      apto({
        evaluacion: {
          id: 30,
          postulacionId: 10,
          dictamen: 'APROBADO',
          informeNombre: 'informe.pdf',
          informeMime: 'application/pdf',
          dictaminadoEn: null,
          registradoPorId: 1,
          registradoPorNombre: 'Admin',
          altaNotificada: true,
        },
      }),
    ]);
    conGestion(<TabInformesDictamen />);
    const select = await screen.findByLabelText(/Dictamen de Carla Flores/);
    expect(within(select).queryByRole('option', { name: 'Rechazado' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Ver informe/ })).toBeInTheDocument();
  });
});

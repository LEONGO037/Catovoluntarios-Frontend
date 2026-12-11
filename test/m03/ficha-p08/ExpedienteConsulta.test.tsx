import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ExpedienteConsulta } from '../../../src/components/ExpedienteConsulta';
import { postulacionesApi } from '../../../src/services/postulaciones.service';
import { entrevistasApi } from '../../../src/services/entrevistas.service';
import type { Postulacion } from '../../../src/features/admision/types/postulacion.types';

vi.mock('../../../src/features/auth/hooks/useAuth', () => ({ useAuth: () => ({ user: { rol: 'CATOLIDER' } }) }));
vi.mock('../../../src/services/postulaciones.service', () => ({ postulacionesApi: { obtenerPorId: vi.fn() } }));
vi.mock('../../../src/services/entrevistas.service', () => ({ entrevistasApi: { detalle: vi.fn() } }));

describe('Expediente de consulta', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(postulacionesApi.obtenerPorId).mockResolvedValue({
      id: 12, nombres: 'Ana', primerApellido: 'Pérez', fechaNacimiento: '2000-01-01',
      numeroMaterias: 4, celular: '71234567', estado: 'APTO_ENTREVISTA',
    } as Postulacion);
    vi.mocked(entrevistasApi.detalle).mockResolvedValue({
      cita: { postulante: { postulacionId: 12 }, catoliderNombre: 'Entrevistador' },
      ficha: { observacionesMotivacion: 'Desea apoyar a la comunidad', horariosDisponibles: [], finalizadaEn: null },
    } as Awaited<ReturnType<typeof entrevistasApi.detalle>>);
  });

  it('consulta la postulación vinculada y permite alternar a entrevista sin acciones de admisión', async () => {
    render(<ExpedienteConsulta entrevistaId={7} onCerrar={vi.fn()} />);
    const tab = await screen.findByRole('tab', { name: 'Datos de entrevista' });
    expect(postulacionesApi.obtenerPorId).toHaveBeenCalledWith(12, 'CATOLIDER');
    expect(screen.queryByText(/Guardar Resolución/)).toBeNull();
    fireEvent.click(tab);
    expect(screen.getByText('Desea apoyar a la comunidad')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: 'Datos de postulación' }));
    expect(screen.getByText('Datos Personales & Académicos')).toBeInTheDocument();
  });

  it('muestra un error si no puede cargar la postulación, sin inventar datos', async () => {
    vi.mocked(postulacionesApi.obtenerPorId).mockRejectedValue(new Error('Acceso denegado'));
    render(<ExpedienteConsulta postulacionId={12} onCerrar={vi.fn()} />);
    expect(await screen.findByRole('alert')).toHaveTextContent('Acceso denegado');
  });
});

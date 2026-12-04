import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ActiveSemesterContext } from '../../../src/components/layout/active-semester';
import {
  useCitasDelDia,
  useDisponibilidad,
  usePostulantesAsignables,
} from '../../../src/features/entrevistas/hooks/useAgendaEntrevistas';
import { useDiasPsicologia } from '../../../src/features/entrevistas/hooks/useDiasPsicologia';
import { useListaFichas, useProyectosReceptores } from '../../../src/features/entrevistas/hooks/useFichaEntrevista';
import { usePostulantesPsicologia } from '../../../src/features/entrevistas/hooks/useInformesPsicologicos';
import { entrevistasApi } from '../../../src/services/entrevistas.service';
import { psicologiaApi } from '../../../src/services/psicologia.service';

vi.mock('../../../src/services/entrevistas.service', () => ({
  entrevistasApi: {
    disponibilidad: vi.fn(),
    citasDelDia: vi.fn(),
    postulantesAsignables: vi.fn(),
    listarFichas: vi.fn(),
    proyectosReceptores: vi.fn(),
  },
}));
vi.mock('../../../src/services/psicologia.service', () => ({
  psicologiaApi: { listarPostulantes: vi.fn(), listarDias: vi.fn() },
}));

const conGestion = (gestion: string) =>
  function Envoltura({ children }: { children: ReactNode }) {
    return <ActiveSemesterContext.Provider value={gestion}>{children}</ActiveSemesterContext.Provider>;
  };

describe('Hooks de M03 — gestión seleccionada en el Sidebar (unitarias)', () => {
  beforeEach(() => {
    vi.mocked(entrevistasApi.disponibilidad).mockResolvedValue({} as never);
    vi.mocked(entrevistasApi.citasDelDia).mockResolvedValue({} as never);
    vi.mocked(entrevistasApi.postulantesAsignables).mockResolvedValue([]);
    vi.mocked(entrevistasApi.listarFichas).mockResolvedValue([]);
    vi.mocked(entrevistasApi.proyectosReceptores).mockResolvedValue([]);
    vi.mocked(psicologiaApi.listarPostulantes).mockResolvedValue([]);
    vi.mocked(psicologiaApi.listarDias).mockResolvedValue({ gestion: '1/2027', dias: [] });
  });

  it('las consultas del personal envían la gestión del contexto', async () => {
    const wrapper = conGestion('1/2027');
    renderHook(() => useCitasDelDia('2026-11-23'), { wrapper });
    renderHook(() => useDisponibilidad('2026-11-23'), { wrapper });
    renderHook(() => usePostulantesAsignables(), { wrapper });
    renderHook(() => useListaFichas(), { wrapper });
    renderHook(() => usePostulantesPsicologia(), { wrapper });
    renderHook(() => useDiasPsicologia(), { wrapper });
    renderHook(() => useProyectosReceptores(), { wrapper });

    await waitFor(() => expect(psicologiaApi.listarPostulantes).toHaveBeenCalledWith('1/2027', ''));
    expect(psicologiaApi.listarDias).toHaveBeenCalledWith('1/2027');
    expect(entrevistasApi.proyectosReceptores).toHaveBeenCalledWith('1/2027');
    expect(entrevistasApi.citasDelDia).toHaveBeenCalledWith('2026-11-23', '1/2027');
    expect(entrevistasApi.disponibilidad).toHaveBeenCalledWith('2026-11-23', '1/2027');
    expect(entrevistasApi.postulantesAsignables).toHaveBeenCalledWith('1/2027');
    expect(entrevistasApi.listarFichas).toHaveBeenCalledWith('1/2027', '');
  });

  it('la vista del Postulante no envía la gestión', async () => {
    renderHook(() => useDisponibilidad('2026-11-23', false), { wrapper: conGestion('1/2027') });
    await waitFor(() => expect(entrevistasApi.disponibilidad).toHaveBeenCalledWith('2026-11-23', undefined));
  });

  it('al cambiar la gestión se vuelve a consultar', async () => {
    let gestion = '2/2026';
    const wrapper = ({ children }: { children: ReactNode }) => (
      <ActiveSemesterContext.Provider value={gestion}>{children}</ActiveSemesterContext.Provider>
    );
    const { rerender } = renderHook(() => usePostulantesAsignables(), { wrapper });
    await waitFor(() => expect(entrevistasApi.postulantesAsignables).toHaveBeenCalledWith('2/2026'));
    gestion = '1/2027';
    rerender();
    await waitFor(() => expect(entrevistasApi.postulantesAsignables).toHaveBeenCalledWith('1/2027'));
  });
});

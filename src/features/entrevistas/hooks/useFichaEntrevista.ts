import { entrevistasApi } from '../../../services/entrevistas.service';
import { useGestionM03 } from './useAgendaEntrevistas';
import { useBusqueda } from './useBusqueda';
import { useConsulta } from './useConsulta';

/** Listado de fichas (P-08) con búsqueda por nombre o CI (con retardo). */
export function useListaFichas() {
  const semestre = useGestionM03();
  const busqueda = useBusqueda();
  const consulta = useConsulta(
    () => entrevistasApi.listarFichas(semestre, busqueda.aplicada),
    [semestre, busqueda.aplicada],
  );
  return { ...consulta, busqueda };
}

export function useFichaEntrevista(entrevistaId: number) {
  return useConsulta(() => entrevistasApi.detalle(entrevistaId), [entrevistaId]);
}

/** Proyectos Receptores activos de la gestión del Sidebar. */
export function useProyectosReceptores() {
  const semestre = useGestionM03();
  return useConsulta(() => entrevistasApi.proyectosReceptores(semestre), [semestre]);
}

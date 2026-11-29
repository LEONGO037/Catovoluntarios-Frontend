import { entrevistasApi } from '../../../services/entrevistas.service';
import { useGestionM03 } from './useAgendaEntrevistas';
import { useConsulta } from './useConsulta';

export function useListaFichas() {
  const semestre = useGestionM03();
  return useConsulta(() => entrevistasApi.listarFichas(semestre), [semestre]);
}

export function useFichaEntrevista(entrevistaId: number) {
  return useConsulta(() => entrevistasApi.detalle(entrevistaId), [entrevistaId]);
}

export function useProyectosReceptores() {
  return useConsulta(() => entrevistasApi.proyectosReceptores(), []);
}

import { psicologiaApi } from '../../../services/psicologia.service';
import { useGestionM03 } from './useAgendaEntrevistas';
import { useConsulta } from './useConsulta';

export function usePostulantesEvaluables() {
  const semestre = useGestionM03();
  return useConsulta(() => psicologiaApi.listarPostulantes(semestre), [semestre]);
}

export function useFichaPsicologica(postulacionId: number) {
  return useConsulta(() => psicologiaApi.obtenerFicha(postulacionId), [postulacionId]);
}

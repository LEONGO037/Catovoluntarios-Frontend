import { useActiveSemester } from '../../../components/layout/active-semester';
import { entrevistasApi } from '../../../services/entrevistas.service';
import { useConsulta } from './useConsulta';

/**
 * Gestión del Sidebar (M01, solo se lee). El Postulante no la envía: el backend usa
 * la gestión de su propia postulación.
 */
export function useGestionM03(enviar = true): string | undefined {
  const gestion = useActiveSemester();
  return enviar ? gestion : undefined;
}

export function useDisponibilidad(semana: string, enviarGestion = true) {
  const semestre = useGestionM03(enviarGestion);
  return useConsulta(() => entrevistasApi.disponibilidad(semana, semestre), [semana, semestre]);
}

export function useCitasDelDia(fecha: string) {
  const semestre = useGestionM03();
  return useConsulta(() => entrevistasApi.citasDelDia(fecha, semestre), [fecha, semestre]);
}

export function usePostulantesAsignables() {
  const semestre = useGestionM03();
  return useConsulta(() => entrevistasApi.postulantesAsignables(semestre), [semestre]);
}

export function useMiEntrevista() {
  return useConsulta(() => entrevistasApi.miEntrevista(), []);
}

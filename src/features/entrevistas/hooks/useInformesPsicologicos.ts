import { psicologiaApi } from '../../../services/psicologia.service';
import type { EstadoAlta } from '../types/entrevistas.types';
import { useGestionM03 } from './useAgendaEntrevistas';
import { useBusqueda } from './useBusqueda';
import { useConsulta } from './useConsulta';

/** Postulantes Aptos de la gestión (etapa psicológica), con búsqueda por nombre o CI. */
export function usePostulantesPsicologia() {
  const semestre = useGestionM03();
  const busqueda = useBusqueda();
  const consulta = useConsulta(
    () => psicologiaApi.listarPostulantes(semestre, busqueda.aplicada),
    [semestre, busqueda.aplicada],
  );
  return { ...consulta, busqueda };
}

/** Mensaje que se muestra tras guardar un dictamen, según el resultado del alta. */
export const MENSAJE_ALTA: Record<EstadoAlta, string> = {
  NO_APLICA: 'Dictamen guardado. Rechazado: no se otorga acceso de Catovoluntario.',
  NOTIFICADA:
    'Dictamen guardado. La cuenta se activó como Catovoluntario y se envió la contraseña temporal por correo.',
  YA_NOTIFICADA: 'Dictamen guardado. El alta de Catovoluntario ya se había enviado antes.',
  PENDIENTE_NOTIFICACION:
    'Dictamen guardado y cuenta activada, pero no se pudo enviar la contraseña temporal. Vuelve a guardar para reintentar.',
};

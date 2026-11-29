import type { EstadoCita } from '../types/entrevistas.types';

/**
 * Copia de la regla del backend (src/modules/entrevistas/utils/transiciones-cita.util.ts)
 * para habilitar solo los botones válidos. La validación definitiva la hace la API.
 */
const TRANSICIONES: Record<EstadoCita, EstadoCita[]> = {
  PROGRAMADA: ['ASISTIO', 'NO_ASISTIO', 'REPROGRAMADA'],
  ASISTIO: ['NO_ASISTIO'],
  NO_ASISTIO: ['ASISTIO', 'REPROGRAMADA'],
  REPROGRAMADA: [],
};

export function esTransicionValida(origen: EstadoCita, destino: EstadoCita, fichaRegistrada: boolean): boolean {
  if (fichaRegistrada) return false;
  return TRANSICIONES[origen]?.includes(destino) ?? false;
}

/** Citas a las que se les puede dar una fecha nueva desde el modal de reprogramación. */
export function puedeReprogramarse(estado: EstadoCita, fichaRegistrada: boolean): boolean {
  return !fichaRegistrada && estado !== 'ASISTIO';
}

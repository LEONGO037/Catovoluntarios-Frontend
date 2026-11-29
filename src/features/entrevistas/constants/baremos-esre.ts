/**
 * Baremos E-SRE (P-09).
 *
 * TODO(Pastoral / Psicología): cargar las tablas oficiales de interpretación del E-SRE
 * (rangos por puntaje global y por subdimensión). No están en el repositorio ni en los
 * documentos del proyecto, así que no se inventan rangos: mientras la lista esté vacía,
 * la pantalla muestra «Baremo pendiente».
 */
export interface RangoBaremo {
  desde: number;
  hasta: number;
  nivel: string;
}

export type DimensionEsre = 'global' | 'socializacion' | 'eficacia' | 'proactividad' | 'gestionPersonal';

export const BAREMOS_ESRE: Record<DimensionEsre, RangoBaremo[]> = {
  global: [],
  socializacion: [],
  eficacia: [],
  proactividad: [],
  gestionPersonal: [],
};

export const BAREMO_PENDIENTE = 'Baremo pendiente';

/** Nivel del baremo para un puntaje, o «Baremo pendiente» si no hay rangos cargados. */
export function interpretarPuntaje(dimension: DimensionEsre, puntaje: number | null | undefined): string | null {
  if (puntaje === null || puntaje === undefined || Number.isNaN(puntaje)) return null;
  const rangos = BAREMOS_ESRE[dimension];
  if (rangos.length === 0) return BAREMO_PENDIENTE;
  return rangos.find((r) => puntaje >= r.desde && puntaje <= r.hasta)?.nivel ?? 'Fuera de rango';
}

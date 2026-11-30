import React from 'react';
import { CheckCircle2, Clock, Lock, XCircle } from 'lucide-react';
import type { EstadoAsistencia, TipoActividad } from '../types/asistencia.types';

const ESTILOS: Record<EstadoAsistencia, { texto: string; clase: string; Icono: typeof Clock }> = {
  REGISTRADO: { texto: 'Pendiente', clase: 'bg-amber-50 text-amber-800 border-amber-200', Icono: Clock },
  APROBADO_CATOLIDER: { texto: 'Aprobado', clase: 'bg-emerald-50 text-emerald-700 border-emerald-200', Icono: CheckCircle2 },
  OBSERVADO_CATOLIDER: { texto: 'Observado', clase: 'bg-rose-50 text-rose-700 border-rose-200', Icono: XCircle },
  CONCILIADO_PASTORAL: { texto: 'Conciliado', clase: 'bg-blue-50 text-cato-navy border-blue-200', Icono: Lock },
};

export const EstadoAsistenciaBadge: React.FC<{ estado: EstadoAsistencia }> = ({ estado }) => {
  const { texto, clase, Icono } = ESTILOS[estado] ?? ESTILOS.REGISTRADO;
  return (
    <span className={`inline-flex items-center gap-1 text-[11px] font-bold border px-2.5 py-0.5 rounded-full ${clase}`}>
      <Icono className="w-3 h-3" />
      {texto}
    </span>
  );
};

const TIPOS: Record<TipoActividad, { texto: string; clase: string }> = {
  PRESENCIAL: { texto: 'Presencial', clase: 'bg-cato-canvas text-cato-navy border-cato-border' },
  NO_PRESENCIAL: { texto: 'No presencial', clase: 'bg-purple-50 text-purple-700 border-purple-200' },
  EMERGENTE: { texto: 'Emergente', clase: 'bg-yellow-50 text-yellow-800 border-yellow-200' },
};

export const TipoActividadBadge: React.FC<{ tipo: TipoActividad }> = ({ tipo }) => {
  const { texto, clase } = TIPOS[tipo] ?? TIPOS.PRESENCIAL;
  return <span className={`inline-block text-[10px] font-bold border px-2 py-0.5 rounded-md ${clase}`}>{texto}</span>;
};

/** Formatea 'AAAA-MM-DD' como 'DD/MM/AAAA' sin desfases de zona horaria. */
export function formatoFecha(iso: string): string {
  const [a, m, d] = iso.split('-');
  return `${d}/${m}/${a}`;
}

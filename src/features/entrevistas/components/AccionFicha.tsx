import type { FC } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList, Mic } from 'lucide-react';
import { cn } from '../../../utils/cn';
import type { CitaVista } from '../types/entrevistas.types';

interface AccionFichaProps {
  cita: CitaVista;
  /** Cita que se está procesando (deshabilita el botón). */
  procesandoId: number | null;
  onEntrevistar: (entrevistaId: number) => void;
  onNavegar?: () => void;
  className?: string;
}

/**
 * Acción principal de una cita en P-07/P-08:
 * - "Entrevistar" si la cita todavía no tiene entrevistador.
 * - "Continuar ficha" si el usuario puede seguir llenándola; "Ver ficha" en otro caso.
 */
export const AccionFicha: FC<AccionFichaProps> = ({ cita, procesandoId, onEntrevistar, onNavegar, className }) => {
  const sinEntrevistador = cita.estado === 'PROGRAMADA' || cita.catoliderId === null;
  if (cita.puedeEntrevistar && sinEntrevistador) {
    return (
      <button
        type="button"
        onClick={() => onEntrevistar(cita.id)}
        disabled={procesandoId !== null}
        className={cn('btn-primary text-xs px-2.5 py-1.5 inline-flex items-center gap-1 disabled:opacity-50', className)}
      >
        <Mic className="w-3.5 h-3.5" />
        {procesandoId === cita.id ? 'Abriendo…' : 'Entrevistar'}
      </button>
    );
  }
  if (cita.estado !== 'ASISTIO') return null;
  return (
    <Link
      to={`/ficha-entrevista/${cita.id}`}
      onClick={onNavegar}
      className={cn('btn-outline text-xs px-2.5 py-1.5 inline-flex items-center gap-1', className)}
    >
      <ClipboardList className="w-3.5 h-3.5" />
      {cita.puedeEditarFicha ? 'Continuar ficha' : 'Ver ficha'}
    </Link>
  );
};

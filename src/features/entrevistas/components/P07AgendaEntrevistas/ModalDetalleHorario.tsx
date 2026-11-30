import { useEffect, useState, type FC } from 'react';
import { Link } from 'react-router-dom';
import { CalendarPlus, Clock, ClipboardList, RotateCcw, UserRound } from 'lucide-react';
import { Modal } from '../../../../components/ui/Modal';
import { Button } from '../../../../components/ui/Button';
import { entrevistasApi } from '../../../../services/entrevistas.service';
import { cn } from '../../../../utils/cn';
import { ESTADO_CITA } from '../../constants/entrevistas.constants';
import { useGestionM03 } from '../../hooks/useAgendaEntrevistas';
import type { CitaVista, FranjaDisponible } from '../../types/entrevistas.types';
import { formatearDia } from '../../utils/fechas';
import { puedeReprogramarse } from '../../utils/transiciones-cita';

interface ModalDetalleHorarioProps {
  franja: FranjaDisponible;
  citasDiaActual?: CitaVista[];
  fechaDiaActual?: string;
  onCerrar: () => void;
  onAgendarEnFranja: (franja: FranjaDisponible) => void;
  onReprogramar: (cita: CitaVista) => void;
}

function fechaLaPazDesdeIso(iso: string): string {
  return new Date(new Date(iso).getTime() - 4 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

/** Muestra las entrevistas agendadas en el horario seleccionado del calendario semanal. */
export const ModalDetalleHorario: FC<ModalDetalleHorarioProps> = ({
  franja,
  citasDiaActual,
  fechaDiaActual,
  onCerrar,
  onAgendarEnFranja,
  onReprogramar,
}) => {
  const semestre = useGestionM03();
  const fechaFranja = fechaLaPazDesdeIso(franja.inicio);
  const mismasFechas = fechaDiaActual === fechaFranja && Array.isArray(citasDiaActual);

  const [citas, setCitas] = useState<CitaVista[]>(() =>
    mismasFechas ? citasDiaActual.filter((c) => c.hora === franja.hora) : [],
  );
  const [cargando, setCargando] = useState(!mismasFechas);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (mismasFechas) {
      setCitas(citasDiaActual.filter((c) => c.hora === franja.hora));
      setCargando(false);
      return;
    }

    let activo = true;
    setCargando(true);
    setError(null);
    entrevistasApi
      .citasDelDia(fechaFranja, semestre)
      .then((res) => {
        if (!activo) return;
        setCitas(res.citas.filter((c) => c.hora === franja.hora));
      })
      .catch((e: unknown) => {
        if (!activo) return;
        setError(e instanceof Error ? e.message : 'No se pudieron cargar las citas del horario');
      })
      .finally(() => {
        if (activo) setCargando(false);
      });

    return () => {
      activo = false;
    };
  }, [fechaFranja, franja.hora, semestre, mismasFechas, citasDiaActual]);

  return (
    <Modal
      isOpen
      onClose={onCerrar}
      maxWidth="xl"
      title={
        <div className="flex items-center gap-2 text-cato-navy">
          <Clock className="w-5 h-5 text-cato-gold-dark" />
          <span>Entrevistas agendadas · {franja.hora}</span>
        </div>
      }
      subtitle={`${formatearDia(fechaFranja)} · ${franja.ocupadas} de ${franja.capacidad} cupos ocupados (${franja.libres} libre${franja.libres === 1 ? '' : 's'})`}
      footer={
        <div className="flex flex-wrap items-center justify-between gap-3 w-full">
          <Button variant="outline" size="sm" onClick={onCerrar}>
            Cerrar
          </Button>
          {!franja.pasada && franja.libres > 0 && (
            <Button
              variant="cta"
              size="sm"
              leftIcon={<CalendarPlus className="w-4 h-4 text-cato-navy" />}
              onClick={() => onAgendarEnFranja(franja)}
            >
              Agendar nueva cita en este horario
            </Button>
          )}
        </div>
      }
    >
      <div className="space-y-3">
        {error && <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg p-3">{error}</p>}

        {cargando ? (
          <p className="text-sm text-cato-muted py-6 text-center">Cargando citas del horario…</p>
        ) : citas.length === 0 ? (
          <div className="p-6 text-center rounded-xl border border-dashed border-cato-border bg-cato-canvas">
            <p className="text-sm font-semibold text-cato-navy">No hay entrevistas agendadas en este horario</p>
            <p className="text-xs text-cato-muted mt-1">
              {franja.pasada
                ? 'Este bloque horario ya pasó.'
                : 'Todos los cupos de este horario están disponibles.'}
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-cato-border border border-cato-border rounded-xl overflow-hidden bg-white">
            {citas.map((cita) => {
              const badge = ESTADO_CITA[cita.estado];
              return (
                <li key={cita.id} className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-sm text-cato-navy">{cita.postulante.nombreCompleto}</span>
                      <span className={cn(badge.clase)}>{badge.etiqueta}</span>
                    </div>
                    <p className="text-xs text-cato-muted">
                      {cita.postulante.codigoPostulacion} · CI {cita.postulante.ci} · {cita.postulante.carrera}
                    </p>
                    <p className="text-xs text-cato-slate flex items-center gap-1 pt-0.5">
                      <UserRound className="w-3.5 h-3.5 text-cato-steel shrink-0" />
                      <span>Entrevistador: <strong>{cita.catoliderNombre ?? 'Sin asignar'}</strong></span>
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2 shrink-0">
                    {cita.puedeGestionar && puedeReprogramarse(cita.estado, cita.fichaRegistrada) && (
                      <button
                        type="button"
                        onClick={() => onReprogramar(cita)}
                        className="btn-outline text-xs px-2.5 py-1.5 inline-flex items-center gap-1"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Reprogramar
                      </button>
                    )}
                    {cita.estado === 'ASISTIO' && cita.puedeGestionar && (
                      <Link
                        to={`/ficha-entrevista/${cita.id}`}
                        onClick={onCerrar}
                        className="btn-primary text-xs px-2.5 py-1.5 inline-flex items-center gap-1"
                      >
                        <ClipboardList className="w-3.5 h-3.5" />
                        {cita.fichaRegistrada ? 'Ver ficha' : 'Llenar ficha'}
                      </Link>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </Modal>
  );
};

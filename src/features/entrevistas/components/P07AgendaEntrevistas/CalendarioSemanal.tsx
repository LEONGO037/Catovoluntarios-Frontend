import type { FC } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '../../../../components/ui/Button';
import { cn } from '../../../../utils/cn';
import type { DisponibilidadSemanal, FranjaDisponible } from '../../types/entrevistas.types';
import { formatearDia, formatearDiaCorto } from '../../utils/fechas';

export type EstadoFranja = 'libre' | 'parcial' | 'lleno' | 'pasada';

/** Estado visual de un bloque: pasado, sin cupos, con cupos ocupados o totalmente libre. */
export function estadoFranja(franja: FranjaDisponible): EstadoFranja {
  if (franja.pasada) return 'pasada';
  if (franja.libres <= 0) return 'lleno';
  return franja.ocupadas > 0 ? 'parcial' : 'libre';
}

const ESTILO_FRANJA: Record<EstadoFranja, string> = {
  libre: 'bg-white border-cato-navy/40 text-cato-navy',
  parcial: 'bg-semaforo-amber-bg border-semaforo-amber-border text-semaforo-amber-text',
  lleno: 'bg-semaforo-red-bg border-semaforo-red-border text-semaforo-red-text',
  pasada: 'bg-cato-canvas border-cato-border text-cato-muted',
};

const SEGMENTO_OCUPADO: Record<EstadoFranja, string> = {
  libre: 'bg-cato-navy',
  parcial: 'bg-semaforo-amber-border',
  lleno: 'bg-semaforo-red-border',
  pasada: 'bg-cato-muted',
};

const LEYENDA: { estado: EstadoFranja; texto: string }[] = [
  { estado: 'libre', texto: 'Libre' },
  { estado: 'parcial', texto: 'Con cupos ocupados' },
  { estado: 'lleno', texto: 'Sin cupos' },
  { estado: 'pasada', texto: 'Pasada' },
];

function iniciales(nombre: string): string {
  return nombre
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}

interface CalendarioSemanalProps {
  disponibilidad: DisponibilidadSemanal;
  onCambiarSemana: (desplazamientoDias: number) => void;
  /** Muestra quién ocupa cada bloque (solo personal; para el Postulante llega vacío). */
  mostrarEntrevistadores?: boolean;
  /** Permite hacer clic incluso en bloques llenos/pasados para ver sus citas agendadas (modo gestión). */
  permitirInspeccion?: boolean;
  /** Modo selección: permite elegir un bloque con cupo. */
  franjaSeleccionada?: string | null;
  onSeleccionarFranja?: (franja: FranjaDisponible) => void;
  /** Modo consulta: permite elegir el día que se detalla abajo. */
  diaSeleccionado?: string;
  onSeleccionarDia?: (fecha: string) => void;
}

/** Calendario semanal de bloques configurables (por defecto L–V, 12:00–17:00, cada 30 min). */
export const CalendarioSemanal: FC<CalendarioSemanalProps> = ({
  disponibilidad,
  onCambiarSemana,
  mostrarEntrevistadores = false,
  permitirInspeccion = false,
  franjaSeleccionada,
  onSeleccionarFranja,
  diaSeleccionado,
  onSeleccionarDia,
}) => {
  const { dias } = disponibilidad;
  const ultimo = dias[dias.length - 1]?.fecha ?? disponibilidad.semanaInicio;
  const horas = dias[0]?.franjas.map((f) => f.hora) ?? [];
  const capacidad = Math.max(0, ...dias.flatMap((d) => d.franjas.map((f) => f.capacidad)));

  return (
    <section className="cato-card space-y-4">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg">Ocupación semanal de turnos</h2>
          <p className="text-xs text-cato-muted">
            Del {formatearDia(disponibilidad.semanaInicio)} al {formatearDia(ultimo)} · bloques de{' '}
            {disponibilidad.duracionMinutos} min ({disponibilidad.horaInicio}–{disponibilidad.horaFin}) ·{' '}
            capacidad: hasta {capacidad} entrevista{capacidad === 1 ? '' : 's'} por bloque (el entrevistador se asigna al entrevistar)
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => onCambiarSemana(-7)} aria-label="Semana anterior">
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <Button variant="outline" size="sm" onClick={() => onCambiarSemana(7)} aria-label="Semana siguiente">
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </header>

      <ul className="flex flex-wrap gap-4 text-xs text-cato-muted" aria-label="Leyenda">
        {LEYENDA.map(({ estado, texto }) => (
          <li key={estado} className="inline-flex items-center gap-1.5">
            <span className={cn('w-3 h-3 rounded border', ESTILO_FRANJA[estado])} /> {texto}
          </li>
        ))}
        {onSeleccionarFranja && (
          <li className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-cato-navy" /> Seleccionado
          </li>
        )}
      </ul>

      {dias.length === 0 ? (
        <p className="text-sm text-cato-muted">No hay días de entrevista configurados en esta semana.</p>
      ) : (
        <div className="overflow-x-auto" tabIndex={0}>
          <table className="w-full min-w-[640px] border-separate border-spacing-1 text-xs">
            <thead>
              <tr>
                <th className="w-14" />
                {dias.map((dia) => {
                  const { nombre, numero } = formatearDiaCorto(dia.fecha);
                  const libres = dia.franjas.reduce((t, f) => t + (f.pasada ? 0 : f.libres), 0);
                  const activo = diaSeleccionado === dia.fecha;
                  return (
                    <th key={dia.fecha} scope="col">
                      <button
                        type="button"
                        disabled={!onSeleccionarDia}
                        onClick={() => onSeleccionarDia?.(dia.fecha)}
                        aria-pressed={activo}
                        className={cn(
                          'w-full rounded-lg border px-2 py-1.5 text-center transition-colors',
                          activo ? 'bg-cato-navy border-cato-navy text-white' : 'bg-cato-surface-header border-cato-border text-cato-slate',
                          onSeleccionarDia && !activo && 'hover:border-cato-navy',
                        )}
                      >
                        <span className="block uppercase font-semibold">{nombre}</span>
                        <span className="block text-base font-bold leading-tight">{numero}</span>
                        <span className={cn('block text-xs font-normal', activo ? 'text-cato-gold' : 'text-cato-muted')}>
                          {libres} cupo{libres === 1 ? '' : 's'} libre{libres === 1 ? '' : 's'}
                        </span>
                      </button>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {horas.map((hora, fila) => (
                <tr key={hora}>
                  <th scope="row" className="pr-1 text-right font-semibold text-cato-navy align-middle">
                    {hora}
                  </th>
                  {dias.map((dia) => {
                    const franja = dia.franjas[fila];
                    if (!franja) return <td key={dia.fecha} />;
                    const estado = estadoFranja(franja);
                    const seleccionada = franjaSeleccionada === franja.inicio;
                    const seleccionable = Boolean(onSeleccionarFranja) && (franja.disponible || permitirInspeccion);
                    return (
                      <td key={dia.fecha} className="p-0">
                        <button
                          type="button"
                          data-estado={estado}
                          disabled={!seleccionable}
                          onClick={() => onSeleccionarFranja?.(franja)}
                          aria-pressed={seleccionada}
                          aria-label={`${dia.fecha} ${hora}: ${franja.ocupadas} de ${franja.capacidad} cupos ocupados`}
                          className={cn(
                            'w-full rounded-md border px-1.5 py-1 text-left transition-colors space-y-1',
                            seleccionada ? 'bg-cato-navy border-cato-navy text-white' : ESTILO_FRANJA[estado],
                            seleccionable && !seleccionada && 'hover:ring-2 hover:ring-cato-gold',
                            !seleccionable && 'cursor-default',
                          )}
                        >
                          <span className="flex flex-wrap items-center justify-between gap-1">
                            <span className="font-semibold">
                              {franja.ocupadas}/{franja.capacidad}
                            </span>
                            <span className="text-xs">
                              {estado === 'pasada' ? 'pasada' : `${franja.libres} libre${franja.libres === 1 ? '' : 's'}`}
                            </span>
                          </span>
                          <span className="flex gap-0.5" aria-hidden="true">
                            {Array.from({ length: franja.capacidad }, (_, i) => (
                              <span
                                key={i}
                                className={cn(
                                  'h-1.5 flex-1 rounded-full',
                                  i < franja.ocupadas
                                    ? seleccionada
                                      ? 'bg-cato-gold'
                                      : SEGMENTO_OCUPADO[estado]
                                    : 'bg-cato-border',
                                )}
                              />
                            ))}
                          </span>
                          {mostrarEntrevistadores && franja.entrevistadoresOcupados.length > 0 && (
                            <span className="flex flex-wrap gap-0.5">
                              {franja.entrevistadoresOcupados.map((e) => (
                                <span
                                  key={e.catoliderId}
                                  title={e.nombreCompleto}
                                  className="inline-flex items-center justify-center rounded bg-role-catolider-bg text-role-catolider-text px-1 text-xs font-bold"
                                >
                                  {iniciales(e.nombreCompleto)}
                                </span>
                              ))}
                            </span>
                          )}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};

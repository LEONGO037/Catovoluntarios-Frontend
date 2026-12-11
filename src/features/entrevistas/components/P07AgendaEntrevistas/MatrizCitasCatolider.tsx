import type { FC } from 'react';
import { cn } from '../../../../utils/cn';
import { ESTADO_CITA } from '../../constants/entrevistas.constants';
import type { CatoliderActivo, CitaVista, EstadoCita } from '../../types/entrevistas.types';

interface MatrizCitasCatoliderProps {
  horas: string[];
  catolideres: CatoliderActivo[];
  citas: CitaVista[];
  /** Capacidad de cada bloque según el backend (hora → capacidad). */
  capacidadPorHora: Record<string, number>;
}

const CELDA_POR_ESTADO: Record<EstadoCita, string> = {
  PROGRAMADA: 'bg-white border-l-4 border-l-cato-navy',
  ASISTIO: 'bg-semaforo-green-bg border-l-4 border-l-semaforo-green-border',
  NO_ASISTIO: 'bg-semaforo-red-bg border-l-4 border-l-semaforo-red-border',
  REPROGRAMADA: 'bg-semaforo-amber-bg border-l-4 border-l-semaforo-amber-border',
};

/** Citas que ocupan un cupo del bloque (las "por reprogramar" lo liberan). */
function ocupaBloque(cita: CitaVista): boolean {
  return cita.estado !== 'REPROGRAMADA';
}

const CeldaCita: FC<{ cita: CitaVista }> = ({ cita }) => (
  <div className={cn('space-y-0.5 rounded px-2 py-1', CELDA_POR_ESTADO[cita.estado])}>
    <p className="font-medium text-cato-text truncate">{cita.postulante.nombreCompleto}</p>
    <p className="text-xs text-cato-muted">{ESTADO_CITA[cita.estado].etiqueta}</p>
  </div>
);

/**
 * Matriz del día: bloques (filas) × entrevistador (columnas). Las citas se agendan sin
 * entrevistador y aparecen en "Pendiente de entrevistador" hasta que alguien pulsa
 * "Entrevistar".
 */
export const MatrizCitasCatolider: FC<MatrizCitasCatoliderProps> = ({ horas, catolideres, citas, capacidadPorHora }) => {
  const idsActivos = new Set(catolideres.map((c) => c.userId));
  const delEntrevistador = (hora: string, id: number) => citas.filter((c) => c.hora === hora && c.catoliderId === id);
  const pendientes = (hora: string) =>
    citas.filter((c) => c.hora === hora && (c.catoliderId === null || !idsActivos.has(c.catoliderId)));
  const usadosPorHora = (hora: string) => citas.filter((c) => c.hora === hora && ocupaBloque(c)).length;
  const citasPorCatolider = (id: number) => citas.filter((c) => c.catoliderId === id && ocupaBloque(c)).length;
  const totalPendientes = citas.filter(
    (c) => ocupaBloque(c) && (c.catoliderId === null || !idsActivos.has(c.catoliderId)),
  ).length;
  const capacidadTotal = horas.reduce((t, h) => t + (capacidadPorHora[h] ?? 0), 0);
  const capacidadMaxima = Math.max(0, ...horas.map((h) => capacidadPorHora[h] ?? 0));

  return (
    <section className="cato-card space-y-4">
      <header className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="text-lg">Matriz de citas por entrevistador</h2>
          <p className="text-xs text-cato-muted">
            {catolideres.length} entrevistador(es) activo(s) · hasta {capacidadMaxima} cita(s) por bloque
          </p>
        </div>
        <ul className="flex flex-wrap gap-2 text-xs" aria-label="Leyenda de estados">
          {(Object.keys(CELDA_POR_ESTADO) as EstadoCita[]).map((estado) => (
            <li key={estado} className="inline-flex items-center gap-1">
              <span className={cn('w-3 h-3 rounded-sm', CELDA_POR_ESTADO[estado])} />
              {ESTADO_CITA[estado].etiqueta}
            </li>
          ))}
        </ul>
      </header>
      {capacidadMaxima === 0 ? (
        <p className="text-sm text-cato-muted">No hay Catolíderes activos asignados en esta gestión.</p>
      ) : (
        <div className="overflow-x-auto" tabIndex={0}>
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-cato-surface-header">
                <th className="sticky left-0 bg-cato-surface-header border border-cato-border-table px-3 py-2 text-left text-xs font-semibold text-cato-slate">
                  Hora
                </th>
                <th className="border border-cato-border-table px-3 py-2 text-left text-xs font-semibold text-cato-slate whitespace-nowrap">
                  Pendiente de entrevistador
                </th>
                {catolideres.map((l) => (
                  <th
                    key={l.userId}
                    className="border border-cato-border-table px-3 py-2 text-left text-xs font-semibold text-cato-slate whitespace-nowrap"
                  >
                    <span className="badge-role-catolider mr-1">Catolíder</span>
                    {l.nombreCompleto}
                  </th>
                ))}
                <th className="border border-cato-border-table px-3 py-2 text-xs font-semibold text-cato-slate whitespace-nowrap">
                  Cupos usados
                </th>
              </tr>
            </thead>
            <tbody>
              {horas.map((hora) => {
                const usados = usadosPorHora(hora);
                const capacidad = capacidadPorHora[hora] ?? 0;
                const enEspera = pendientes(hora);
                return (
                  <tr key={hora}>
                    <td className="sticky left-0 bg-white border border-cato-border-table px-3 py-1.5 font-semibold text-cato-navy">
                      {hora}
                    </td>
                    <td
                      data-testid={`pendientes-${hora}`}
                      className="border border-cato-border-table px-3 py-1.5 align-top min-w-[180px] space-y-1"
                    >
                      {enEspera.length === 0 ? (
                        <span className="text-xs text-cato-muted">—</span>
                      ) : (
                        enEspera.map((c) => <CeldaCita key={c.id} cita={c} />)
                      )}
                    </td>
                    {catolideres.map((l) => {
                      const suyas = delEntrevistador(hora, l.userId);
                      return (
                        <td
                          key={l.userId}
                          data-estado={suyas[0]?.estado ?? 'LIBRE'}
                          className="border border-cato-border-table px-3 py-1.5 align-top min-w-[180px] space-y-1"
                        >
                          {suyas.length === 0 ? (
                            <span className="text-xs text-cato-muted">Libre</span>
                          ) : (
                            suyas.map((c) => <CeldaCita key={c.id} cita={c} />)
                          )}
                        </td>
                      );
                    })}
                    <td
                      data-testid={`cupos-${hora}`}
                      className={cn(
                        'border border-cato-border-table px-3 py-1.5 text-center text-xs font-bold',
                        usados >= capacidad
                          ? 'text-semaforo-red-text'
                          : usados > 0
                            ? 'text-semaforo-amber-text'
                            : 'text-cato-muted',
                      )}
                    >
                      {usados}/{capacidad}
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="bg-cato-surface-header">
                <th className="sticky left-0 bg-cato-surface-header border border-cato-border-table px-3 py-2 text-left text-xs font-semibold text-cato-slate">
                  Citas del día
                </th>
                <td
                  data-testid="total-pendientes"
                  className="border border-cato-border-table px-3 py-2 text-xs font-bold text-cato-navy"
                >
                  {totalPendientes}
                </td>
                {catolideres.map((l) => (
                  <td
                    key={l.userId}
                    data-testid={`total-catolider-${l.userId}`}
                    className="border border-cato-border-table px-3 py-2 text-xs font-bold text-cato-navy"
                  >
                    {citasPorCatolider(l.userId)}
                  </td>
                ))}
                <td className="border border-cato-border-table px-3 py-2 text-center text-xs font-bold text-cato-navy">
                  {citas.filter(ocupaBloque).length}/{capacidadTotal}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </section>
  );
};

import type { FC } from 'react';
import { cn } from '../../../../utils/cn';
import { ESTADO_CITA } from '../../constants/entrevistas.constants';
import type { CatoliderActivo, CitaVista, EstadoCita } from '../../types/entrevistas.types';

interface MatrizCitasCatoliderProps {
  horas: string[];
  catolideres: CatoliderActivo[];
  citas: CitaVista[];
}

const CELDA_POR_ESTADO: Record<EstadoCita, string> = {
  PROGRAMADA: 'bg-white border-l-4 border-l-cato-navy',
  ASISTIO: 'bg-semaforo-green-bg border-l-4 border-l-semaforo-green-border',
  NO_ASISTIO: 'bg-semaforo-red-bg border-l-4 border-l-semaforo-red-border',
  REPROGRAMADA: 'bg-semaforo-amber-bg border-l-4 border-l-semaforo-amber-border',
};

/** Citas que ocupan al entrevistador en su bloque (las "por reprogramar" liberan el bloque). */
function ocupaBloque(cita: CitaVista): boolean {
  return cita.estado !== 'REPROGRAMADA';
}

const MAX_CITAS_POR_BLOQUE = 4;

/** Matriz del día: bloques (filas) × Catolíder entrevistador (columnas), con totales. */
export const MatrizCitasCatolider: FC<MatrizCitasCatoliderProps> = ({ horas, catolideres, citas }) => {
  const porCelda = new Map(citas.map((c) => [`${c.hora}|${c.catoliderId ?? 0}`, c]));
  const sinAsignar = citas.filter((c) => c.catoliderId === null || !catolideres.some((l) => l.userId === c.catoliderId));
  const usadosPorHora = (hora: string) => citas.filter((c) => c.hora === hora && ocupaBloque(c)).length;
  const citasPorCatolider = (id: number) => citas.filter((c) => c.catoliderId === id && ocupaBloque(c)).length;
  const capacidad = Math.min(catolideres.length, MAX_CITAS_POR_BLOQUE);

  return (
    <section className="cato-card space-y-4">
      <header className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="text-lg">Matriz de citas por Catolíder</h2>
          <p className="text-xs text-cato-muted">
            {catolideres.length} entrevistador(es) activo(s) · máximo {capacidad} cita(s) por horario
          </p>
        </div>
        <ul className="flex flex-wrap gap-2 text-[11px]" aria-label="Leyenda de estados">
          {(Object.keys(CELDA_POR_ESTADO) as EstadoCita[]).map((estado) => (
            <li key={estado} className="inline-flex items-center gap-1">
              <span className={cn('w-3 h-3 rounded-sm', CELDA_POR_ESTADO[estado])} />
              {ESTADO_CITA[estado].etiqueta}
            </li>
          ))}
        </ul>
      </header>
      {capacidad === 0 ? (
        <p className="text-sm text-cato-muted">No hay Catolíderes activos asignados en esta gestión.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-cato-surface-header">
                <th className="sticky left-0 bg-cato-surface-header border border-cato-border-table px-3 py-2 text-left text-xs font-semibold text-cato-slate">
                  Hora
                </th>
                {catolideres.map((l) => (
                  <th key={l.userId} className="border border-cato-border-table px-3 py-2 text-left text-xs font-semibold text-cato-slate whitespace-nowrap">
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
                return (
                  <tr key={hora}>
                    <td className="sticky left-0 bg-white border border-cato-border-table px-3 py-1.5 font-semibold text-cato-navy">
                      {hora}
                    </td>
                    {catolideres.map((l) => {
                      const cita = porCelda.get(`${hora}|${l.userId}`);
                      return (
                        <td
                          key={l.userId}
                          data-estado={cita?.estado ?? 'LIBRE'}
                          className={cn(
                            'border border-cato-border-table px-3 py-1.5 align-top min-w-[180px]',
                            cita && CELDA_POR_ESTADO[cita.estado],
                          )}
                        >
                          {cita ? (
                            <div className="space-y-0.5">
                              <p className="font-medium text-cato-text truncate">{cita.postulante.nombreCompleto}</p>
                              <p className="text-[11px] text-cato-muted">{ESTADO_CITA[cita.estado].etiqueta}</p>
                            </div>
                          ) : (
                            <span className="text-xs text-cato-muted">Libre</span>
                          )}
                        </td>
                      );
                    })}
                    <td
                      data-testid={`cupos-${hora}`}
                      className={cn(
                        'border border-cato-border-table px-3 py-1.5 text-center text-xs font-bold',
                        usados >= capacidad ? 'text-semaforo-red-text' : usados > 0 ? 'text-semaforo-amber-text' : 'text-cato-muted',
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
                  {citas.filter(ocupaBloque).length}/{capacidad * horas.length}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}
      {sinAsignar.length > 0 && (
        <p className="text-xs text-cato-muted">
          {sinAsignar.length} cita(s) con un entrevistador que ya no está activo; aparecen en la lista diaria.
        </p>
      )}
    </section>
  );
};

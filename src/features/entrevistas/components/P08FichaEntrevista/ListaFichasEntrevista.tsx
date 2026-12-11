import type { FC } from 'react';
import { Search } from 'lucide-react';
import { AlertBanner } from '../../../../components/feedback/AlertBanner';
import { DICTAMEN_ENTREVISTA } from '../../constants/entrevistas.constants';
import { useEntrevistar } from '../../hooks/useEntrevistar';
import { useListaFichas } from '../../hooks/useFichaEntrevista';
import { formatearFechaHora } from '../../utils/fechas';
import { AccionFicha } from '../AccionFicha';
import { EstadoCarga } from '../EstadoCarga';

/**
 * P-08 (listado): citas de la gestión con la ficha pendiente. "Entrevistar"
 * asigna al usuario actual como entrevistador y abre la ficha directamente.
 */
export const ListaFichasEntrevista: FC = () => {
  const { datos, cargando, error, recargar, busqueda } = useListaFichas();
  const entrevista = useEntrevistar();
  const pendientes = datos?.filter((cita) => !cita.fichaFinalizada);

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1>Fichas de entrevista</h1>
          <p className="text-sm text-cato-muted mt-1">
            Entrevistas pendientes de completar. Pulsa «Entrevistar» para abrir la ficha del postulante.
          </p>
        </div>
        <label className="relative w-full sm:w-72">
          <span className="sr-only">Buscar por nombre o CI</span>
          <Search className="w-4 h-4 text-cato-muted absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="search"
            value={busqueda.texto}
            onChange={(e) => busqueda.setTexto(e.target.value)}
            placeholder="Buscar por nombre o CI"
            className="cato-input pl-9 w-full"
          />
        </label>
      </header>

      {entrevista.error && (
        <AlertBanner type="danger" onClose={entrevista.limpiarError}>
          {entrevista.error}
        </AlertBanner>
      )}

      <EstadoCarga cargando={cargando && !datos} error={error} onReintentar={recargar} />

      {pendientes && (
        <section className="cato-card p-0 overflow-hidden">
          {pendientes.length === 0 ? (
            <p className="p-6 text-sm text-cato-muted">
              {busqueda.aplicada
                ? `No hay entrevistas que coincidan con «${busqueda.aplicada}».`
                : 'No hay fichas de entrevista pendientes en esta gestión.'}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-cato-surface-header text-left text-xs font-semibold text-cato-slate uppercase">
                  <tr>
                    <th className="px-4 py-3">Entrevistado</th>
                    <th className="px-4 py-3">Fecha y hora</th>
                    <th className="px-4 py-3">Entrevistador</th>
                    <th className="px-4 py-3">Proyecto sugerido</th>
                    <th className="px-4 py-3">Veredicto</th>
                    <th className="px-4 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-cato-border">
                  {pendientes.map((cita) => (
                    <tr key={cita.id} data-testid={`ficha-${cita.id}`}>
                      <td className="px-4 py-3">
                        <p className="font-medium text-cato-text">{cita.postulante.nombreCompleto}</p>
                        <p className="text-xs text-cato-muted">
                          CI {cita.postulante.ci} · {cita.postulante.carrera}
                        </p>
                      </td>
                      <td className="px-4 py-3 capitalize">{formatearFechaHora(cita.fechaHora)}</td>
                      <td className="px-4 py-3">
                        {cita.catoliderNombre ?? <span className="badge-semaforo-amber">Pendiente</span>}
                      </td>
                      <td className="px-4 py-3">{cita.proyectoSugeridoNombre ?? '—'}</td>
                      <td className="px-4 py-3">
                        {cita.dictamen ? (
                          <span className={DICTAMEN_ENTREVISTA[cita.dictamen].clase}>
                            {DICTAMEN_ENTREVISTA[cita.dictamen].etiqueta}
                          </span>
                        ) : (
                          <span className="text-xs text-cato-muted">Sin veredicto</span>
                        )}
                        {cita.fichaFinalizada && <p className="text-[11px] text-cato-muted mt-1">Finalizada</p>}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <AccionFicha
                          cita={cita}
                          procesandoId={entrevista.procesandoId}
                          onEntrevistar={(id) => void entrevista.entrevistar(id)}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </div>
  );
};

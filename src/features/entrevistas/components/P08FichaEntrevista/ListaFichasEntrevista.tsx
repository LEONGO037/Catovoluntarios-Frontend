import { useConfirmation } from '../../../../components/feedback/useConfirmation';
import { useState, type FC } from 'react';
import { Link } from 'react-router-dom';
import { entrevistasApi } from '../../../../services/entrevistas.service';
import { Button } from '../../../../components/ui/Button';
import type { CitaVista } from '../../types/entrevistas.types';
import { Search } from 'lucide-react';
import { AlertBanner } from '../../../../components/feedback/AlertBanner';
import { DICTAMEN_ENTREVISTA, ESTADO_CITA } from '../../constants/entrevistas.constants';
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
  const { confirm, confirmation } = useConfirmation();
  const [dia, setDia] = useState('');
  const [soloPendientes, setSoloPendientes] = useState(false);
  const [procesando, setProcesando] = useState<number | null>(null);
  const [aviso, setAviso] = useState('');
  const [errorAccion, setErrorAccion] = useState('');
  const pendientes = datos?.filter((cita) => (!dia || cita.fecha === dia) && (!soloPendientes || !cita.fichaFinalizada))
    .sort((a, b) => a.fechaHora.localeCompare(b.fechaHora) || a.id - b.id);
  async function liberarTurno(cita: CitaVista) {
    if (!await confirm(`¿Marcar que ${cita.postulante.nombreCompleto} no asistió y dejarlo disponible para otro turno?`)) return;
    setProcesando(cita.id);
    setErrorAccion('');
    try {
      await entrevistasApi.cambiarEstado(cita.id, 'NO_ASISTIO');
      setAviso('El postulante está disponible para elegir otro turno en Agendar citas. Se conserva su registro de entrevista.');
      await recargar();
    } catch (e) { setErrorAccion(e instanceof Error ? e.message : 'No se pudo liberar el turno.'); }
    finally { setProcesando(null); }
  }

  return (
    <div className="space-y-6">
      {confirmation}
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="page-title">Fichas de entrevista</h1>
          <p className="text-sm text-cato-muted mt-1">
            Todos los postulantes con cita, ordenados por fecha y hora. Filtra por día para organizar las entrevistas.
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
      <div className="cato-card flex flex-wrap items-end gap-4">
        <label className="text-sm text-cato-navy">Día de entrevista
          <input type="date" aria-label="Día de entrevista" className="cato-input block mt-1" value={dia} onChange={(e) => setDia(e.target.value)} />
        </label>
        <Button variant="outline" onClick={() => setDia('')}>Todos los días</Button>
        <label className="text-sm text-cato-muted flex gap-2 items-center"><input type="checkbox" checked={soloPendientes} onChange={(e) => setSoloPendientes(e.target.checked)} />Solo fichas pendientes</label>
      </div>
      {aviso && <AlertBanner type="success">{aviso} <Link to="/entrevistas" className="underline">Agendar nuevo turno</Link></AlertBanner>}
      {errorAccion && <AlertBanner type="danger">{errorAccion}</AlertBanner>}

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
                : 'No hay citas que coincidan con los filtros en esta gestión.'}
            </p>
          ) : (
            <div className="overflow-x-auto" tabIndex={0}>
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
                      <td className="px-4 py-3">
                        {cita.proyectosSugeridos && cita.proyectosSugeridos.length > 0 ? (
                          <div className="flex flex-wrap gap-1">
                            {cita.proyectosSugeridos.map((p, idx) => (
                              <span
                                key={p.id}
                                className="inline-flex items-center gap-1 rounded-full border border-cato-border bg-cato-canvas px-2 py-0.5 text-xs font-medium text-cato-navy"
                              >
                                <span className="font-bold text-cato-slate">{idx + 1}.</span>
                                {p.nombre}
                              </span>
                            ))}
                          </div>
                        ) : (
                          cita.proyectoSugeridoNombre ?? '—'
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {cita.dictamen ? (
                          <span className={DICTAMEN_ENTREVISTA[cita.dictamen].clase}>
                            {DICTAMEN_ENTREVISTA[cita.dictamen].etiqueta}
                          </span>
                        ) : (
                          <span className="text-xs text-cato-muted">Sin veredicto</span>
                        )}
                        {cita.fichaFinalizada && <p className="text-xs text-cato-muted mt-1">Finalizada</p>}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span className={ESTADO_CITA[cita.estado].clase}>{ESTADO_CITA[cita.estado].etiqueta}</span>
                        <div className="flex flex-wrap justify-end gap-2 mt-2">
                        <AccionFicha
                          cita={cita}
                          procesandoId={entrevista.procesandoId}
                          onEntrevistar={(id) => void entrevista.entrevistar(id)}
                        />
                        {cita.puedeGestionar && !cita.fichaRegistrada && !cita.fichaFinalizada && cita.estado === 'PROGRAMADA' && (
                          <Button variant="outline" size="sm" disabled={procesando !== null} onClick={() => void liberarTurno(cita)}>No asistió · Reasignar turno</Button>
                        )}
                        {(cita.estado === 'NO_ASISTIO' || cita.estado === 'REPROGRAMADA') && <Link className="btn-outline text-xs" to="/entrevistas">Asignar nuevo turno</Link>}
                        </div>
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

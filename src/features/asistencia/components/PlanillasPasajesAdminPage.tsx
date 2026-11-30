import React, { useState } from 'react';
import {
  Coins,
  Building2,
  CheckCircle2,
  Search,
  Download,
  Lock,
  FileCheck2,
  AlertCircle,
  Loader2,
  FileSpreadsheet,
} from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { Modal } from '../../../components/ui/Modal';
import { useActiveSemester } from '../../../components/layout/active-semester';
import { asistenciaApi, mensajeDeError } from '../../../services/asistencia.service';
import { usePlanillasPasajes } from '../hooks/usePlanillasPasajes';
import { SelectorMes, mesActual } from './SelectorMes';
import type { EstadoPago, FilaPlanillaMacro } from '../types/asistencia.types';

const ESTADO_PAGO: Record<EstadoPago, { texto: string; clase: string }> = {
  PENDIENTE_FIRMA: { texto: 'Pendiente de firma', clase: 'bg-amber-50 text-amber-800 border-amber-200' },
  FIRMADO_RECIBI_CONFORME: { texto: 'Firmado', clase: 'bg-blue-50 text-cato-navy border-blue-200' },
  DESEMBOLSADO: { texto: 'Entregado', clase: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
};

/**
 * P-17 · Administración Pastoral: concilia el mes con la planilla física del supervisor,
 * revisa la planilla macro por proyecto (días validados × tarifa fija), descarga el Excel
 * oficial y registra la entrega de pasajes.
 */
export const PlanillasPasajesAdminPage: React.FC = () => {
  const semestre = useActiveSemester();
  const [{ mes, anio }, setPeriodo] = useState(mesActual);
  const { resumen, proyectoId, setProyectoId, planilla, cargando, error, setError, recargar } = usePlanillasPasajes(semestre, mes, anio);

  const [busqueda, setBusqueda] = useState('');
  const [toast, setToast] = useState<string | null>(null);
  const [trabajando, setTrabajando] = useState<string | null>(null);
  const [conciliando, setConciliando] = useState(false);
  const [reporte, setReporte] = useState<File | null>(null);
  const [observaciones, setObservaciones] = useState('');

  const filtro = { mes, anio, semestre };
  const termino = busqueda.toLowerCase();
  const filas = (planilla?.filas ?? []).filter(
    (f) => f.nombre.toLowerCase().includes(termino) || f.ci.includes(busqueda),
  );
  const conciliado = planilla?.estado === 'CONCILIADO';

  const avisar = (texto: string) => {
    setToast(texto);
    setTimeout(() => setToast(null), 4000);
  };

  const ejecutar = async (clave: string, accion: () => Promise<string | void>) => {
    setTrabajando(clave);
    setError(null);
    try {
      const msg = await accion();
      if (msg) avisar(msg);
    } catch (err: unknown) {
      setError(mensajeDeError(err, 'No se pudo completar la acción.'));
    } finally {
      setTrabajando(null);
    }
  };

  const conciliar = () =>
    ejecutar('conciliar', async () => {
      if (!proyectoId) return;
      const r = await asistenciaApi.conciliar(proyectoId, mes, anio, reporte, observaciones.trim() || undefined);
      setConciliando(false);
      setReporte(null);
      setObservaciones('');
      await recargar();
      return r.message;
    });

  const marcarEntregado = (fila?: FilaPlanillaMacro) =>
    ejecutar(fila ? `pago-${fila.asignacionId}` : 'pago-todos', async () => {
      if (!proyectoId) return;
      const r = await asistenciaApi.estadoPago(proyectoId, mes, anio, 'DESEMBOLSADO', fila ? [fila.asignacionId] : undefined);
      await recargar();
      return r.message;
    });

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full border border-emerald-200 inline-flex items-center gap-1.5">
            <Coins className="w-3.5 h-3.5 text-emerald-700" />
            Administración Pastoral · Finanzas
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-cato-navy mt-2">Planillas de Reposición de Pasajes</h1>
          <p className="text-sm text-cato-muted mt-0.5">
            Días presenciales validados × tarifa fija de cada proyecto receptor · Gestión {semestre}.
          </p>
        </div>
        <SelectorMes mes={mes} anio={anio} onChange={(m, a) => setPeriodo({ mes: m, anio: a })} />
      </div>

      {toast && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl flex items-center gap-2 text-sm font-semibold shadow-sm">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{toast}</span>
        </div>
      )}
      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-800 px-4 py-3 rounded-xl flex items-center gap-2 text-sm">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-cato-border p-4 shadow-card">
          <p className="text-xs text-cato-muted font-medium">Monto Total del Mes</p>
          <p className="text-2xl font-black text-emerald-700 mt-1">{resumen?.totales.monto ?? 0} Bs</p>
        </div>
        <div className="bg-white rounded-2xl border border-cato-border p-4 shadow-card">
          <p className="text-xs text-cato-muted font-medium">Días Presenciales Validados</p>
          <p className="text-2xl font-black text-cato-navy mt-1">{resumen?.totales.dias ?? 0}</p>
        </div>
        <div className="bg-white rounded-2xl border border-cato-border p-4 shadow-card">
          <p className="text-xs text-cato-muted font-medium">Proyectos Conciliados</p>
          <p className="text-2xl font-black text-cato-navy mt-1">
            {resumen?.totales.proyectosConciliados ?? 0} / {resumen?.proyectos.length ?? 0}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[320px_1fr] gap-6">
        {/* Proyectos del mes */}
        <div className="bg-white rounded-2xl border border-cato-border shadow-card overflow-hidden h-fit">
          <div className="p-4 border-b border-cato-border flex items-center gap-2">
            <Building2 className="w-5 h-5 text-cato-navy" />
            <h2 className="font-bold text-base text-cato-navy">Proyectos · {resumen?.mesNombre ?? ''} {anio}</h2>
            {cargando && <Loader2 className="w-4 h-4 animate-spin text-cato-muted" />}
          </div>
          <ul className="divide-y divide-cato-border max-h-[520px] overflow-y-auto">
            {(resumen?.proyectos ?? []).map((p) => (
              <li key={p.proyectoId}>
                <button
                  type="button"
                  onClick={() => setProyectoId(p.proyectoId)}
                  className={`w-full text-left px-4 py-3 hover:bg-gray-50 ${p.proyectoId === proyectoId ? 'bg-blue-50/70 border-l-4 border-cato-gold' : ''}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-cato-navy line-clamp-1">{p.nombre}</span>
                    {p.conciliado ? (
                      <Lock className="w-3.5 h-3.5 text-cato-navy shrink-0" />
                    ) : p.pendientesRevision > 0 ? (
                      <span className="text-[10px] font-bold bg-amber-100 text-amber-800 rounded-full px-2">{p.pendientesRevision}</span>
                    ) : null}
                  </div>
                  <div className="text-xs text-cato-muted mt-0.5">
                    {p.dias} días · {p.monto} Bs · tarifa {p.tarifaPasaje} Bs
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Planilla del proyecto */}
        <div className="bg-white rounded-2xl border border-cato-border shadow-card overflow-hidden">
          <div className="p-4 border-b border-cato-border space-y-3">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <h2 className="font-bold text-base text-cato-navy">{planilla?.proyecto.nombre ?? 'Selecciona un proyecto'}</h2>
                {planilla && (
                  <p className="text-xs text-cato-muted">
                    Tarifa fija {planilla.proyecto.tarifaPasaje} Bs/día · Catolíder {planilla.proyecto.catolider ?? '—'} ·{' '}
                    {conciliado ? (
                      <span className="font-bold text-cato-navy">Conciliado (inmutable)</span>
                    ) : (
                      <span className="font-bold text-amber-700">Preliminar</span>
                    )}
                  </p>
                )}
              </div>
              {planilla && (
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    leftIcon={<FileSpreadsheet className="w-4 h-4" />}
                    isLoading={trabajando === 'excel'}
                    onClick={() => void ejecutar('excel', () => asistenciaApi.descargarPlanillaMacro(planilla.proyecto.id, filtro))}
                    disabled={planilla.filas.length === 0}
                  >
                    Excel planilla macro
                  </Button>
                  {conciliado ? (
                    <Button
                      variant="secondary"
                      size="sm"
                      leftIcon={<CheckCircle2 className="w-4 h-4" />}
                      isLoading={trabajando === 'pago-todos'}
                      onClick={() => void marcarEntregado()}
                      disabled={planilla.filas.every((f) => f.estadoPago === 'DESEMBOLSADO')}
                    >
                      Marcar todo entregado
                    </Button>
                  ) : (
                    <Button
                      variant="primary"
                      size="sm"
                      leftIcon={<FileCheck2 className="w-4 h-4" />}
                      onClick={() => setConciliando(true)}
                      disabled={planilla.pendientesRevision > 0 || planilla.filas.length === 0}
                      title={planilla.pendientesRevision > 0 ? 'Hay registros sin revisar por el Catolíder' : undefined}
                    >
                      Conciliar mes
                    </Button>
                  )}
                </div>
              )}
            </div>
            {planilla && !conciliado && planilla.pendientesRevision > 0 && (
              <div className="bg-amber-50 border border-amber-200 text-amber-800 px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                {planilla.pendientesRevision} registro(s) aún sin revisar por el Catolíder. Deben aprobarse u observarse antes de conciliar.
              </div>
            )}
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-cato-muted absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Buscar voluntario o CI..."
                className="w-full pl-9 pr-3 py-1.5 text-xs border border-cato-border rounded-lg focus:outline-none focus:ring-2 focus:ring-cato-navy/20"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-cato-canvas border-b border-cato-border text-[11px] uppercase text-cato-muted font-bold">
                  <th className="py-3 px-4">Catovoluntario</th>
                  <th className="py-3 px-4">CI</th>
                  <th className="py-3 px-4">Días</th>
                  <th className="py-3 px-4">Horas</th>
                  <th className="py-3 px-4">Tarifa</th>
                  <th className="py-3 px-4">Total (Bs)</th>
                  <th className="py-3 px-4">Pago</th>
                  <th className="py-3 px-4 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cato-border text-sm">
                {filas.map((f) => {
                  const pago = f.estadoPago ? ESTADO_PAGO[f.estadoPago] : null;
                  return (
                    <tr key={f.asignacionId} className="hover:bg-gray-50/70">
                      <td className="py-3 px-4">
                        <div className="font-bold text-cato-navy">{f.nombre}</div>
                        <div className="text-xs text-cato-muted">{f.carrera}</div>
                      </td>
                      <td className="py-3 px-4 text-xs text-cato-muted">{f.ci}</td>
                      <td className="py-3 px-4 font-semibold">{f.dias}</td>
                      <td className="py-3 px-4 text-xs">{f.horasPresenciales} h</td>
                      <td className="py-3 px-4 text-xs text-cato-muted">{f.tarifa} Bs</td>
                      <td className="py-3 px-4 font-black text-cato-navy">{f.monto} Bs</td>
                      <td className="py-3 px-4">
                        {pago ? (
                          <span className={`text-[11px] font-bold border px-2.5 py-0.5 rounded-full ${pago.clase}`}>{pago.texto}</span>
                        ) : (
                          <span className="text-[11px] font-bold bg-gray-50 text-cato-muted border border-cato-border px-2.5 py-0.5 rounded-full">
                            Sin conciliar
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex gap-1.5">
                          <Button
                            variant="ghost"
                            size="sm"
                            leftIcon={<Download className="w-3.5 h-3.5" />}
                            isLoading={trabajando === `xls-${f.asignacionId}`}
                            onClick={() =>
                              void ejecutar(`xls-${f.asignacionId}`, () =>
                                asistenciaApi.descargarPlanillaIndividual(f.voluntarioId, planilla!.proyecto.id, filtro),
                              )
                            }
                          >
                            Recibí conforme
                          </Button>
                          {conciliado && f.estadoPago !== 'DESEMBOLSADO' && (
                            <Button
                              variant="outline"
                              size="sm"
                              isLoading={trabajando === `pago-${f.asignacionId}`}
                              onClick={() => void marcarEntregado(f)}
                            >
                              Marcar entregado
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {filas.length === 0 && (
                  <tr>
                    <td colSpan={8} className="py-10 text-center text-sm text-cato-muted">
                      {planilla ? 'No hay jornadas presenciales validadas en este mes.' : 'Selecciona un proyecto receptor.'}
                    </td>
                  </tr>
                )}
              </tbody>
              {planilla && planilla.filas.length > 0 && (
                <tfoot>
                  <tr className="bg-cato-canvas border-t border-cato-border text-sm font-black text-cato-navy">
                    <td className="py-3 px-4" colSpan={2}>
                      TOTAL · {planilla.totales.voluntarios} voluntario(s)
                    </td>
                    <td className="py-3 px-4">{planilla.totales.dias}</td>
                    <td className="py-3 px-4">{planilla.totales.horasPresenciales} h</td>
                    <td />
                    <td className="py-3 px-4">{planilla.totales.monto} Bs</td>
                    <td className="py-3 px-4 text-xs font-semibold text-cato-muted" colSpan={2}>
                      {planilla.totales.montoEnLetras}
                    </td>
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        </div>
      </div>

      <Modal
        isOpen={conciliando}
        onClose={() => setConciliando(false)}
        title="Conciliar asistencias del mes"
        subtitle={planilla ? `${planilla.proyecto.nombre} · ${planilla.mesNombre} ${anio}` : undefined}
        maxWidth="md"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setConciliando(false)}>
              Cancelar
            </Button>
            <Button variant="primary" onClick={() => void conciliar()} isLoading={trabajando === 'conciliar'}>
              Conciliar y bloquear el mes
            </Button>
          </div>
        }
      >
        <div className="space-y-4 text-sm">
          <p className="text-cato-slate">
            Cruza las asistencias aprobadas por el Catolíder con la planilla física firmada por el supervisor del centro.
            Al conciliar se generan las liquidaciones (<strong>{planilla?.totales.dias ?? 0} días · {planilla?.totales.monto ?? 0} Bs</strong>)
            y el mes queda <strong>bloqueado</strong> para nuevos registros (RNF-06).
          </p>
          <div>
            <label className="block font-semibold text-cato-navy mb-1.5" htmlFor="reporte-supervisor">
              Planilla firmada por el supervisor (PDF o imagen, opcional)
            </label>
            <input
              id="reporte-supervisor"
              type="file"
              accept="application/pdf,image/jpeg,image/png,image/webp"
              onChange={(e) => setReporte(e.target.files?.[0] ?? null)}
              className="block w-full text-xs"
            />
          </div>
          <div>
            <label className="block font-semibold text-cato-navy mb-1.5" htmlFor="obs-conciliacion">
              Observaciones (opcional)
            </label>
            <textarea
              id="obs-conciliacion"
              value={observaciones}
              onChange={(e) => setObservaciones(e.target.value)}
              rows={3}
              maxLength={1000}
              className="w-full border border-cato-border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-cato-navy/20"
            />
          </div>
        </div>
      </Modal>
    </div>
  );
};

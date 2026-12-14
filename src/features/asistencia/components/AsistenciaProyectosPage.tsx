import React, { useState } from 'react';
import {
  Clock,
  CheckCircle2,
  XCircle,
  Search,
  Building2,
  UserCheck,
  Lock,
  Loader2,
  AlertCircle,
  Download,
  Users,
} from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { Modal } from '../../../components/ui/Modal';
import { useActiveSemester } from '../../../components/layout/active-semester';
import { useAuth } from '../../auth/hooks/useAuth';
import { asistenciaApi, mensajeDeError } from '../../../services/asistencia.service';
import { useAsistenciaProyecto } from '../hooks/useAsistenciaProyecto';
import { SelectorMes, mesActual } from './SelectorMes';
import { EstadoAsistenciaBadge, TipoActividadBadge, formatoFecha } from './EstadoAsistenciaBadge';
import type { RegistroConVoluntario } from '../types/asistencia.types';

/** P-16 · Catolíder (consulta de aprobación externa) / Admin Pastoral (gestión). */
export const AsistenciaProyectosPage: React.FC = () => {
  const { user } = useAuth();
  const puedeValidar = user?.rol === 'ADMIN_PASTORAL';
  const semestre = useActiveSemester();
  const [{ mes, anio }, setPeriodo] = useState(mesActual);
  const { proyectos, proyectoId, setProyectoId, datos, cargando, error, validar } = useAsistenciaProyecto(semestre, mes, anio);

  const [busqueda, setBusqueda] = useState('');
  const [toast, setToast] = useState<{ tipo: 'ok' | 'error'; texto: string } | null>(null);
  const [observando, setObservando] = useState<RegistroConVoluntario | null>(null);
  const [motivo, setMotivo] = useState('');
  const [procesando, setProcesando] = useState<number | null>(null);
  const [descargandoVolId, setDescargandoVolId] = useState<number | null>(null);

  const descargarPlanillaIndividual = async (voluntarioId: number) => {
    if (!datos) return;
    setDescargandoVolId(voluntarioId);
    try {
      await asistenciaApi.descargarPlanillaIndividual(voluntarioId, datos.proyecto.id, { mes, anio, semestre });
    } catch (err: unknown) {
      mostrar('error', mensajeDeError(err, 'No se pudo descargar la planilla individual.'));
    } finally {
      setDescargandoVolId(null);
    }
  };

  const proyectoNombre = proyectos.find((p) => p.id === proyectoId)?.nombre ?? 'Sin proyecto asignado';
  const bloqueado = Boolean(datos?.conciliado);
  const termino = busqueda.toLowerCase();
  const filtrados = (datos?.registros ?? []).filter(
    (r) => r.voluntario.nombre.toLowerCase().includes(termino) || r.tareas.toLowerCase().includes(termino),
  );

  const mostrar = (tipo: 'ok' | 'error', texto: string) => {
    setToast({ tipo, texto });
    setTimeout(() => setToast(null), 4000);
  };

  const aprobar = async (r: RegistroConVoluntario) => {
    setProcesando(r.id);
    try {
      mostrar('ok', await validar(r.id, true));
    } catch (err: unknown) {
      mostrar('error', mensajeDeError(err, 'No se pudo aprobar el registro.'));
    } finally {
      setProcesando(null);
    }
  };

  const confirmarObservacion = async () => {
    if (!observando || !motivo.trim()) return;
    setProcesando(observando.id);
    try {
      mostrar('ok', await validar(observando.id, false, motivo.trim()));
      setObservando(null);
      setMotivo('');
    } catch (err: unknown) {
      mostrar('error', mensajeDeError(err, 'No se pudo observar el registro.'));
    } finally {
      setProcesando(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-red-800 bg-red-100 px-3 py-1 rounded-full border border-red-200 inline-flex items-center gap-1.5">
            <UserCheck className="w-3.5 h-3.5 text-red-700" />
            Catolíder · {proyectoNombre}
          </span>
          <h1 className="page-title mt-2">Asistencia de Mis Proyectos</h1>
          <p className="text-sm text-cato-muted mt-0.5">
            {puedeValidar
              ? `Supervisa y valida los registros de horas de los Catovoluntarios asignados · Gestión ${semestre}.`
              : `Consulta los rangos de horas de los Catovoluntarios de tus proyectos y verifica si fueron aprobados u observados por el encargado externo · Gestión ${semestre}.`}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {proyectos.length > 1 && (
            <select
              aria-label="Proyecto"
              value={proyectoId ?? ''}
              onChange={(e) => setProyectoId(Number(e.target.value))}
              className="text-sm font-semibold text-cato-navy bg-white border border-cato-border rounded-xl px-3 py-2 shadow-sm"
            >
              {proyectos.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nombre} {p.pendientesAprobacion ? `(${p.pendientesAprobacion} pendientes)` : ''}
                </option>
              ))}
            </select>
          )}
          <SelectorMes mes={mes} anio={anio} onChange={(m, a) => setPeriodo({ mes: m, anio: a })} />
        </div>
      </div>

      {toast && (
        <div
          className={`px-4 py-3 rounded-xl flex items-center gap-2 text-sm font-semibold shadow-sm border ${
            toast.tipo === 'ok' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          {toast.tipo === 'ok' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
          <span>{toast.texto}</span>
        </div>
      )}

      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-800 px-4 py-3 rounded-xl flex items-center gap-2 text-sm">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {error}
        </div>
      )}

      {!cargando && proyectos.length === 0 && !error && (
        <div className="bg-white rounded-2xl border border-cato-border p-8 text-center text-sm text-cato-muted shadow-card">
          Aún no tienes proyectos receptores asignados como Catolíder en esta gestión.
        </div>
      )}

      {datos && (
        <>
          {bloqueado && (
            <div className="bg-blue-50 border border-blue-200 text-cato-navy px-4 py-3 rounded-xl flex items-center gap-2 text-sm font-semibold">
              <Lock className="w-4 h-4 shrink-0" />
              Este mes ya fue conciliado por Pastoral: los registros son de solo lectura (RNF-06).
            </div>
          )}

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Pendientes de revisar', valor: datos.kpis.pendientes, clase: 'text-amber-700' },
              { label: 'Aprobados', valor: datos.kpis.aprobados, clase: 'text-emerald-700' },
              { label: 'Observados', valor: datos.kpis.observados, clase: 'text-rose-700' },
              { label: 'Horas presenciales', valor: `${datos.kpis.horasPresenciales} h`, clase: 'text-cato-navy' },
            ].map((k) => (
              <div key={k.label} className="bg-white rounded-2xl border border-cato-border p-4 shadow-card">
                <p className="text-xs text-cato-muted font-medium">{k.label}</p>
                <p className={`text-2xl font-black mt-1 ${k.clase}`}>{k.valor}</p>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-2xl border border-cato-border shadow-card overflow-hidden">
            <div className="p-4 border-b border-cato-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-cato-gold" />
                <h2 className="font-bold text-base text-cato-navy">Registros de Jornada</h2>
                {cargando && <Loader2 className="w-4 h-4 animate-spin text-cato-muted" />}
              </div>
              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-cato-muted absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  placeholder="Buscar voluntario o actividad..."
                  className="w-full pl-9 pr-3 py-1.5 text-xs border border-cato-border rounded-lg focus:outline-none focus:ring-2 focus:ring-cato-navy/20"
                />
              </div>
            </div>

            <div className="overflow-x-auto" tabIndex={0}>
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-cato-canvas border-b border-cato-border text-xs uppercase text-cato-muted font-bold">
                    <th className="py-3 px-4">Catovoluntario</th>
                    <th className="py-3 px-4">Fecha</th>
                    <th className="py-3 px-4">Horario</th>
                    <th className="py-3 px-4">Horas</th>
                    <th className="py-3 px-4">Actividad</th>
                    <th className="py-3 px-4">Estado de Aprobación</th>
                    {puedeValidar && <th className="py-3 px-4 text-right">Validación</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-cato-border text-sm">
                  {filtrados.map((r) => {
                    const editable = !bloqueado && r.estado !== 'CONCILIADO_PASTORAL';
                    return (
                      <tr key={r.id} className="hover:bg-gray-50/70 align-top">
                        <td className="py-3 px-4">
                          <div className="font-bold text-cato-navy">{r.voluntario.nombre}</div>
                          <div className="text-xs text-cato-muted">{r.voluntario.carrera}</div>
                        </td>
                        <td className="py-3 px-4 text-xs font-semibold whitespace-nowrap">{formatoFecha(r.fecha)}</td>
                        <td className="py-3 px-4 text-xs text-cato-muted whitespace-nowrap">
                          {r.horaIngreso} – {r.horaSalida}
                        </td>
                        <td className="py-3 px-4 font-bold text-cato-navy whitespace-nowrap">{r.horas} h</td>
                        <td className="py-3 px-4 text-xs text-cato-slate max-w-xs space-y-1">
                          <TipoActividadBadge tipo={r.tipoActividad} />
                          <div>{r.tareas}</div>
                          {r.observaciones && <div className="text-rose-700">Obs.: {r.observaciones}</div>}
                        </td>
                        <td className="py-3 px-4">
                          <EstadoAsistenciaBadge estado={r.estado} />
                        </td>
                        {puedeValidar && (
                          <td className="py-3 px-4 text-right">
                            <div className="inline-flex gap-1.5">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => void aprobar(r)}
                                disabled={!editable || r.estado === 'APROBADO_CATOLIDER' || procesando === r.id}
                              >
                                Aprobar
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  setObservando(r);
                                  setMotivo(r.observaciones ?? '');
                                }}
                                disabled={!editable || procesando === r.id}
                                className="text-rose-600 hover:text-rose-700 hover:bg-rose-50"
                              >
                                Observar
                              </Button>
                            </div>
                          </td>
                        )}
                      </tr>
                    );
                  })}
                  {filtrados.length === 0 && (
                    <tr>
                      <td colSpan={puedeValidar ? 7 : 6} className="py-10 text-center text-sm text-cato-muted">
                        {cargando ? 'Cargando registros…' : 'No hay registros de jornada en este mes.'}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-cato-border shadow-card overflow-hidden">
            <div className="p-4 border-b border-cato-border flex items-center gap-2">
              <Users className="w-5 h-5 text-cato-navy" />
              <h2 className="font-bold text-base text-cato-navy">Avance por Catovoluntario</h2>
              <span className="text-xs text-cato-muted">· {datos.proyecto.nombre}</span>
            </div>
            <div className="overflow-x-auto" tabIndex={0}>
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-cato-canvas border-b border-cato-border text-xs uppercase text-cato-muted font-bold">
                    <th className="py-3 px-4">Catovoluntario</th>
                    <th className="py-3 px-4">Habilitado</th>
                    <th className="py-3 px-4">Días del mes</th>
                    <th className="py-3 px-4">Horas del mes</th>
                    <th className="py-3 px-4">Horas del semestre</th>
                    <th className="py-3 px-4">Pendientes</th>
                    <th className="py-3 px-4 text-right">Planilla individual</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cato-border text-sm">
                  {datos.voluntarios.map((v) => (
                    <tr key={v.asignacionId}>
                      <td className="py-3 px-4">
                        <div className="font-bold text-cato-navy">{v.nombre}</div>
                        <div className="text-xs text-cato-muted inline-flex items-center gap-1">
                          <Building2 className="w-3 h-3" />
                          {v.carrera || 'Carrera no registrada'}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        {v.habilitadoCampo ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs text-rose-700">
                            <XCircle className="w-4 h-4" /> Póliza o inducción pendiente
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 font-semibold">{v.diasPresencialesMes}</td>
                      <td className="py-3 px-4 font-semibold">{v.horasMes} h</td>
                      <td className="py-3 px-4 font-bold text-cato-navy">{v.horasSemestre} h</td>
                      <td className="py-3 px-4">{v.pendientes}</td>
                      <td className="py-3 px-4 text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          isLoading={descargandoVolId === v.usuarioId}
                          disabled={descargandoVolId !== null}
                          onClick={() => void descargarPlanillaIndividual(v.usuarioId)}
                          leftIcon={<Download className="w-3.5 h-3.5" />}
                        >
                          Planilla (.xlsx)
                        </Button>
                      </td>
                    </tr>
                  ))}
                  {datos.voluntarios.length === 0 && (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-sm text-cato-muted">
                        No hay Catovoluntarios activos en este proyecto para la gestión {semestre}.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      <Modal
        isOpen={Boolean(observando)}
        onClose={() => setObservando(null)}
        title="Observar registro de jornada"
        subtitle={observando ? `${observando.voluntario.nombre} · ${formatoFecha(observando.fecha)}` : undefined}
        maxWidth="md"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setObservando(null)}>
              Cancelar
            </Button>
            <Button variant="danger" onClick={() => void confirmarObservacion()} disabled={!motivo.trim()} isLoading={procesando !== null}>
              Registrar observación
            </Button>
          </div>
        }
      >
        <label className="block text-sm font-semibold text-cato-navy mb-1.5" htmlFor="motivo-observacion">
          Motivo de la observación
        </label>
        <textarea
          id="motivo-observacion"
          value={motivo}
          onChange={(e) => setMotivo(e.target.value)}
          rows={4}
          maxLength={1000}
          placeholder="Ej.: El horario no coincide con la planilla del supervisor del centro."
          className="w-full text-sm border border-cato-border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-cato-navy/20"
        />
        <p className="text-xs text-cato-muted mt-1">El Catovoluntario verá este motivo en su portal.</p>
      </Modal>
    </div>
  );
};

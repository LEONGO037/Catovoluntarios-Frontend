import React, { useCallback, useEffect, useState } from 'react';
import {
  Clock,
  Building2,
  Search,
  CheckCircle2,
  Calendar,
  Users,
  AlertCircle,
  Download,
  Loader2,
  Lock,
} from 'lucide-react';
import { useActiveSemester } from '../../../components/layout/active-semester';
import { Button } from '../../../components/ui/Button';
import { Modal } from '../../../components/ui/Modal';
import { asistenciaApi, mensajeDeError } from '../../../services/asistencia.service';
import type {
  AsistenciaProyectoResponse,
  RegistroConVoluntario,
} from '../../asistencia/types/asistencia.types';
import { SelectorMes, mesActual } from '../../asistencia/components/SelectorMes';
import {
  EstadoAsistenciaBadge,
  TipoActividadBadge,
  formatoFecha,
} from '../../asistencia/components/EstadoAsistenciaBadge';

/**
 * Encargado del Proyecto Receptor: consulta y aprueba/observa los registros de horas
 * de los Catovoluntarios asignados a su institución.
 */
export const ReceptorAsistenciaPage: React.FC = () => {
  const semestre = useActiveSemester();
  const [{ mes, anio }, setPeriodo] = useState(mesActual);
  const [datos, setDatos] = useState<AsistenciaProyectoResponse | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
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

  const cargar = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      const d = await asistenciaApi.receptor({ mes, anio, semestre });
      setDatos(d);
    } catch (err: unknown) {
      setDatos(null);
      setError(mensajeDeError(err, 'No se pudo cargar la asistencia de tu proyecto.'));
    } finally {
      setCargando(false);
    }
  }, [mes, anio, semestre]);

  useEffect(() => {
    void cargar();
  }, [cargar]);

  const mostrar = (tipo: 'ok' | 'error', texto: string) => {
    setToast({ tipo, texto });
    setTimeout(() => setToast(null), 4000);
  };

  const aprobar = async (r: RegistroConVoluntario) => {
    setProcesando(r.id);
    try {
      const res = await asistenciaApi.aprobar(r.id, true);
      mostrar('ok', res.message || 'Horas aprobadas correctamente.');
      await cargar();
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
      const res = await asistenciaApi.aprobar(observando.id, false, motivo.trim());
      mostrar('ok', res.message || 'Registro observado.');
      setObservando(null);
      setMotivo('');
      await cargar();
    } catch (err: unknown) {
      mostrar('error', mensajeDeError(err, 'No se pudo observar el registro.'));
    } finally {
      setProcesando(null);
    }
  };

  const bloqueado = Boolean(datos?.conciliado);
  const termino = busqueda.toLowerCase();
  const filtrados = (datos?.registros ?? []).filter(
    (r) =>
      r.voluntario.nombre.toLowerCase().includes(termino) ||
      r.tareas.toLowerCase().includes(termino),
  );
  const horasValidas = (datos?.registros ?? [])
    .filter((r) => r.estado !== 'OBSERVADO_CATOLIDER')
    .reduce((acc, r) => acc + r.horas, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-purple-800 bg-purple-100 px-3 py-1 rounded-full border border-purple-200 inline-flex items-center gap-1.5">
            <Building2 className="w-3.5 h-3.5 text-purple-700" />
            {datos?.proyecto.nombre ?? 'Proyecto receptor'} · Validación de Horas
          </span>
          <h1 className="page-title mt-2">
            Control y Aprobación de Asistencia
          </h1>
          <p className="text-sm text-cato-muted mt-0.5">
            Revisa y aprueba u observa los rangos de horas registrados por los catovoluntarios de tu institución.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <SelectorMes mes={mes} anio={anio} onChange={(m, a) => setPeriodo({ mes: m, anio: a })} />
        </div>
      </div>

      {toast && (
        <div
          className={`px-4 py-3 rounded-xl flex items-center gap-2 text-sm font-semibold shadow-sm border ${
            toast.tipo === 'ok'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          {toast.tipo === 'ok' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{toast.texto}</span>
        </div>
      )}

      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-800 px-4 py-3 rounded-xl flex items-center gap-2 text-sm">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {error}
        </div>
      )}

      {bloqueado && (
        <div className="bg-blue-50 border border-blue-200 text-cato-navy px-4 py-3 rounded-xl flex items-center gap-2 text-sm font-semibold">
          <Lock className="w-4 h-4 shrink-0" />
          Este mes ya fue conciliado por Pastoral: los registros son de solo lectura (RNF-06).
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-cato-border p-4 shadow-card flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-cato-muted font-medium">Voluntarios en Centro</p>
            <p className="text-xl font-black text-cato-navy">{datos?.voluntarios.length ?? 0}</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-cato-border p-4 shadow-card flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-cato-muted font-medium">Horas Válidas en el Mes</p>
            <p className="text-xl font-black text-cato-navy">{Math.round(horasValidas * 100) / 100} hrs</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-cato-border p-4 shadow-card flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-blue-100 text-cato-navy flex items-center justify-center">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-cato-muted font-medium">Gestión Activa</p>
            <p className="text-xl font-black text-cato-navy">{semestre}</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-cato-border shadow-card overflow-hidden">
        <div className="p-4 border-b border-cato-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <h2 className="font-bold text-base text-cato-navy">Historial de Asistencias del Centro</h2>
            {cargando && <Loader2 className="w-4 h-4 animate-spin text-cato-muted" />}
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-cato-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar voluntario o actividad..."
              className="w-full pl-9 pr-3 py-1.5 text-xs border border-cato-border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500/20"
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
                <th className="py-3 px-4">Actividad Realizada</th>
                <th className="py-3 px-4">Estado</th>
                <th className="py-3 px-4 text-right">Validación</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cato-border text-sm">
              {filtrados.map((item) => {
                const editable = !bloqueado && item.estado !== 'CONCILIADO_PASTORAL';
                return (
                  <tr key={item.id} className="hover:bg-gray-50/70 align-top">
                    <td className="py-3 px-4">
                      <div className="font-bold text-cato-navy">{item.voluntario.nombre}</div>
                      <div className="text-xs text-cato-muted">{item.voluntario.carrera}</div>
                    </td>
                    <td className="py-3 px-4 text-xs font-semibold text-cato-slate whitespace-nowrap">
                      {formatoFecha(item.fecha)}
                    </td>
                    <td className="py-3 px-4 text-xs text-cato-muted whitespace-nowrap">
                      {item.horaIngreso} – {item.horaSalida}
                    </td>
                    <td className="py-3 px-4 font-bold text-cato-navy whitespace-nowrap">
                      {item.horas} hrs
                    </td>
                    <td className="py-3 px-4 text-xs text-cato-slate max-w-xs space-y-1">
                      <TipoActividadBadge tipo={item.tipoActividad} />
                      <div>{item.tareas}</div>
                      {item.observaciones && (
                        <div className="text-rose-700 font-medium">Obs.: {item.observaciones}</div>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <EstadoAsistenciaBadge estado={item.estado} />
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex gap-1.5">
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => void aprobar(item)}
                          disabled={
                            !editable ||
                            item.estado === 'APROBADO_CATOLIDER' ||
                            procesando === item.id
                          }
                        >
                          Aprobar
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setObservando(item);
                            setMotivo(item.observaciones ?? '');
                          }}
                          disabled={!editable || procesando === item.id}
                          className="text-rose-600 hover:text-rose-700 hover:bg-rose-50"
                        >
                          Observar
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filtrados.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-sm text-cato-muted">
                    {cargando
                      ? 'Cargando asistencias…'
                      : 'No hay asistencias registradas en este mes.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {datos && datos.voluntarios.length > 0 && (
        <div className="bg-white rounded-2xl border border-cato-border shadow-card overflow-hidden">
          <div className="p-4 border-b border-cato-border flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-bold text-base text-cato-navy">Planillas Individuales de Pasajes del Mes</h2>
              <p className="text-xs text-cato-muted">
                Descarga la hoja individual en Excel para firma y sello del proyecto receptor.
              </p>
            </div>
          </div>
          <div className="overflow-x-auto" tabIndex={0}>
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-cato-canvas border-b border-cato-border text-xs uppercase text-cato-muted font-bold">
                  <th className="py-3 px-4">Catovoluntario</th>
                  <th className="py-3 px-4">Días del mes</th>
                  <th className="py-3 px-4">Horas del mes</th>
                  <th className="py-3 px-4 text-right">Planilla individual</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cato-border text-sm">
                {datos.voluntarios.map((v) => (
                  <tr key={v.asignacionId} className="hover:bg-gray-50/70">
                    <td className="py-3 px-4">
                      <div className="font-bold text-cato-navy">{v.nombre}</div>
                      <div className="text-xs text-cato-muted">{v.carrera || 'Carrera no registrada'}</div>
                    </td>
                    <td className="py-3 px-4 font-semibold">{v.diasPresencialesMes}</td>
                    <td className="py-3 px-4 font-semibold">{v.horasMes} h</td>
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
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal
        isOpen={Boolean(observando)}
        onClose={() => setObservando(null)}
        title="Observar registro de jornada"
        subtitle={
          observando
            ? `${observando.voluntario.nombre} · ${formatoFecha(observando.fecha)}`
            : undefined
        }
        maxWidth="md"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setObservando(null)}>
              Cancelar
            </Button>
            <Button
              variant="danger"
              onClick={() => void confirmarObservacion()}
              disabled={!motivo.trim()}
              isLoading={procesando !== null}
            >
              Registrar observación
            </Button>
          </div>
        }
      >
        <label
          className="block text-sm font-semibold text-cato-navy mb-1.5"
          htmlFor="motivo-observacion-receptor"
        >
          Motivo de la observación
        </label>
        <textarea
          id="motivo-observacion-receptor"
          value={motivo}
          onChange={(e) => setMotivo(e.target.value)}
          rows={4}
          maxLength={1000}
          placeholder="Ej.: El rango de horas no coincide con la asistencia real en el centro."
          className="w-full text-sm border border-cato-border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-cato-navy/20"
        />
        <p className="text-xs text-cato-muted mt-1">
          El Catovoluntario y su Catolíder verán este motivo en el estado del registro.
        </p>
      </Modal>
    </div>
  );
};

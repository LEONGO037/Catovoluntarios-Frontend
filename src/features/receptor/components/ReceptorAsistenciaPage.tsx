import React, { useEffect, useState } from 'react';
import { Clock, Building2, Search, Eye, Calendar, Users, AlertCircle, Loader2 } from 'lucide-react';
import { useActiveSemester } from '../../../components/layout/active-semester';
import { asistenciaApi, mensajeDeError } from '../../../services/asistencia.service';
import type { AsistenciaProyectoResponse } from '../../asistencia/types/asistencia.types';
import { SelectorMes, mesActual } from '../../asistencia/components/SelectorMes';
import {
  EstadoAsistenciaBadge,
  TipoActividadBadge,
  formatoFecha,
} from '../../asistencia/components/EstadoAsistenciaBadge';

/**
 * Encargado del Proyecto Receptor: consulta en SOLO LECTURA la asistencia de los Catovoluntarios
 * asignados a su institución. El backend limita la consulta a su proyecto y omite CI y celular.
 */
export const ReceptorAsistenciaPage: React.FC = () => {
  const semestre = useActiveSemester();
  const [{ mes, anio }, setPeriodo] = useState(mesActual);
  const [datos, setDatos] = useState<AsistenciaProyectoResponse | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busqueda, setBusqueda] = useState('');

  useEffect(() => {
    let activo = true;
    setCargando(true);
    setError(null);
    asistenciaApi
      .receptor({ mes, anio, semestre })
      .then((d) => activo && setDatos(d))
      .catch((err: unknown) => {
        if (!activo) return;
        setDatos(null);
        setError(mensajeDeError(err, 'No se pudo cargar la asistencia de tu proyecto.'));
      })
      .finally(() => activo && setCargando(false));
    return () => {
      activo = false;
    };
  }, [mes, anio, semestre]);

  const termino = busqueda.toLowerCase();
  const filtrados = (datos?.registros ?? []).filter(
    (r) => r.voluntario.nombre.toLowerCase().includes(termino) || r.tareas.toLowerCase().includes(termino),
  );
  const horasValidas = (datos?.registros ?? [])
    .filter((r) => r.estado !== 'OBSERVADO_CATOLIDER')
    .reduce((acc, r) => acc + r.horas, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-purple-800 bg-purple-100 px-3 py-1 rounded-full border border-purple-200 inline-flex items-center gap-1.5">
            <Building2 className="w-3.5 h-3.5 text-purple-700" />
            {datos?.proyecto.nombre ?? 'Proyecto receptor'} · Solo Lectura
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-cato-navy mt-2">Control de Asistencia de Catovoluntarios</h1>
          <p className="text-sm text-cato-muted mt-0.5">
            Consulta los días asistidos y horas cumplidas de los voluntarios asignados a tu institución.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <SelectorMes mes={mes} anio={anio} onChange={(m, a) => setPeriodo({ mes: m, anio: a })} />
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-purple-800 bg-purple-50 border border-purple-200 px-3.5 py-2 rounded-xl">
            <Eye className="w-4 h-4" />
            <span>Modo Consulta Supervisora</span>
          </div>
        </div>
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-800 px-4 py-3 rounded-xl flex items-center gap-2 text-sm">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {error}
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
            <p className="text-xs text-cato-muted font-medium">Horas Registradas en el Mes</p>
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

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-cato-canvas border-b border-cato-border text-[11px] uppercase text-cato-muted font-bold">
                <th className="py-3 px-4">Catovoluntario</th>
                <th className="py-3 px-4">Fecha</th>
                <th className="py-3 px-4">Horario</th>
                <th className="py-3 px-4">Horas</th>
                <th className="py-3 px-4">Actividad Realizada</th>
                <th className="py-3 px-4">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cato-border text-sm">
              {filtrados.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50/70 align-top">
                  <td className="py-3 px-4">
                    <div className="font-bold text-cato-navy">{item.voluntario.nombre}</div>
                    <div className="text-xs text-cato-muted">{item.voluntario.carrera}</div>
                  </td>
                  <td className="py-3 px-4 text-xs font-semibold text-cato-slate whitespace-nowrap">{formatoFecha(item.fecha)}</td>
                  <td className="py-3 px-4 text-xs text-cato-muted whitespace-nowrap">
                    {item.horaIngreso} - {item.horaSalida}
                  </td>
                  <td className="py-3 px-4 font-bold text-cato-navy">{item.horas} hrs</td>
                  <td className="py-3 px-4 text-xs text-cato-slate max-w-xs space-y-1">
                    <TipoActividadBadge tipo={item.tipoActividad} />
                    <div>{item.tareas}</div>
                  </td>
                  <td className="py-3 px-4">
                    <EstadoAsistenciaBadge estado={item.estado} />
                  </td>
                </tr>
              ))}
              {filtrados.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-sm text-cato-muted">
                    {cargando ? 'Cargando asistencias…' : 'No hay asistencias registradas en este mes.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

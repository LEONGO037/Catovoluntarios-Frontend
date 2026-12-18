/* oxlint-disable react/set-state-in-effect */
import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  Clock,
  Building2,
  PlusCircle,
  CheckCircle2,
  Calendar,
  ShieldCheck,
  UserCheck,
  Smile,
  Award,
  Activity,
  AlertCircle,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '../../auth/hooks/useAuth';
import { Button } from '../../../components/ui/Button';
import { apiClient } from '../../../services/api.client';
import { VolunteerInsignias } from '../../../components/feedback/VolunteerInsignias';
import { PearlAwardBadge, type AwardBadgeData } from '../../../components/feedback/PearlAwardBadge';
import type { NivelVoluntario } from '../../../types/volunteer.types';
import { useActiveSemester } from '../../../components/layout/active-semester';
import { mensajeDeError } from '../../../services/asistencia.service';
import { ActividadesEmergentesCard } from './ActividadesEmergentesCard';

type ColorSemaforo = 'MORADO' | 'VERDE' | 'AMARILLO' | 'ROJO';

interface AsistenciaReciente {
  id: number;
  asignacionId: number;
  proyecto: string | null;
  fecha: string;
  horaIngreso?: string;
  horaSalida?: string;
  horas: number;
  tareas: string;
  tipoActividad: string;
  estado: string;
  observaciones?: string | null;
}

interface PortalResumenResponse {
  voluntario: {
    id: number;
    nombre: string;
    nombres: string;
    ci: string;
    carrera: string;
  };
  mensaje: string;
  asignacion: {
    id: number;
    semestre: string;
    condicion: string;
    horario: string;
    polizaValidada: boolean;
    induccionCompletada: boolean;
    habilitadoCampo: boolean;
    vigenciasPolizaAprobada: { vigenciaInicio: string; vigenciaFin: string }[];
  } | null;
  proyecto: {
    id: number;
    nombre: string;
    direccion: string;
    zona: string;
    poblacion: string;
    actividades: string;
    supervisor: string;
    supervisorTelefono: string;
    tarifaPasaje: number;
  } | null;
  catolider: { nombre: string; celular: string } | null;
  catoliderAprendiz: { nombre: string; celular: string } | null;
  poliza: {
    numero: string | null;
    vigenciaInicio: string | null;
    vigenciaFin: string | null;
    estado: string;
  } | null;
  horas: {
    semestre: string;
    meta: number;
    total: number;
    presenciales: number;
    noPresenciales: number;
    emergentes: number;
    validadas: number;
    semanaActual: number;
    metaSemanal: number;
    porcentaje: number;
  };
  nivel: {
    actual: NivelVoluntario;
    horasHistoricas: number;
    faltanParaSiguiente: number;
  };
  semaforoActual: {
    color: ColorSemaforo;
    mes: string;
    anio: number;
    observaciones: string;
  } | null;
  asistenciasRecientes: AsistenciaReciente[];
  reconocimientos?: AwardBadgeData[];
}

const RANGO_CONFIG: Record<
  NivelVoluntario,
  { label: string; desc: string; badgeClass: string }
> = {
  JUNIOR: {
    label: 'Junior',
    desc: 'Voluntario inicial (< 40 hrs acumuladas)',
    badgeClass: 'bg-sky-50 text-sky-800 border-sky-200',
  },
  PRO: {
    label: 'Pro',
    desc: 'Voluntario intermedio (40 a 59 hrs acumuladas)',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  SUPER_PRO: {
    label: 'Super Pro',
    desc: 'Voluntario destacado (60+ hrs acumuladas)',
    badgeClass: 'bg-purple-50 text-purple-800 border-purple-200',
  },
};

const SEMAFORO_CONFIG: Record<
  ColorSemaforo,
  { label: string; badgeClass: string; dotClass: string }
> = {
  MORADO: {
    label: 'Morado · Desempeño Sobresaliente',
    badgeClass: 'bg-purple-50 text-purple-800 border-purple-200',
    dotClass: 'bg-purple-600',
  },
  VERDE: {
    label: 'Verde · Desempeño Satisfactorio',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    dotClass: 'bg-emerald-500',
  },
  AMARILLO: {
    label: 'Amarillo · En Observación / Mejora',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    dotClass: 'bg-amber-500',
  },
  ROJO: {
    label: 'Rojo · Atención Prioritaria',
    badgeClass: 'bg-rose-50 text-rose-800 border-rose-200',
    dotClass: 'bg-rose-600',
  },
};

function calcularMinutosEntreHoras(horaIngreso: string, horaSalida: string): number | null {
  if (!horaIngreso || !horaSalida) return null;
  const [h1, m1] = horaIngreso.split(':').map(Number);
  const [h2, m2] = horaSalida.split(':').map(Number);
  if ([h1, m1, h2, m2].some((v) => Number.isNaN(v))) return null;
  const diff = h2 * 60 + m2 - (h1 * 60 + m1);
  return diff > 0 ? diff : null;
}

function formatearHorasYMinutos(horasDecimal: number): string {
  const totalMin = Math.max(0, Math.round(horasDecimal * 60));
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return `${h} h ${m} min`;
}

function formatearMinutos(totalMinutos: number | null): string {
  if (totalMinutos === null || totalMinutos <= 0) return 'Horario inválido';
  const h = Math.floor(totalMinutos / 60);
  const m = totalMinutos % 60;
  return `${h} h ${m} min`;
}

export const PortalVoluntarioPage: React.FC = () => {
  const { user } = useAuth();
  const semestre = useActiveSemester();
  const [hoyLocal] = useState(() => new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/La_Paz' }).format(new Date()));

  const [resumen, setResumen] = useState<PortalResumenResponse | null>(null);
  const [cargando, setCargando] = useState<boolean>(true);
  const [guardando, setGuardando] = useState<boolean>(false);

  const [fecha, setFecha] = useState(hoyLocal);
  const [horaIngreso, setHoraIngreso] = useState('09:00');
  const [horaSalida, setHoraSalida] = useState('13:00');
  const [tipoActividad, setTipoActividad] = useState<'PRESENCIAL' | 'NO_PRESENCIAL'>('PRESENCIAL');
  const [actividad, setActividad] = useState('');
  const [toast, setToast] = useState<{ tipo: 'success' | 'error'; mensaje: string } | null>(null);

  const consulta = useRef<AbortController | null>(null);
  const cargarResumen = useCallback(async () => {
    consulta.current?.abort();
    const controller = new AbortController();
    consulta.current = controller;
    setCargando(true);
    try {
      const data = await apiClient.get<PortalResumenResponse>(
        `/portal-voluntario/resumen?semestre=${encodeURIComponent(semestre)}`, { signal: controller.signal },
      );
      if (!controller.signal.aborted) setResumen(data);
    } catch (err: unknown) {
      if (controller.signal.aborted) return;
      setResumen(null);
      setToast({
        tipo: 'error',
        mensaje: mensajeDeError(err, 'No se pudo cargar tu información de voluntariado.'),
      });
    } finally {
      if (!controller.signal.aborted) setCargando(false);
    }
  }, [semestre]);

  useEffect(() => {
    void cargarResumen();
    return () => consulta.current?.abort();
  }, [cargarResumen]);

  const minutosCalculados = useMemo(
    () => calcularMinutosEntreHoras(horaIngreso, horaSalida),
    [horaIngreso, horaSalida],
  );
  const duracionTexto = useMemo(
    () => formatearMinutos(minutosCalculados),
    [minutosCalculados],
  );

  const asignacion = resumen?.asignacion;
  function puedeRegistrar(fechaActividad: string) {
    return !cargando && Boolean(asignacion?.semestre === semestre && asignacion.induccionCompletada
      && fechaActividad && fechaActividad <= hoyLocal && asignacion.vigenciasPolizaAprobada?.some(({ vigenciaInicio, vigenciaFin }) =>
        vigenciaInicio <= fechaActividad && fechaActividad <= vigenciaFin));
  }
  const habilitado = puedeRegistrar(fecha);
  const handleRegistrarHoras = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!actividad.trim() || guardando || cargando || !habilitado) return;
    if (minutosCalculados === null || minutosCalculados <= 0) {
      setToast({
        tipo: 'error',
        mensaje: 'La hora de salida debe ser posterior a la hora de llegada.',
      });
      return;
    }

    setGuardando(true);
    setToast(null);
    try {
      const resp = await apiClient.post<{ message: string }>('/asistencia/marcar', {
        fecha,
        horaIngreso,
        horaSalida,
        tareasRealizadas: actividad.trim(),
        tipoActividad,
      });

      setActividad('');
      setToast({
        tipo: 'success',
        mensaje:
          resp?.message ||
          `¡Jornada registrada (${duracionTexto}) y enviada al encargado del proyecto para validación!`,
      });
      await cargarResumen();
      setTimeout(() => setToast(null), 5000);
    } catch (err: unknown) {
      setToast({
        tipo: 'error',
        mensaje: mensajeDeError(err, 'No se pudo registrar la jornada.'),
      });
    } finally {
      setGuardando(false);
    }
  };

  const proyectoNombre =
    resumen?.proyecto?.nombre || user?.proyectoNombre || 'Sin proyecto receptor asignado';
  const totalHoras = resumen?.horas?.total ?? 0;
  const metaHoras = resumen?.horas?.meta ?? 64;
  const porcentaje = resumen?.horas?.porcentaje ?? 0;
  const nivelActual = resumen?.nivel?.actual ?? 'JUNIOR';
  const rangoInfo = RANGO_CONFIG[nivelActual] || RANGO_CONFIG.JUNIOR;
  const semaforoActual = resumen?.semaforoActual ?? null;
  const semaforoInfo = semaforoActual ? SEMAFORO_CONFIG[semaforoActual.color] : null;
  const registros = resumen?.asistenciasRecientes ?? [];

  return (
    <div className="space-y-6">
      {/* Encabezado */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-amber-800 bg-amber-100 px-3 py-1 rounded-full border border-amber-200 inline-flex items-center gap-1.5">
              <Smile className="w-3.5 h-3.5 text-amber-700" />
              {user?.rol === 'CATOLIDER' ? 'Seguimiento — Catolíder' : 'Portal del Catovoluntario'}
            </span>
            <button
              type="button"
              onClick={() => void cargarResumen()}
              className="p-1.5 text-cato-muted hover:text-cato-navy rounded-lg hover:bg-slate-100 transition-colors"
              title="Actualizar información"
            >
              <RefreshCw className={`w-4 h-4 ${cargando ? 'animate-spin' : ''}`} />
            </button>
          </div>
          <h1 className="page-title mt-2">
            {user?.rol === 'CATOLIDER' ? 'Seguimiento' : 'Mis Voluntariados y Registro de Horas'}
          </h1>
          <p className="text-sm text-cato-muted mt-0.5">
            Hola <strong className="text-cato-navy">{resumen?.voluntario?.nombres || user?.nombres}</strong>, revisa tu proyecto asignado, tu rango, tu rendimiento en el semáforo y registra tus horarios de entrada y salida.
          </p>
        </div>
      </div>

      {toast && (
        <div
          className={`px-4 py-3 rounded-xl flex items-center gap-2 text-sm font-semibold shadow-sm ${
            toast.tipo === 'success'
              ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border border-rose-200 text-rose-800'
          }`}
        >
          {toast.tipo === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          )}
          <span>{toast.mensaje}</span>
        </div>
      )}

      {cargando && !resumen ? (
        <div className="bg-white rounded-2xl border border-cato-border p-12 text-center shadow-card">
          <Loader2 className="w-8 h-8 text-cato-gold animate-spin mx-auto mb-3" />
          <p className="text-sm font-semibold text-cato-navy">Cargando tu portal de voluntariado...</p>
        </div>
      ) : (
        <>
          {/* Tarjeta de Rango y Rendimiento Actual en el Semáforo */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl border border-cato-border p-5 shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4 overflow-hidden">
              <div className="min-w-0 flex-1 space-y-1.5">
                <span className="text-xs font-bold uppercase text-cato-muted tracking-wider">
                  Tu Rango de Voluntario
                </span>
                <div className="flex items-center gap-2.5 flex-wrap pt-0.5">
                  <span
                    className={`inline-flex items-center gap-1.5 text-sm font-black px-3 py-1 rounded-full border ${rangoInfo.badgeClass}`}
                  >
                    <Award className="w-4 h-4" />
                    Rango {rangoInfo.label}
                  </span>
                  <span className="text-xs font-semibold text-cato-slate">
                    {formatearHorasYMinutos(resumen?.nivel?.horasHistoricas ?? totalHoras)} acumuladas
                  </span>
                </div>
                <p className="text-xs text-cato-muted">
                  {rangoInfo.desc}
                  {resumen?.nivel?.faltanParaSiguiente
                    ? ` · Te faltan ${resumen.nivel.faltanParaSiguiente} hrs para el siguiente rango.`
                    : ' · ¡Alcanzaste el rango máximo!'}
                </p>
              </div>
              <VolunteerInsignias
                role={user?.rol ?? 'VOLUNTARIO'}
                nivel={resumen?.nivel?.actual ?? null}
                variante="portal"
              />
            </div>

            <div className="bg-white rounded-2xl border border-cato-border p-5 shadow-card space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase text-cato-muted tracking-wider flex items-center gap-1.5">
                  <Activity className="w-4 h-4 text-cato-gold" />
                  Rendimiento Actual en el Semáforo
                </span>
                {semaforoActual && (
                  <span className="text-xs font-semibold text-cato-muted">
                    {semaforoActual.mes} {semaforoActual.anio}
                  </span>
                )}
              </div>

              {semaforoActual && semaforoInfo ? (
                <div className="space-y-1.5 pt-0.5">
                  <span
                    className={`inline-flex items-center gap-2 text-xs font-extrabold px-3 py-1 rounded-full border ${semaforoInfo.badgeClass}`}
                  >
                    <span className={`w-2.5 h-2.5 rounded-full ${semaforoInfo.dotClass}`} />
                    {semaforoInfo.label}
                  </span>
                  <p className="text-xs text-cato-slate">
                    <strong className="text-cato-navy">Observación de tu Catolíder:</strong>{' '}
                    {semaforoActual.observaciones?.trim()
                      ? semaforoActual.observaciones
                      : 'Sin observaciones adicionales registradas.'}
                  </p>
                </div>
              ) : (
                <p className="text-xs text-cato-muted pt-1">
                  Tu Catolíder aún no ha registrado tu calificación mensual en el semáforo para este periodo.
                </p>
              )}
            </div>
          </div>

          <section className="rounded-2xl border border-cato-border bg-white p-5 shadow-card space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-[.12em] text-cato-gold">Distinciones oficiales</p>
                <h2 className="mt-1 text-lg font-black text-cato-navy">Mis reconocimientos</h2>
                <p className="text-sm text-cato-muted">Insignias obtenidas, con su puesto y gestión de otorgamiento.</p>
              </div>
              <span className="rounded-full bg-slate-50 px-3 py-1 text-xs font-bold text-cato-slate">
                {resumen?.reconocimientos?.length ?? 0} {(resumen?.reconocimientos?.length ?? 0) === 1 ? 'insignia' : 'insignias'}
              </span>
            </div>
            {resumen?.reconocimientos?.length ? (
              <div className="grid grid-cols-1 gap-3 xl:grid-cols-2">
                {resumen.reconocimientos.map((reconocimiento) => (
                  <PearlAwardBadge key={reconocimiento.id} award={reconocimiento} size="large" showDescription />
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-cato-border bg-slate-50/70 px-4 py-6 text-center">
                <Award className="mx-auto mb-2 h-6 w-6 text-cato-muted" />
                <p className="text-sm font-semibold text-cato-slate">Aún no tienes reconocimientos registrados.</p>
                <p className="mt-1 text-xs text-cato-muted">Cuando recibas uno, su insignia perlada aparecerá aquí.</p>
              </div>
            )}
          </section>

          {/* Tarjetas de Mi Voluntariado, Progreso y Formulario */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Mi Voluntariado Asignado */}
            <div className="bg-white rounded-2xl border border-cato-border p-5 shadow-card space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase text-cato-muted tracking-wider">
                  Voluntariado Actual
                </span>
                <span
                  className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${
                    resumen?.asignacion?.habilitadoCampo
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-amber-50 text-amber-800 border-amber-200'
                  }`}
                >
                  {resumen?.asignacion?.habilitadoCampo ? 'Habilitado en Campo' : 'Pendiente Habilitación'}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-cato-navy text-cato-gold flex items-center justify-center shrink-0">
                  <Building2 className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-black text-base text-cato-navy">{proyectoNombre}</h3>
                  <p className="text-xs text-cato-muted">
                    {resumen?.proyecto
                      ? `${resumen.proyecto.zona || resumen.proyecto.direccion} · ${
                          resumen.asignacion?.horario || 'Horario coordinado'
                        }`
                      : 'Aún sin proyecto receptor asignado'}
                  </p>
                </div>
              </div>
              <div className="pt-2 border-t border-gray-100 space-y-1.5 text-xs text-cato-slate">
                <p className="flex items-center gap-2">
                  <UserCheck className="w-3.5 h-3.5 text-cato-gold" />
                  <span>
                    Catolíder: <strong>{resumen?.catolider?.nombre || 'Por asignar'}</strong>
                  </span>
                </p>
                <p className="flex items-center gap-2">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span>
                    Seguro Estudiantil:{' '}
                    <strong className={resumen?.asignacion?.polizaValidada ? 'text-emerald-700' : 'text-amber-700'}>
                      {resumen?.asignacion?.polizaValidada ? 'Vigente y Validado' : 'Pendiente de validación'}
                    </strong>
                  </span>
                </p>
              </div>
            </div>

            {/* Progreso de Horas */}
            <div className="bg-white rounded-2xl border border-cato-border p-5 shadow-card flex flex-col justify-between space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase text-cato-muted tracking-wider">
                  Mis Horas Acumuladas
                </span>
                <Clock className="w-5 h-5 text-cato-gold" />
              </div>
              <div>
                <div className="flex items-baseline gap-2 flex-wrap">
                  <span className="text-2xl sm:text-3xl font-black text-cato-navy">
                    {formatearHorasYMinutos(totalHoras)}
                  </span>
                  <span className="text-sm text-cato-muted font-semibold">/ {metaHoras} h meta</span>
                </div>
                <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden mt-3">
                  <div
                    className="h-full bg-gradient-to-r from-cato-navy to-cato-gold rounded-full transition-all duration-300"
                    style={{ width: `${porcentaje}%` }}
                  />
                </div>
                <p className="text-xs text-cato-muted mt-2 font-medium">
                  Has completado el <strong className="text-cato-navy">{porcentaje}%</strong> de tu meta semestral ({formatearHorasYMinutos(resumen?.horas?.validadas ?? 0)} validadas).
                </p>
              </div>
            </div>

            {/* Formulario Registrar Asistencia con Hora de Llegada y Salida */}
            <div className="bg-white rounded-2xl border border-cato-border p-5 shadow-card">
              <h3 className="font-black text-sm text-cato-navy flex items-center gap-2 mb-3">
                <PlusCircle className="w-4 h-4 text-cato-gold" />
                Registrar Asistencia por Horario
              </h3>
              {!habilitado && <p className="mb-3 rounded-lg bg-cato-canvas p-3 text-sm text-cato-slate">
                {resumen?.asignacion ? 'Para registrar horas necesitas completar la inducción y tener una póliza aprobada que cubra la fecha de la actividad.'
                  : 'Para registrar horas necesitas una asignación habilitada en esta gestión.'}
              </p>}
              <form onSubmit={handleRegistrarHoras} className="space-y-2.5">
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label htmlFor="asistencia-fecha" className="block text-xs font-bold text-cato-slate mb-1">
                      Fecha
                    </label>
                    <input
                      id="asistencia-fecha"
                      type="date"
                      max={hoyLocal}
                      value={fecha}
                      onChange={(e) => setFecha(e.target.value)}
                      required
                      className="w-full border border-cato-border rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-cato-navy/20"
                    />
                  </div>
                  <div>
                    <label htmlFor="asistencia-tipo" className="block text-xs font-bold text-cato-slate mb-1">
                      Modalidad
                    </label>
                    <select
                      id="asistencia-tipo"
                      value={tipoActividad}
                      onChange={(e) =>
                        setTipoActividad(e.target.value as 'PRESENCIAL' | 'NO_PRESENCIAL')
                      }
                      className="w-full border border-cato-border rounded-lg px-2.5 py-1.5 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-cato-navy/20"
                    >
                      <option value="PRESENCIAL">Presencial</option>
                      <option value="NO_PRESENCIAL">No Presencial</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label htmlFor="asistencia-llegada" className="block text-xs font-bold text-cato-slate mb-1">
                      Hora de llegada
                    </label>
                    <input
                      id="asistencia-llegada"
                      type="time"
                      value={horaIngreso}
                      onChange={(e) => setHoraIngreso(e.target.value)}
                      required
                      className="w-full border border-cato-border rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-cato-navy/20"
                    />
                  </div>
                  <div>
                    <label htmlFor="asistencia-salida" className="block text-xs font-bold text-cato-slate mb-1">
                      Hora de salida
                    </label>
                    <input
                      id="asistencia-salida"
                      type="time"
                      value={horaSalida}
                      onChange={(e) => setHoraSalida(e.target.value)}
                      required
                      className="w-full border border-cato-border rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-cato-navy/20"
                    />
                  </div>
                </div>

                <div
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold flex items-center justify-between border ${
                    minutosCalculados
                      ? 'bg-amber-50/70 border-amber-200 text-cato-navy'
                      : 'bg-rose-50 border-rose-200 text-rose-700'
                  }`}
                >
                  <span>Tiempo calculado automáticamente:</span>
                  <span data-testid="duracion-calculada">{duracionTexto}</span>
                </div>

                <div>
                  <label htmlFor="asistencia-actividad" className="block text-xs font-bold text-cato-slate mb-1">
                    Actividad realizada
                  </label>
                  <input
                    id="asistencia-actividad"
                    type="text"
                    value={actividad}
                    onChange={(e) => setActividad(e.target.value)}
                    placeholder="Ej. Apoyo en comedor y talleres..."
                    required
                    className="w-full border border-cato-border rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-cato-navy/20"
                  />
                </div>
                <Button
                  variant="cta"
                  size="sm"
                  type="submit"
                  disabled={guardando || cargando || !habilitado || !minutosCalculados}
                  className="w-full font-bold"
                >
                  {guardando ? 'Registrando...' : 'Registrar Asistencia'}
                </Button>
              </form>
            </div>
          </div>

          <ActividadesEmergentesCard puedeRegistrar={puedeRegistrar} onRegistrada={() => void cargarResumen()} />

          {/* Historial de Jornadas */}
          <div className="bg-white rounded-2xl border border-cato-border shadow-card overflow-hidden">
            <div className="p-4 border-b border-cato-border flex items-center justify-between">
              <h2 className="font-bold text-base text-cato-navy flex items-center gap-2">
                <Calendar className="w-4 h-4 text-cato-gold" />
                Historial de Mis Horas Registradas
              </h2>
            </div>

            {registros.length === 0 ? (
              <div className="p-8 text-center text-xs text-cato-muted">
                Aún no registraste asistencias en este semestre. Utiliza el formulario superior para marcar tu hora de llegada y salida.
              </div>
            ) : (
              <div className="overflow-x-auto" tabIndex={0}>
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-cato-canvas border-b border-cato-border text-xs uppercase text-cato-muted font-bold">
                      <th className="py-3 px-4">Fecha</th>
                      <th className="py-3 px-4">Proyecto Receptor</th>
                      <th className="py-3 px-4">Horario</th>
                      <th className="py-3 px-4">Duración</th>
                      <th className="py-3 px-4">Actividad Realizada</th>
                      <th className="py-3 px-4">Estado</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-cato-border text-sm">
                    {registros.map((r) => (
                      <tr key={r.id} className="hover:bg-gray-50/70">
                        <td className="py-3 px-4 text-xs font-semibold text-cato-navy">{r.fecha}</td>
                        <td className="py-3 px-4 text-xs text-cato-slate">
                          {r.proyecto || proyectoNombre}
                        </td>
                        <td className="py-3 px-4 text-xs text-cato-slate">
                          {r.horaIngreso && r.horaSalida
                            ? `${r.horaIngreso} - ${r.horaSalida}`
                            : '-'}
                        </td>
                        <td className="py-3 px-4 font-bold text-cato-navy">
                          {formatearHorasYMinutos(r.horas)}
                        </td>
                        <td className="py-3 px-4 text-xs text-cato-slate">
                          <div>{r.tareas}</div>
                          {r.observaciones && (
                            <div className="text-rose-700 mt-0.5">Observación del Catolíder: {r.observaciones}</div>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          {r.estado === 'APROBADO_CATOLIDER' ||
                          r.estado === 'CONCILIADO_PASTORAL' ||
                          r.estado === 'APROBADO' ? (
                            <span className="text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                              {r.estado === 'CONCILIADO_PASTORAL'
                                ? 'Conciliado Pastoral'
                                : 'Validado por Catolíder'}
                            </span>
                          ) : r.estado === 'OBSERVADO_CATOLIDER' ||
                            r.estado === 'RECHAZADO' ||
                            r.estado === 'OBSERVADO' ? (
                            <span className="text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200 px-2.5 py-0.5 rounded-full">
                              Observado
                            </span>
                          ) : (
                            <span className="text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200 px-2.5 py-0.5 rounded-full">
                              Pendiente de aprobación
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

import React, { useCallback, useEffect, useState } from 'react';
import {
  CalendarDays,
  CheckCircle2,
  Edit3,
  Lock,
  Plus,
  Sparkles,
  Unlock,
} from 'lucide-react';
import {
  gestionesService,
  type CreateGestionPayload,
  type GestionSemestre,
} from '../../../services/gestiones.service';
import { Button } from '../../../components/ui/Button';
import { Modal } from '../../../components/ui/Modal';

interface GestionFormState {
  codigo: string;
  nombre: string;
  fechaInicio: string;
  fechaFin: string;
  fechaInicioConvocatoria: string;
  fechaFinConvocatoria: string;
  convocatoriaActiva: boolean;
  activo: boolean;
}

const INITIAL_FORM: GestionFormState = {
  codigo: '',
  nombre: '',
  fechaInicio: '',
  fechaFin: '',
  fechaInicioConvocatoria: '',
  fechaFinConvocatoria: '',
  convocatoriaActiva: false,
  activo: false,
};

export const GestionesAdminPage: React.FC = () => {
  const [gestiones, setGestiones] = useState<GestionSemestre[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mensajeExito, setMensajeExito] = useState<string | null>(null);

  const [modalAbierto, setModalAbierto] = useState(false);
  const [editando, setEditando] = useState<GestionSemestre | null>(null);
  const [form, setForm] = useState<GestionFormState>(INITIAL_FORM);
  const [guardando, setGuardando] = useState(false);
  const [togglingConvocatoriaId, setTogglingConvocatoriaId] = useState<number | null>(null);

  const cargarGestiones = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      const data = await gestionesService.listar();
      setGestiones(data);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : 'No se pudieron cargar las gestiones registradas.',
      );
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    void cargarGestiones();
  }, [cargarGestiones]);

  const abrirModalCrear = () => {
    setEditando(null);
    setForm(INITIAL_FORM);
    setError(null);
    setModalAbierto(true);
  };

  const abrirModalEditar = (gestion: GestionSemestre) => {
    setEditando(gestion);
    setForm({
      codigo: gestion.codigo,
      nombre: gestion.nombre,
      fechaInicio: gestion.fechaInicio?.slice(0, 10) || '',
      fechaFin: gestion.fechaFin?.slice(0, 10) || '',
      fechaInicioConvocatoria: gestion.fechaInicioConvocatoria?.slice(0, 10) || '',
      fechaFinConvocatoria: gestion.fechaFinConvocatoria?.slice(0, 10) || '',
      convocatoriaActiva: gestion.convocatoriaActiva,
      activo: gestion.activo,
    });
    setError(null);
    setModalAbierto(true);
  };

  const handleGuardar = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMensajeExito(null);

    if (!form.nombre.trim() || !form.fechaInicio || !form.fechaFin) {
      setError('Completa el nombre y las fechas académicas de inicio y fin.');
      return;
    }

    if (!editando && !/^[12]\/\d{4}$/.test(form.codigo.trim())) {
      setError('El código debe tener formato 1/YYYY o 2/YYYY (ejemplo: 1/2027).');
      return;
    }

    setGuardando(true);
    try {
      if (editando) {
        await gestionesService.actualizar(editando.id, {
          nombre: form.nombre.trim(),
          fechaInicio: form.fechaInicio,
          fechaFin: form.fechaFin,
          fechaInicioConvocatoria: form.fechaInicioConvocatoria || null,
          fechaFinConvocatoria: form.fechaFinConvocatoria || null,
          convocatoriaActiva: form.convocatoriaActiva,
          activo: form.activo,
        });
        setMensajeExito(`Gestión ${editando.codigo} actualizada correctamente.`);
      } else {
        const payload: CreateGestionPayload = {
          codigo: form.codigo.trim(),
          nombre: form.nombre.trim(),
          fechaInicio: form.fechaInicio,
          fechaFin: form.fechaFin,
          fechaInicioConvocatoria: form.fechaInicioConvocatoria || null,
          fechaFinConvocatoria: form.fechaFinConvocatoria || null,
          convocatoriaActiva: form.convocatoriaActiva,
          activo: form.activo,
        };
        await gestionesService.crear(payload);
        setMensajeExito(`Gestión ${payload.codigo} creada correctamente.`);
      }
      setModalAbierto(false);
      await cargarGestiones();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error al guardar la gestión.');
    } finally {
      setGuardando(false);
    }
  };

  const handleActivar = async (gestion: GestionSemestre) => {
    setError(null);
    setMensajeExito(null);
    try {
      await gestionesService.activar(gestion.id);
      setMensajeExito(`La Gestión ${gestion.codigo} es ahora la gestión activa del sistema.`);
      await cargarGestiones();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'No se pudo activar la gestión.');
    }
  };

  const estaConvocatoriaAbierta = (gestion: GestionSemestre): boolean => {
    const hoy = new Date().toISOString().slice(0, 10);
    if (!gestion.convocatoriaActiva) return false;
    if (gestion.fechaInicioConvocatoria && hoy < gestion.fechaInicioConvocatoria.slice(0, 10)) {
      return false;
    }
    if (gestion.fechaFinConvocatoria && hoy > gestion.fechaFinConvocatoria.slice(0, 10)) {
      return false;
    }
    return true;
  };

  const handleToggleConvocatoria = async (gestion: GestionSemestre) => {
    setError(null);
    setMensajeExito(null);
    setTogglingConvocatoriaId(gestion.id);
    const actualmenteAbierta = estaConvocatoriaAbierta(gestion);
    try {
      if (actualmenteAbierta) {
        await gestionesService.cerrarConvocatoria(gestion.id);
        setMensajeExito(
          `Convocatoria de ${gestion.codigo} cerrada correctamente. El formulario público quedó deshabilitado.`,
        );
      } else {
        await gestionesService.reabrirConvocatoria(gestion.id);
        setMensajeExito(
          `Convocatoria de ${gestion.codigo} reabierta correctamente. El formulario público de postulación ya está habilitado.`,
        );
      }
      await cargarGestiones();
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'No se pudo actualizar el estado de convocatoria.',
      );
    } finally {
      setTogglingConvocatoriaId(null);
    }
  };

  const handleToggleUbicacion = async (gestion: GestionSemestre) => {
    setError(null);
    setMensajeExito(null);
    try {
      if (gestion.ubicacionFinalizada) {
        await gestionesService.reabrirUbicacion(gestion.id);
        setMensajeExito(
          `La etapa de ubicación de ${gestion.codigo} fue reabierta para Catolíderes.`,
        );
      } else {
        await gestionesService.finalizarUbicacion(gestion.id);
        setMensajeExito(
          `Ubicación de ${gestion.codigo} finalizada. Los Catolíderes pasaron a modo solo lectura en P-14.`,
        );
      }
      await cargarGestiones();
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'No se pudo actualizar el candado de ubicación.',
      );
    }
  };

  const estadoConvocatoriaBadge = (gestion: GestionSemestre) => {
    const hoy = new Date().toISOString().slice(0, 10);
    if (!gestion.convocatoriaActiva) {
      return {
        label: 'Cerrada manualmente',
        className: 'bg-slate-100 text-slate-700 border-slate-200',
      };
    }
    if (gestion.fechaInicioConvocatoria && hoy < gestion.fechaInicioConvocatoria) {
      return {
        label: 'Programada',
        className: 'bg-amber-50 text-amber-800 border-amber-200',
      };
    }
    if (gestion.fechaFinConvocatoria && hoy > gestion.fechaFinConvocatoria) {
      return {
        label: 'Fuera de fecha',
        className: 'bg-rose-50 text-rose-700 border-rose-200',
      };
    }
    return {
      label: 'Abierta al público',
      className: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    };
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-bold text-cato-gold bg-cato-navy px-3 py-1 rounded-full mb-2">
            <CalendarDays className="w-3.5 h-3.5" />
            <span>Módulo M01 — Administración Pastoral</span>
          </div>
          <h1 className="text-2xl font-extrabold text-cato-navy tracking-tight">
            Gestiones y Periodo de Convocatoria
          </h1>
          <p className="text-sm text-cato-muted mt-1">
            Administra los semestres académicos, define la gestión activa y controla cuándo está habilitado el formulario público de postulación.
          </p>
        </div>
        <Button onClick={abrirModalCrear} className="shrink-0">
          <Plus className="w-4 h-4 mr-2" />
          Nueva Gestión
        </Button>
      </div>

      {mensajeExito && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{mensajeExito}</span>
        </div>
      )}

      {error && !modalAbierto && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm">
          {error}
        </div>
      )}

      {/* Listado de Gestiones */}
      {cargando ? (
        <div className="cato-card p-10 text-center text-sm text-cato-muted">
          Cargando gestiones registradas...
        </div>
      ) : gestiones.length === 0 ? (
        <div className="cato-card p-10 text-center text-sm text-cato-muted">
          No hay gestiones registradas todavía. Crea la primera gestión con el botón superior.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {gestiones.map((g) => {
            const convBadge = estadoConvocatoriaBadge(g);
            return (
              <div
                key={g.id}
                className={`cato-card border transition-all ${
                  g.activo
                    ? 'border-cato-navy ring-1 ring-cato-navy/20 bg-white'
                    : 'border-cato-border bg-white'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-lg font-black text-cato-navy">
                        Gestión {g.codigo}
                      </span>
                      {g.activo && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-cato-gold/20 text-cato-navy border border-cato-gold/40">
                          <Sparkles className="w-3 h-3" />
                          Gestión Activa
                        </span>
                      )}
                      <span
                        className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${convBadge.className}`}
                      >
                        Convocatoria: {convBadge.label}
                      </span>
                      <span
                        className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                          g.ubicacionFinalizada
                            ? 'bg-rose-50 text-rose-700 border-rose-200'
                            : 'bg-sky-50 text-sky-700 border-sky-200'
                        }`}
                      >
                        Ubicación: {g.ubicacionFinalizada ? 'Finalizada' : 'Abierta'}
                      </span>
                    </div>
                    <p className="text-sm text-cato-slate mt-1 font-medium">{g.nombre}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => abrirModalEditar(g)}
                    className="p-2 rounded-lg text-cato-muted hover:text-cato-navy hover:bg-cato-canvas transition-colors"
                    title="Editar gestión"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4 pt-4 border-t border-cato-border text-xs">
                  <div className="p-3 rounded-lg bg-cato-canvas">
                    <span className="block text-cato-muted font-semibold uppercase tracking-wider text-[10px]">
                      Periodo Académico
                    </span>
                    <span className="font-bold text-cato-text mt-1 block">
                      {g.fechaInicio?.slice(0, 10)} al {g.fechaFin?.slice(0, 10)}
                    </span>
                  </div>

                  <div className="p-3 rounded-lg bg-cato-canvas">
                    <span className="block text-cato-muted font-semibold uppercase tracking-wider text-[10px]">
                      Ventana de Postulación (/postulacion)
                    </span>
                    <span className="font-bold text-cato-text mt-1 block">
                      {g.fechaInicioConvocatoria && g.fechaFinConvocatoria
                        ? `${g.fechaInicioConvocatoria.slice(0, 10)} al ${g.fechaFinConvocatoria.slice(0, 10)}`
                        : 'Sin rango de fechas definido'}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2 mt-4 pt-3 border-t border-cato-border">
                  <button
                    type="button"
                    onClick={() => void handleToggleUbicacion(g)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border border-cato-border hover:bg-cato-canvas text-cato-navy transition-colors"
                  >
                    {g.ubicacionFinalizada ? (
                      <>
                        <Unlock className="w-3.5 h-3.5 text-sky-600" />
                        Reabrir ubicación
                      </>
                    ) : (
                      <>
                        <Lock className="w-3.5 h-3.5 text-amber-600" />
                        Finalizar ubicación
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    disabled={togglingConvocatoriaId === g.id}
                    onClick={() => void handleToggleConvocatoria(g)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border border-cato-border hover:bg-cato-canvas text-cato-navy transition-colors disabled:opacity-50"
                  >
                    {estaConvocatoriaAbierta(g) ? (
                      <>
                        <Lock className="w-3.5 h-3.5 text-rose-600" />
                        {togglingConvocatoriaId === g.id
                          ? 'Cerrando...'
                          : 'Cerrar convocatoria'}
                      </>
                    ) : (
                      <>
                        <Unlock className="w-3.5 h-3.5 text-emerald-600" />
                        {togglingConvocatoriaId === g.id
                          ? 'Reabriendo...'
                          : 'Reabrir convocatoria'}
                      </>
                    )}
                  </button>

                  {!g.activo && (
                    <button
                      type="button"
                      onClick={() => void handleActivar(g)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-cato-navy text-white hover:bg-cato-navy-dark transition-colors"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Marcar como Gestión Activa
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Crear / Editar Gestión */}
      <Modal
        isOpen={modalAbierto}
        onClose={() => setModalAbierto(false)}
        title={editando ? `Editar Gestión ${editando.codigo}` : 'Registrar Nueva Gestión'}
        subtitle="Configura las fechas del semestre y el rango en que estará abierto el formulario público de postulación."
      >
        <form onSubmit={(e) => void handleGuardar(e)} className="space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-cato-navy mb-1">
                Código de Gestión *
              </label>
              <input
                type="text"
                value={form.codigo}
                disabled={Boolean(editando)}
                onChange={(e) => setForm({ ...form, codigo: e.target.value })}
                placeholder="Ej: 1/2027"
                className="w-full h-10 px-3 rounded-lg border border-cato-border text-sm disabled:bg-slate-100"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-cato-navy mb-1">
                Nombre Descriptivo *
              </label>
              <input
                type="text"
                value={form.nombre}
                onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                placeholder="Ej: Gestión Semestre 1/2027"
                className="w-full h-10 px-3 rounded-lg border border-cato-border text-sm"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-cato-navy mb-1">
                Inicio del Semestre *
              </label>
              <input
                type="date"
                value={form.fechaInicio}
                onChange={(e) => setForm({ ...form, fechaInicio: e.target.value })}
                className="w-full h-10 px-3 rounded-lg border border-cato-border text-sm"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-cato-navy mb-1">
                Fin del Semestre *
              </label>
              <input
                type="date"
                value={form.fechaFin}
                onChange={(e) => setForm({ ...form, fechaFin: e.target.value })}
                className="w-full h-10 px-3 rounded-lg border border-cato-border text-sm"
                required
              />
            </div>
          </div>

          <div className="p-4 rounded-xl bg-blue-50/60 border border-blue-200/70 space-y-3">
            <h4 className="text-xs font-bold text-cato-navy uppercase tracking-wider">
              Periodo de Postulación Pública (/postulacion)
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-cato-slate mb-1">
                  Inicio de Convocatoria
                </label>
                <input
                  type="date"
                  value={form.fechaInicioConvocatoria}
                  onChange={(e) =>
                    setForm({ ...form, fechaInicioConvocatoria: e.target.value })
                  }
                  className="w-full h-10 px-3 rounded-lg border border-cato-border bg-white text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-cato-slate mb-1">
                  Cierre de Convocatoria
                </label>
                <input
                  type="date"
                  value={form.fechaFinConvocatoria}
                  onChange={(e) =>
                    setForm({ ...form, fechaFinConvocatoria: e.target.value })
                  }
                  className="w-full h-10 px-3 rounded-lg border border-cato-border bg-white text-sm"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs font-semibold text-cato-navy cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={form.convocatoriaActiva}
                onChange={(e) =>
                  setForm({ ...form, convocatoriaActiva: e.target.checked })
                }
                className="rounded border-cato-border"
              />
              Habilitar formulario público de postulación dentro de estas fechas
            </label>
          </div>

          <label className="flex items-center gap-2 text-xs font-semibold text-cato-navy cursor-pointer">
            <input
              type="checkbox"
              checked={form.activo}
              onChange={(e) => setForm({ ...form, activo: e.target.checked })}
              className="rounded border-cato-border"
            />
            Establecer como gestión activa predeterminada del sistema
          </label>

          <div className="flex justify-end gap-2 pt-3 border-t border-cato-border">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setModalAbierto(false)}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={guardando}>
              {guardando ? 'Guardando...' : editando ? 'Guardar Cambios' : 'Crear Gestión'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

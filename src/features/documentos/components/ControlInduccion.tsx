import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Button } from '../../../components/ui/Button';
import { Modal } from '../../../components/ui/Modal';
import { useActiveSemester } from '../../../components/layout/active-semester';
import { useAuth } from '../../auth/hooks/useAuth';
import { documentosService } from '../../../services/documentos.service';
import type {
  EstadoInduccion,
  ParticipanteInduccion,
  ParticipantesInduccion,
  SesionInduccion,
} from '../../../types/documentos.types';
import { mensajeError } from './documentos-ui';

const estados: Record<EstadoInduccion, string> = {
  PENDIENTE: 'Pendiente',
  EN_PROCESO: 'En proceso',
  COMPLETADA: 'Completada',
  REPROGRAMAR: 'Reprogramar',
};

const colorEstado: Record<EstadoInduccion, string> = {
  PENDIENTE: 'bg-slate-100 text-slate-700',
  EN_PROCESO: 'bg-amber-100 text-amber-900',
  COMPLETADA: 'bg-emerald-100 text-emerald-800',
  REPROGRAMAR: 'bg-rose-100 text-rose-900',
};

const roles = {
  VOLUNTARIO: ['Catovoluntario', 'bg-amber-100 text-amber-900'],
  CATOLIDER: ['Catolíder', 'bg-red-100 text-red-900'],
  POSTULANTE: ['Postulante', 'bg-blue-100 text-blue-900'],
  INTERESADO: ['Interesado', 'bg-sky-100 text-sky-900'],
  ADMIN_PASTORAL: ['Administración', 'bg-emerald-100 text-emerald-900'],
  ENCARGADO_RECEPTOR: ['Encargado receptor', 'bg-purple-100 text-purple-900'],
} as const;

const campo = 'w-full rounded-lg border border-cato-border bg-white px-3 py-2 text-sm';
const etiqueta = 'grid gap-1 text-sm font-medium text-cato-navy';

function mostrarFechaHora(fecha?: string | null) {
  if (!fecha) return '—';
  const date = new Date(fecha);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('es-BO', {
    timeZone: 'America/La_Paz',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);
}

function aInputDateTimeBolivia(iso: string): string {
  const parts = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'America/La_Paz',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(new Date(iso));
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '00';
  return `${get('year')}-${get('month')}-${get('day')}T${get('hour')}:${get('minute')}`;
}

function badgeSesiones(asistidas: number, total: number) {
  if (total === 0) return 'bg-slate-100 text-slate-600';
  if (asistidas === total) return 'bg-emerald-100 text-emerald-800';
  if (asistidas > 0) return 'bg-amber-100 text-amber-900';
  return 'bg-slate-100 text-slate-700';
}

export function ControlInduccion() {
  const semestre = useActiveSemester();
  return <ControlPorSemestre key={semestre} semestre={semestre} />;
}

function ControlPorSemestre({ semestre }: { semestre: string }) {
  const { user } = useAuth();
  const nombreUsuarioActual = user
    ? [user.nombres, user.primerApellido, user.segundoApellido].filter(Boolean).join(' ').trim()
    : '';
  const [data, setData] = useState<ParticipantesInduccion>();
  const [sesiones, setSesiones] = useState<SesionInduccion[]>([]);
  const [proyectos, setProyectos] = useState<{ id: number; nombre: string }[]>([]);
  const [proyectoId, setProyectoId] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('');
  const [busqueda, setBusqueda] = useState('');

  const [participante, setParticipante] = useState<ParticipanteInduccion>();
  const [asistenciasMarcadas, setAsistenciasMarcadas] = useState<Record<number, boolean>>({});
  const [reprogramar, setReprogramar] = useState(false);
  const [observaciones, setObservaciones] = useState('');

  const [modalSesionAbierto, setModalSesionAbierto] = useState(false);
  const [sesionEditando, setSesionEditando] = useState<SesionInduccion | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [errorModal, setErrorModal] = useState('');
  const [success, setSuccess] = useState('');
  const [reload, setReload] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      documentosService.getParticipantesInduccion(semestre, controller.signal),
      documentosService.getProyectosInduccion(semestre, controller.signal),
      documentosService.getSesionesInduccion(semestre, controller.signal),
    ]).then(([participantes, listaProyectos, listaSesiones]) => {
      if (controller.signal.aborted) return;
      setData(participantes);
      setProyectos(listaProyectos);
      setSesiones(listaSesiones);
    }).catch((failure: unknown) => {
      if (!controller.signal.aborted) setError(mensajeError(failure));
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false);
    });
    return () => controller.abort();
  }, [semestre, reload]);

  function actualizar() {
    setLoading(true);
    setError('');
    setReload((value) => value + 1);
  }

  function abrirModalAsistencia(persona: ParticipanteInduccion) {
    const mapa: Record<number, boolean> = {};
    for (const s of persona.sesiones) {
      mapa[s.sesionId] = s.asistio;
    }
    setAsistenciasMarcadas(mapa);
    setReprogramar(persona.estadoInduccion === 'REPROGRAMAR');
    setObservaciones(persona.observaciones ?? '');
    setErrorModal('');
    setParticipante(persona);
  }

  function abrirCrearSesion() {
    setErrorModal('');
    setSesionEditando(null);
    setModalSesionAbierto(true);
  }

  function abrirEditarSesion(sesion: SesionInduccion) {
    setErrorModal('');
    setSesionEditando(sesion);
    setModalSesionAbierto(true);
  }

  async function guardar(action: () => Promise<void>) {
    setSaving(true);
    setErrorModal('');
    setSuccess('');
    try {
      await action();
      setParticipante(undefined);
      setModalSesionAbierto(false);
      setSesionEditando(null);
      actualizar();
    } catch (failure) {
      setErrorModal(mensajeError(failure));
    } finally {
      setSaving(false);
    }
  }

  function registrarAsistencia(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!participante) return;
    const asistencias = participante.sesiones.map((s) => ({
      sesionId: s.sesionId,
      asistio: Boolean(asistenciasMarcadas[s.sesionId]),
    }));
    void guardar(async () => {
      await documentosService.registrarAsistenciaMasivaInduccion(semestre, {
        userId: participante.userId,
        asistencias,
        reprogramar,
        observaciones: observaciones.trim(),
      });
      setSuccess(`Asistencia de ${participante.nombreCompleto} guardada.`);
    });
  }

  function guardarSesion(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const titulo = String(form.get('titulo') ?? '').trim();
    const fechaHora = String(form.get('fechaHora') ?? '');
    const proyecto = String(form.get('proyectoId') ?? '');
    const modalidad = form.get('modalidad') === 'VIRTUAL' ? 'VIRTUAL' : 'PRESENCIAL';
    if (!titulo || !fechaHora) {
      setErrorModal('Ingresa el título y la fecha de la sesión.');
      return;
    }
    const payload = {
      titulo,
      fechaHora: new Date(`${fechaHora}-04:00`).toISOString(),
      modalidad: modalidad as 'PRESENCIAL' | 'VIRTUAL',
      lugarEnlace: String(form.get('lugarEnlace') ?? '').trim() || null,
      facilitador: String(form.get('facilitador') ?? '').trim() || null,
      proyectoId: proyecto ? Number(proyecto) : null,
    };
    void guardar(async () => {
      if (sesionEditando) {
        await documentosService.editarSesionInduccion(semestre, sesionEditando.id, payload);
        setSuccess(`Sesión «${titulo}» actualizada.`);
      } else {
        await documentosService.crearSesionInduccion(semestre, payload);
        setSuccess(`Sesión de inducción «${titulo}» creada.`);
      }
    });
  }

  const participantes = data?.participantes.filter((persona) => {
    const matchProyecto = !proyectoId || String(persona.proyectoId) === proyectoId;
    const matchEstado = !filtroEstado || persona.estadoInduccion === filtroEstado;
    const q = busqueda.trim().toLocaleLowerCase('es');
    const matchTexto = !q || `${persona.nombreCompleto} ${persona.ci} ${persona.proyectoAsignado}`
      .toLocaleLowerCase('es')
      .includes(q);
    return matchProyecto && matchEstado && matchTexto;
  }) ?? [];

  const sesionesVisibles = sesiones.filter(
    (s) => !proyectoId || !s.proyectoId || String(s.proyectoId) === proyectoId,
  );

  const kpis = data && [
    ['Voluntarios habilitados', data.kpis.voluntariosHabilitados],
    ['Inducción completada', data.kpis.induccionCompletada],
    ['Pendientes de inducción', data.kpis.pendientesInduccion],
    ['Reprogramar asistencia', data.kpis.reprogramarAsistencia],
  ];

  function exportar() {
    const escapar = (value: string | null | undefined) => {
      const texto = value ?? '';
      const seguro = /^[=+@-]|^[\t\r\n]/.test(texto) ? "'" + texto : texto;
      return '"' + seguro.replaceAll('"', '""') + '"';
    };
    const filas = participantes.map((persona) => [
      persona.nombreCompleto,
      persona.ci,
      persona.rol,
      persona.proyectoAsignado,
      `${persona.sesionesAsistidas} de ${persona.totalSesiones}`,
      estados[persona.estadoInduccion],
    ].map(escapar).join(','));
    const encabezado = '\uFEFFNombre,CI,Rol,Proyecto,Sesiones asistidas,Estado de inducción\r\n';
    const csv = new Blob([encabezado, filas.join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(csv);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Induccion_${semestre.replace('/', '_')}.csv`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const selectorProyectos = proyectos.map((proyecto) => (
    <option key={proyecto.id} value={proyecto.id}>{proyecto.nombre}</option>
  ));

  const marcadasActual = participante
    ? participante.sesiones.filter((s) => asistenciasMarcadas[s.sesionId]).length
    : 0;

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="page-title">Control de inducción</h1>
          <p className="text-sm text-cato-muted">Gestión {semestre} · Sesiones de inducción y capacitación</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" isLoading={loading} onClick={actualizar}>Actualizar</Button>
          <Button disabled={loading} onClick={abrirCrearSesion}>Crear Nueva Sesión de Inducción</Button>
        </div>
      </header>

      {error && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-800">{error}</p>}
      {success && <p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">{success}</p>}
      {loading && !data && <p role="status" className="text-sm text-cato-muted">Cargando participantes…</p>}

      {kpis && (
        <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {kpis.map(([label, value]) => (
            <div key={label} className="rounded-xl border border-cato-border bg-white p-3">
              <dt className="text-xs text-cato-muted">{label}</dt>
              <dd className="mt-1 text-xl font-bold text-cato-navy">{value}</dd>
            </div>
          ))}
        </dl>
      )}

      {data && (
        <section className="space-y-3 rounded-xl border border-cato-border bg-white p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-cato-navy">
              Sesiones programadas ({sesionesVisibles.length})
            </h2>
          </div>
          {sesionesVisibles.length === 0 ? (
            <p className="text-sm text-cato-muted">
              Aún no hay sesiones creadas para este filtro. Crea una nueva sesión para registrar asistencias.
            </p>
          ) : (
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {sesionesVisibles.map((sesion) => (
                <article key={sesion.id} className="flex flex-col justify-between gap-2 rounded-lg border border-cato-border p-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-1">
                      <span className="font-semibold text-sm text-cato-navy">{sesion.titulo}</span>
                      <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${sesion.modalidad === 'VIRTUAL' ? 'bg-sky-100 text-sky-900' : 'bg-indigo-100 text-indigo-900'}`}>
                        {sesion.modalidad === 'VIRTUAL' ? 'Virtual' : 'Presencial'}
                      </span>
                    </div>
                    <p className="text-xs text-cato-muted">{mostrarFechaHora(sesion.fechaHora)}</p>
                    <p className="text-xs text-cato-navy">
                      {sesion.proyectoNombre ?? 'Sesión general (todos los proyectos)'}
                    </p>
                    {sesion.lugarEnlace && (
                      <p className="break-all text-xs text-cato-muted">Lugar/Enlace: {sesion.lugarEnlace}</p>
                    )}
                    {sesion.facilitador && (
                      <p className="text-xs text-cato-muted">Facilitador: {sesion.facilitador}</p>
                    )}
                  </div>
                  <div className="flex justify-end">
                    <Button size="sm" variant="outline" onClick={() => abrirEditarSesion(sesion)}>
                      Editar sesión
                    </Button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {data && (
        <section className="space-y-3 rounded-xl border border-cato-border bg-white p-4">
          <div className="flex flex-wrap items-end gap-3">
            <label className={etiqueta}>
              Buscar voluntario
              <input
                className={campo}
                value={busqueda}
                placeholder="Nombre, CI o proyecto"
                onChange={(event) => setBusqueda(event.target.value)}
              />
            </label>
            <label className={etiqueta}>
              Proyecto
              <select className={campo} value={proyectoId} onChange={(event) => setProyectoId(event.target.value)}>
                <option value="">Todos los proyectos</option>{selectorProyectos}
              </select>
            </label>
            <label className={etiqueta}>
              Estado
              <select className={campo} value={filtroEstado} onChange={(event) => setFiltroEstado(event.target.value)}>
                <option value="">Todos los estados</option>
                {Object.entries(estados).map(([estado, label]) => <option key={estado} value={estado}>{label}</option>)}
              </select>
            </label>
            <Button variant="outline" disabled={!participantes.length} onClick={exportar}>Exportar lista</Button>
          </div>
          <div className="overflow-x-auto" tabIndex={0}>
            <table className="min-w-[640px] w-full border-collapse text-left text-sm">
              <thead className="bg-slate-50 text-cato-navy">
                <tr>{['Voluntario', 'Proyecto', 'Documentos', 'Sesiones', 'Estado', 'Acción'].map((label) =>
                  <th key={label} className="p-2 font-semibold">{label}</th>)}</tr>
              </thead>
              <tbody>
                {participantes.map((persona) => (
                  <tr key={`usuario-${persona.userId}`} className="border-b border-cato-border">
                    <th scope="row" className="p-2 font-medium text-cato-navy">
                      {persona.nombreCompleto}
                      <span className="block text-xs text-cato-muted">CI {persona.ci}</span>
                      {roles[persona.rol] && (
                        <span className={`mt-1 inline-block rounded-full px-2 py-0.5 text-xs ${roles[persona.rol][1]}`}>
                          {roles[persona.rol][0]}
                        </span>
                      )}
                    </th>
                    <td className="p-2">{persona.proyectoAsignado}</td>
                    <td className="p-2">{persona.documentosHabilitados ? 'Habilitados' : 'Pendientes'}</td>
                    <td className="p-2">
                      <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${badgeSesiones(persona.sesionesAsistidas, persona.totalSesiones)}`}>
                        {persona.totalSesiones === 0
                          ? 'Sin sesiones creadas'
                          : `${persona.sesionesAsistidas} de ${persona.totalSesiones} sesiones`}
                      </span>
                    </td>
                    <td className="p-2">
                      <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${colorEstado[persona.estadoInduccion]}`}>
                        {estados[persona.estadoInduccion]}
                      </span>
                    </td>
                    <td className="p-2">
                      {persona.totalSesiones === 0 ? (
                        <span className="text-xs text-cato-muted">Sin sesiones programadas</span>
                      ) : (
                        <Button size="sm" variant="outline" disabled={loading} onClick={() => abrirModalAsistencia(persona)}>
                          Registrar Asistencia
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
                {participantes.length === 0 && (
                  <tr><td colSpan={6} className="p-4 text-center text-cato-muted">No hay participantes para estos filtros.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <Modal
        title="Registrar Asistencia"
        subtitle={participante ? `${participante.nombreCompleto} · ${participante.proyectoAsignado}` : undefined}
        isOpen={Boolean(participante)}
        maxWidth="2xl"
        onClose={() => { if (!saving) setParticipante(undefined); }}
      >
        {participante && (
          <form onSubmit={registrarAsistencia} className="space-y-4">
            {errorModal && <p role="alert" className="rounded-lg bg-rose-50 p-2.5 text-sm text-rose-800">{errorModal}</p>}

            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2 text-sm">
              <span className="font-medium text-cato-navy">
                Sesiones aplicables ({marcadasActual} de {participante.sesiones.length} marcadas)
              </span>
              <span className="text-xs text-cato-muted">Marca Sí / No con un clic por cada sesión</span>
            </div>

            <ul className="space-y-2">
              {participante.sesiones.map((sesion) => {
                const marcada = Boolean(asistenciasMarcadas[sesion.sesionId]);
                return (
                  <li key={sesion.sesionId}>
                    <label className={`flex cursor-pointer items-start justify-between gap-3 rounded-lg border p-3 transition-colors ${marcada ? 'border-emerald-300 bg-emerald-50/50' : 'border-cato-border bg-white'}`}>
                      <div className="space-y-1">
                        <p className="text-sm font-semibold text-cato-navy">{sesion.titulo}</p>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-cato-muted">
                          <span>{mostrarFechaHora(sesion.fechaHora)}</span>
                          <span>·</span>
                          <span>{sesion.modalidad === 'VIRTUAL' ? 'Virtual' : 'Presencial'}</span>
                          <span>·</span>
                          <span>{sesion.proyectoNombre ?? 'General'}</span>
                        </div>
                        {sesion.lugarEnlace && (
                          <p className="break-all text-xs text-cato-muted">{sesion.lugarEnlace}</p>
                        )}
                      </div>
                      <div className="flex shrink-0 items-center gap-2 pt-0.5">
                        <input
                          type="checkbox"
                          checked={marcada}
                          disabled={saving}
                          onChange={(event) => {
                            const checked = event.target.checked;
                            setAsistenciasMarcadas((prev) => ({
                              ...prev,
                              [sesion.sesionId]: checked,
                            }));
                          }}
                          className="h-4 w-4 accent-emerald-600"
                        />
                        <span className={`min-w-[2.2rem] rounded-full px-2 py-0.5 text-center text-xs font-semibold ${marcada ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'}`}>
                          {marcada ? 'Sí' : 'No'}
                        </span>
                      </div>
                    </label>
                  </li>
                );
              })}
            </ul>

            <label className="flex items-center gap-2 text-sm text-cato-navy">
              <input
                type="checkbox"
                checked={reprogramar}
                disabled={saving}
                onChange={(event) => setReprogramar(event.target.checked)}
              />
              Marcar para reprogramar si no asistió a ninguna sesión
            </label>

            <label className={etiqueta}>
              Observaciones
              <textarea
                rows={2}
                className={campo}
                value={observaciones}
                disabled={saving}
                onChange={(event) => setObservaciones(event.target.value)}
                placeholder="Notas opcionales sobre la inducción del voluntario"
              />
            </label>

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" disabled={saving} onClick={() => setParticipante(undefined)}>
                Cancelar
              </Button>
              <Button type="submit" isLoading={saving}>Guardar asistencia</Button>
            </div>
          </form>
        )}
      </Modal>

      <Modal
        title={sesionEditando ? 'Editar sesión de inducción' : 'Crear Nueva Sesión de Inducción'}
        isOpen={modalSesionAbierto}
        onClose={() => { if (!saving) { setModalSesionAbierto(false); setSesionEditando(null); } }}
      >
        <form key={sesionEditando?.id ?? 'nueva'} onSubmit={guardarSesion} className="space-y-3">
          {errorModal && <p role="alert" className="rounded-lg bg-rose-50 p-2.5 text-sm text-rose-800">{errorModal}</p>}
          <label className={etiqueta}>
            Título
            <input name="titulo" required className={campo} defaultValue={sesionEditando?.titulo ?? ''} placeholder="Ej. Inducción general o Capacitación del proyecto" />
          </label>
          <label className={etiqueta}>
            Fecha y hora (Bolivia)
            <input
              name="fechaHora"
              type="datetime-local"
              required
              className={campo}
              defaultValue={sesionEditando ? aInputDateTimeBolivia(sesionEditando.fechaHora) : ''}
            />
          </label>
          <label className={etiqueta}>
            Modalidad
            <select name="modalidad" className={campo} defaultValue={sesionEditando?.modalidad ?? 'PRESENCIAL'}>
              <option value="PRESENCIAL">Presencial</option>
              <option value="VIRTUAL">Virtual</option>
            </select>
          </label>
          <label className={etiqueta}>
            Proyecto
            <select
              name="proyectoId"
              className={campo}
              defaultValue={sesionEditando ? (sesionEditando.proyectoId ? String(sesionEditando.proyectoId) : '') : proyectoId}
            >
              <option value="">Sesión general para todos los proyectos</option>
              {selectorProyectos}
            </select>
          </label>
          <label className={etiqueta}>
            Lugar o enlace
            <input name="lugarEnlace" className={campo} defaultValue={sesionEditando?.lugarEnlace ?? ''} placeholder="Ej. Aula B-201 o enlace Meet/Zoom" />
          </label>
          <label className={etiqueta}>
            Facilitador
            <input
              name="facilitador"
              className={campo}
              defaultValue={sesionEditando?.facilitador ?? nombreUsuarioActual}
              placeholder="Nombre del facilitador o Catolíder"
            />
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" disabled={saving} onClick={() => { setModalSesionAbierto(false); setSesionEditando(null); }}>
              Cancelar
            </Button>
            <Button type="submit" isLoading={saving}>
              {sesionEditando ? 'Guardar cambios' : 'Agendar sesión'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

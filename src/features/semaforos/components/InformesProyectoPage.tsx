import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  Building2,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  ExternalLink,
  Eye,
  Filter,
  MessageSquareText,
  Save,
  Send,
  Star,
  UserCheck,
  Users,
} from 'lucide-react';
import { useActiveSemester } from '../../../components/layout/active-semester';
import { Button } from '../../../components/ui/Button';
import { Modal } from '../../../components/ui/Modal';
import { useAuth } from '../../auth/hooks/useAuth';
import { cierre, type InformeProyecto } from '../services/cierre-semestral.service';

const campo =
  'mt-1.5 block w-full rounded-xl border border-cato-border bg-white px-3.5 py-2.5 text-sm text-cato-text shadow-2xs focus:border-cato-navy focus:outline-none focus:ring-2 focus:ring-cato-navy/20 transition-colors';

function useInformes(admin: boolean) {
  const semestre = useActiveSemester();
  const [intento, setIntento] = useState(0);
  const [resultado, setResultado] = useState<{ semestre: string; datos: InformeProyecto[]; error?: string }>();
  useEffect(() => {
    let vigente = true;
    cierre.informes(semestre, admin).then(
      (datos) => { if (vigente) setResultado({ semestre, datos }); },
      (err: Error) => { if (vigente) setResultado({ semestre, datos: [], error: err.message }); },
    );
    return () => { vigente = false; };
  }, [semestre, admin, intento]);
  return { semestre, reintentar: () => { setResultado(undefined); setIntento((valor) => valor + 1); }, ...(resultado?.semestre === semestre ? resultado : {}) };
}

export function AdminInformesProyectosPage() {
  const { semestre, datos, error, reintentar } = useInformes(true);
  const [continuidad, setContinuidad] = useState('');
  const [seleccion, setSeleccion] = useState<number>();
  const visibles = datos?.filter(
    ({ estado, informe }) =>
      !continuidad ||
      (continuidad === 'pendiente'
        ? estado !== 'ENVIADO'
        : informe?.solicitaContinuidadConvenio === (continuidad === 'si')),
  );
  const activo = datos?.find((p) => p.proyectoId === seleccion);
  const informe = activo?.informe;

  const totalProyectos = datos?.length ?? 0;
  const totalEnviados = datos?.filter((p) => p.estado === 'ENVIADO').length ?? 0;
  const totalPendientes = totalProyectos - totalEnviados;
  const totalContinuan = datos?.filter((p) => p.informe?.solicitaContinuidadConvenio).length ?? 0;

  return (
    <div className="space-y-6">
      {/* Encabezado */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-cato-gold bg-cato-navy px-3 py-1 rounded-full">
            <ClipboardCheck className="w-3.5 h-3.5" />
            Evaluación de Proyectos Receptores · Gestión {semestre}
          </span>
          <h1 className="page-title">
            Informes de Proyectos Receptores
          </h1>
          <p className="text-sm text-cato-muted">
            Revisa las respuestas enviadas por los encargados externos, calificaciones y continuidad del convenio.
          </p>
        </div>

        <label className="block w-full sm:w-64 text-xs font-bold uppercase tracking-wider text-cato-navy">
          <span className="inline-flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5 text-cato-steel" />
            Filtrar por continuidad
          </span>
          <select
            className={campo}
            value={continuidad}
            onChange={(e) => setContinuidad(e.target.value)}
          >
            <option value="">Todas las respuestas</option>
            <option value="si">Sí solicita continuidad</option>
            <option value="no">No solicita continuidad</option>
            <option value="pendiente">Pendiente de envío</option>
          </select>
        </label>
      </header>

      {/* Tarjetas resumen */}
      {datos && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-cato-border bg-white p-4 shadow-2xs">
            <p className="text-xs font-bold uppercase tracking-wider text-cato-muted">
              Proyectos en gestión
            </p>
            <p className="text-2xl font-black text-cato-navy mt-1">{totalProyectos}</p>
          </div>
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 shadow-2xs">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">
              Informes enviados
            </p>
            <p className="text-2xl font-black text-emerald-700 mt-1">{totalEnviados}</p>
          </div>
          <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-4 shadow-2xs">
            <p className="text-xs font-bold uppercase tracking-wider text-amber-800">
              Pendientes
            </p>
            <p className="text-2xl font-black text-amber-700 mt-1">{totalPendientes}</p>
          </div>
          <div className="rounded-2xl border border-blue-200 bg-blue-50/60 p-4 shadow-2xs">
            <p className="text-xs font-bold uppercase tracking-wider text-cato-navy">
              Solicitan continuidad
            </p>
            <p className="text-2xl font-black text-cato-navy mt-1">{totalContinuan}</p>
          </div>
        </div>
      )}

      {!datos && (
        <div role="status" className="cato-card p-10 text-center text-sm text-cato-muted">
          Cargando informes…
        </div>
      )}
      {error && (
        <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          <p>{error}</p>
          <Button className="mt-3" variant="outline" onClick={reintentar}>Volver a intentar</Button>
        </div>
      )}
      {!error && visibles?.length === 0 && (
        <div className="cato-card p-10 text-center text-sm text-cato-muted">
          Sin proyectos para el filtro seleccionado.
        </div>
      )}

      {!!visibles?.length && (
        <div className="overflow-hidden rounded-2xl border border-cato-border bg-white shadow-card">
          <div className="overflow-x-auto" tabIndex={0}>
            <table className="w-full text-left text-sm">
              <thead className="bg-cato-navy text-white text-xs uppercase tracking-wider">
                <tr>
                  <th className="px-4 py-3.5 font-bold" scope="col">Proyecto</th>
                  <th className="px-4 py-3.5 font-bold" scope="col">Estado</th>
                  <th className="px-4 py-3.5 font-bold" scope="col">Continuidad</th>
                  <th className="px-4 py-3.5 font-bold" scope="col">Cupos Próx.</th>
                  <th className="px-4 py-3.5 font-bold text-right" scope="col">Respuesta</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cato-border">
                {visibles.map((p) => (
                  <tr key={p.proyectoId} className="hover:bg-cato-canvas/60 transition-colors">
                    <th scope="row" className="px-4 py-3.5 font-bold text-cato-navy">
                      <div className="flex items-center gap-2">
                        <Building2 className="w-4 h-4 text-cato-gold shrink-0" />
                        <span>{p.nombreProyecto}</span>
                      </div>
                    </th>
                    <td className="px-4 py-3.5">
                      {p.estado === 'ENVIADO' ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Enviado
                        </span>
                      ) : p.estado === 'BORRADOR' ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-xs font-bold text-cato-navy">
                          <Save className="w-3.5 h-3.5" />
                          Borrador
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-800">
                          <Clock className="w-3.5 h-3.5" />
                          Sin enviar
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      {p.informe ? (
                        p.informe.solicitaContinuidadConvenio ? (
                          <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                            Sí
                          </span>
                        ) : (
                          <span className="inline-flex items-center rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-xs font-bold text-rose-700">
                            No
                          </span>
                        )
                      ) : (
                        <span className="text-cato-muted">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-cato-navy">
                      {p.informe
                        ? p.informe.solicitaContinuidadConvenio
                          ? (p.informe.cuposSolicitadosProximoSemestre ?? '—')
                          : 'No aplica'
                        : '—'}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      {p.informe ? (
                        <Button
                          type="button"
                          variant="primary"
                          size="sm"
                          onClick={() => setSeleccion(p.proyectoId)}
                          leftIcon={<Eye className="w-3.5 h-3.5" />}
                        >
                          Ver informe
                        </Button>
                      ) : (
                        <span className="text-xs text-cato-muted italic">Sin respuesta</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal Pop-up con todos los datos del informe */}
      <Modal
        isOpen={Boolean(activo && informe)}
        onClose={() => setSeleccion(undefined)}
        title={activo ? `Informe — ${activo.nombreProyecto}` : 'Detalle del Informe'}
        subtitle={activo ? `Gestión ${activo.semestre} · Respuesta oficial del proyecto receptor` : undefined}
        size="lg"
      >
        {activo && informe && (
          <div className="space-y-5">
            {/* Responsable y Fecha */}
            <div className="rounded-xl border border-blue-200/80 bg-blue-50/60 p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
              <div>
                <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-cato-muted">
                  <UserCheck className="w-3.5 h-3.5 text-cato-navy" />
                  Responsable
                </span>
                <p className="font-bold text-cato-navy mt-0.5">
                  {informe.nombreResponsableLlenado || '—'}
                </p>
              </div>
              <div>
                <span className="block text-xs font-bold uppercase tracking-wider text-cato-muted">
                  Cargo en la institución
                </span>
                <p className="font-semibold text-cato-text mt-0.5">
                  {informe.cargoResponsable || '—'}
                </p>
              </div>
              <div>
                <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-cato-muted">
                  <CalendarDays className="w-3.5 h-3.5 text-cato-navy" />
                  Fecha de envío
                </span>
                <p className="font-semibold text-cato-text mt-0.5">
                  {informe.fechaEvaluacion}
                </p>
              </div>
            </div>

            {/* Métricas de Participación y Calificación */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl border border-cato-border bg-cato-canvas p-3.5">
                <span className="block text-xs font-bold uppercase tracking-wider text-cato-muted">
                  Voluntarios recibidos
                </span>
                <p className="text-xl font-black text-cato-navy mt-1">
                  {informe.voluntariosRecibidos}
                </p>
              </div>
              <div className="rounded-xl border border-cato-border bg-cato-canvas p-3.5">
                <span className="block text-xs font-bold uppercase tracking-wider text-cato-muted">
                  Culminaron
                </span>
                <p className="text-xl font-black text-cato-navy mt-1">
                  {informe.voluntariosCulminados}
                </p>
              </div>
              <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-3.5">
                <span className="flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-amber-900">
                  <Star className="w-3 h-3 text-amber-600" />
                  Calif. Grupo
                </span>
                <p className="text-xl font-black text-amber-900 mt-1">
                  {informe.calificacionGrupo ? `${informe.calificacionGrupo} / 5` : 'Sin calificar'}
                </p>
              </div>
              <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-3.5">
                <span className="flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-amber-900">
                  <Star className="w-3 h-3 text-amber-600" />
                  Calif. Catolíder
                </span>
                <p className="text-xl font-black text-amber-900 mt-1">
                  {informe.calificacionCatolider ? `${informe.calificacionCatolider} / 5` : 'Sin calificar'}
                </p>
              </div>
            </div>

            {/* Continuidad y Cupos */}
            <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/50 p-4 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span className="block text-xs font-bold uppercase tracking-wider text-emerald-900">
                    ¿Desea continuar el voluntariado el próximo semestre?
                  </span>
                  <div className="mt-1">
                    {informe.solicitaContinuidadConvenio ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 text-white px-3 py-0.5 text-xs font-bold">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Sí, solicita continuidad
                      </span>
                    ) : (
                      <span className="inline-flex items-center rounded-full bg-rose-600 text-white px-3 py-0.5 text-xs font-bold">
                        No solicita continuidad
                      </span>
                    )}
                  </div>
                </div>
                <div className="sm:text-right">
                  <span className="block text-xs font-bold uppercase tracking-wider text-emerald-900">
                    Cupos solicitados próximo semestre
                  </span>
                  <p className="text-2xl font-black text-cato-navy">
                    {informe.solicitaContinuidadConvenio
                      ? (informe.cuposSolicitadosProximoSemestre ?? '—')
                      : 'No aplica'}
                  </p>
                </div>
              </div>
              {informe.justificacionContinuidad && (
                <div className="rounded-lg border border-emerald-200 bg-white p-3">
                  <span className="block text-[11px] font-bold uppercase tracking-wider text-emerald-900 mb-1">
                    Justificación de continuidad
                  </span>
                  <p className="whitespace-pre-wrap text-sm text-cato-text leading-relaxed">
                    {informe.justificacionContinuidad}
                  </p>
                </div>
              )}
            </div>

            {/* Observaciones, sugerencias e impacto */}
            <div className="rounded-xl border border-purple-200/80 bg-purple-50/40 p-4 space-y-2">
              <h3 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-purple-900">
                <MessageSquareText className="w-4 h-4 text-purple-700" />
                Observaciones, sugerencias e impacto social
              </h3>
              <p className="whitespace-pre-wrap text-sm text-cato-text leading-relaxed bg-white rounded-lg border border-purple-100 p-3.5">
                {informe.bloque4ObservacionesSugerenciasLibres}
              </p>
            </div>

            {informe.documentoRespaldoUrl?.startsWith('https://') && (
              <div className="pt-1">
                <a
                  href={informe.documentoRespaldoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-cato-navy hover:underline"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Abrir documento de respaldo
                </a>
              </div>
            )}

            <div className="flex justify-end pt-3 border-t border-cato-border">
              <Button type="button" variant="primary" onClick={() => setSeleccion(undefined)}>
                Cerrar
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

function FormularioInforme({ proyecto }: { proyecto: InformeProyecto }) {
  const { user } = useAuth();
  const formRef = useRef<HTMLFormElement>(null);
  const informeInicial = proyecto.informe;
  const [estadoInforme, setEstadoInforme] = useState(proyecto.estado);
  const [informeEnviado, setInformeEnviado] = useState(
    proyecto.estado === 'ENVIADO' ? proyecto.informe : null,
  );
  const [ocupado, setOcupado] = useState(false);
  const [continua, setContinua] = useState<'si' | 'no' | ''>(
    informeInicial ? (informeInicial.solicitaContinuidadConvenio ? 'si' : 'no') : '',
  );
  const [mensaje, setMensaje] = useState<{ error: boolean; texto: string }>();

  const nombrePerfil = user
    ? [user.nombres, user.primerApellido, user.segundoApellido].filter(Boolean).join(' ')
    : informeEnviado?.nombreResponsableLlenado || informeInicial?.nombreResponsableLlenado || 'Encargado Receptor';
  const cargoPerfil = user?.cargo || informeEnviado?.cargoResponsable || informeInicial?.cargoResponsable || '';

  if (estadoInforme === 'ENVIADO' && informeEnviado) {
    return (
      <div className="overflow-hidden rounded-2xl border border-emerald-200 bg-white shadow-card">
        <div className="bg-gradient-to-r from-cato-navy via-cato-navy-dark to-[#00284d] px-6 py-4 text-white flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-400/20 border border-emerald-300/40 flex items-center justify-center text-emerald-300 shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-extrabold tracking-tight text-white">
              Informe Registrado — {proyecto.nombreProyecto}
            </h2>
            <p className="text-xs text-blue-200">
              Gestión {proyecto.semestre} · Enviado a Pastoral Universitaria UCB
            </p>
          </div>
        </div>

        <div className="p-6 sm:p-8 text-center space-y-5">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <div className="space-y-1.5 max-w-lg mx-auto">
            <h3 className="text-xl font-black text-cato-navy">
              Ya llenaste el formulario de este periodo
            </h3>
            <p className="text-sm text-cato-slate leading-relaxed">
              Tu informe del proyecto <strong>{proyecto.nombreProyecto}</strong> para la gestión{' '}
              <strong>{proyecto.semestre}</strong> ya fue enviado y registrado correctamente. Este
              formulario se completa una sola vez por periodo.
            </p>
          </div>

          <div className="max-w-xl mx-auto grid grid-cols-2 sm:grid-cols-4 gap-3 text-left text-xs pt-2">
            <div className="rounded-xl border border-blue-200/80 bg-blue-50/50 p-3">
              <span className="block text-xs font-bold uppercase text-cato-muted">Recibidos</span>
              <span className="text-base font-black text-cato-navy">{informeEnviado.voluntariosRecibidos}</span>
            </div>
            <div className="rounded-xl border border-blue-200/80 bg-blue-50/50 p-3">
              <span className="block text-xs font-bold uppercase text-cato-muted">Culminaron</span>
              <span className="text-base font-black text-cato-navy">{informeEnviado.voluntariosCulminados}</span>
            </div>
            <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/50 p-3">
              <span className="block text-xs font-bold uppercase text-cato-muted">Continuidad</span>
              <span className="text-base font-black text-emerald-800">
                {informeEnviado.solicitaContinuidadConvenio ? 'Sí' : 'No'}
              </span>
            </div>
            <div className="rounded-xl border border-amber-200/80 bg-amber-50/50 p-3">
              <span className="block text-xs font-bold uppercase text-cato-muted">Cupos prox.</span>
              <span className="text-base font-black text-amber-900">
                {informeEnviado.solicitaContinuidadConvenio
                  ? (informeEnviado.cuposSolicitadosProximoSemestre ?? '—')
                  : 'No aplica'}
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  function construirPayload(estadoDestino: 'BORRADOR' | 'ENVIADO') {
    const form = new FormData(formRef.current!);
    const texto = (clave: string) => String(form.get(clave) ?? '').trim();
    const nota = (clave: string) => (texto(clave) ? Number(texto(clave)) : undefined);
    const num = (clave: string) => (texto(clave) ? Number(texto(clave)) : 0);
    const solicitaContinuidad = continua === 'no' ? false : true;
    const cuposVal = solicitaContinuidad && texto('cupos') ? Number(texto('cupos')) : null;
    return {
      proyectoId: proyecto.proyectoId,
      semestre: proyecto.semestre,
      estado: estadoDestino,
      voluntariosRecibidos: num('recibidos'),
      voluntariosCulminados: num('culminados'),
      calificacionGrupo: nota('grupo'),
      calificacionCatolider: nota('catolider'),
      solicitaContinuidadConvenio: solicitaContinuidad,
      cuposSolicitadosProximoSemestre: cuposVal,
      justificacionContinuidad: texto('justificacionContinuidad'),
      bloque4ObservacionesSugerenciasLibres: texto('observaciones'),
    };
  }

  async function guardarBorrador() {
    if (!formRef.current) return;
    const payload = construirPayload('BORRADOR');
    setOcupado(true);
    setMensaje(undefined);
    try {
      await cierre.enviarInforme(payload);
      setEstadoInforme('BORRADOR');
      setMensaje({
        error: false,
        texto: 'Borrador guardado correctamente. Puedes continuar editando antes de enviarlo.',
      });
    } catch (err) {
      setMensaje({
        error: true,
        texto: err instanceof Error ? err.message : 'No se pudo guardar el borrador.',
      });
    } finally {
      setOcupado(false);
    }
  }

  async function enviar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!continua) {
      setMensaje({
        error: true,
        texto: 'Selecciona si deseas que el voluntariado continúe el próximo semestre.',
      });
      return;
    }
    const payload = construirPayload('ENVIADO');
    if (!payload.justificacionContinuidad) {
      setMensaje({
        error: true,
        texto: 'Por favor indica la justificación sobre la continuidad del convenio.',
      });
      return;
    }
    if (payload.solicitaContinuidadConvenio && (!payload.cuposSolicitadosProximoSemestre || payload.cuposSolicitadosProximoSemestre < 1)) {
      setMensaje({
        error: true,
        texto: 'Indica cuántos cupos solicitas para el próximo semestre.',
      });
      return;
    }
    setOcupado(true);
    setMensaje(undefined);
    try {
      await cierre.enviarInforme(payload);
      setEstadoInforme('ENVIADO');
      setInformeEnviado({
        ...payload,
        nombreResponsableLlenado: nombrePerfil,
        cargoResponsable: cargoPerfil || null,
        fechaEvaluacion: new Date().toISOString().slice(0, 10),
      });
    } catch (err) {
      setMensaje({
        error: true,
        texto: err instanceof Error ? err.message : 'No se pudo enviar el informe.',
      });
    } finally {
      setOcupado(false);
    }
  }

  return (
    <form
      ref={formRef}
      onSubmit={(event) => void enviar(event)}
      className="overflow-hidden rounded-2xl border border-cato-border bg-white shadow-card"
    >
      {/* Cabecera de color institucional */}
      <div className="bg-gradient-to-r from-cato-navy via-cato-navy-dark to-[#00284d] px-6 py-4 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-cato-gold/20 border border-cato-gold/40 flex items-center justify-center text-cato-gold shrink-0">
            <ClipboardCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-extrabold tracking-tight text-white">
                Evaluación Semestral — {proyecto.nombreProyecto}
              </h2>
              {estadoInforme === 'BORRADOR' && (
                <span className="text-[11px] font-bold uppercase tracking-wider rounded-full bg-amber-300 text-cato-navy px-2.5 py-0.5">
                  Borrador guardado
                </span>
              )}
            </div>
            <p className="text-xs text-blue-200">
              Gestión {proyecto.semestre} · Retroalimentación oficial para Pastoral UCB
            </p>
          </div>
        </div>
        <div className="inline-flex items-center gap-2 rounded-xl bg-white/10 border border-white/15 px-3 py-1.5 text-xs text-blue-100">
          <UserCheck className="w-4 h-4 text-cato-gold shrink-0" />
          <span>
            <strong className="text-white">{nombrePerfil}</strong>
            {cargoPerfil ? ` · ${cargoPerfil}` : ''}
          </span>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Bloque 1: Participación */}
        <div className="rounded-xl border border-blue-200/80 bg-blue-50/50 p-4 sm:p-5 space-y-4">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-cato-navy">
            <Users className="w-4 h-4 text-blue-700" />
            <span>1. Participación de Catovoluntarios</span>
          </div>
          <div className="grid gap-4 text-sm sm:grid-cols-2">
            <label className="font-semibold text-cato-navy">
              Voluntarios recibidos
              <input
                className={campo}
                required
                name="recibidos"
                type="number"
                min="0"
                defaultValue={informeInicial?.voluntariosRecibidos ?? ''}
              />
            </label>
            <label className="font-semibold text-cato-navy">
              Voluntarios que culminaron
              <input
                className={campo}
                required
                name="culminados"
                type="number"
                min="0"
                defaultValue={informeInicial?.voluntariosCulminados ?? ''}
              />
            </label>
          </div>
        </div>

        {/* Bloque 2: Calificación */}
        <div className="rounded-xl border border-amber-200/80 bg-amber-50/50 p-4 sm:p-5 space-y-4">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-900">
            <Star className="w-4 h-4 text-amber-600" />
            <span>2. Calificación del Desempeño (1 al 5)</span>
          </div>
          <div className="grid gap-4 text-sm sm:grid-cols-2">
            {[
              { id: 'grupo', etiqueta: 'Calificación al grupo', def: informeInicial?.calificacionGrupo },
              { id: 'catolider', etiqueta: 'Calificación al Catolíder', def: informeInicial?.calificacionCatolider },
            ].map((n) => (
              <label key={n.id} className="font-semibold text-cato-navy">
                {n.etiqueta}
                <select className={campo} name={n.id} defaultValue={n.def ? String(n.def) : ''}>
                  <option value="">Sin calificar</option>
                  {[1, 2, 3, 4, 5].map((v) => (
                    <option key={v} value={v}>
                      {v} {v === 5 ? '— Excelente' : v === 1 ? '— Deficiente' : ''}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>
        </div>

        {/* Bloque 3: Continuidad y Cupos */}
        <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/50 p-4 sm:p-5 space-y-4">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-emerald-900">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>3. Continuidad del Convenio y Cupos</span>
          </div>
          <div className="grid gap-4 text-sm sm:grid-cols-2 items-start">
            <fieldset className="space-y-2">
              <legend className="font-semibold text-cato-navy">
                ¿Desea que el voluntariado continúe el próximo semestre?
              </legend>
              <div className="grid grid-cols-2 gap-3 pt-1">
                <label
                  className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 cursor-pointer transition-all font-semibold ${
                    continua === 'si'
                      ? 'border-emerald-600 bg-emerald-100/80 text-emerald-900 ring-1 ring-emerald-500'
                      : 'border-cato-border bg-white text-cato-slate hover:border-emerald-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="continua"
                    value="si"
                    checked={continua === 'si'}
                    onChange={() => setContinua('si')}
                    required
                    className="h-4 w-4 text-emerald-600 focus:ring-emerald-500"
                  />
                  <span>Sí, continuar</span>
                </label>
                <label
                  className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 cursor-pointer transition-all font-semibold ${
                    continua === 'no'
                      ? 'border-rose-600 bg-rose-100/80 text-rose-900 ring-1 ring-rose-500'
                      : 'border-cato-border bg-white text-cato-slate hover:border-rose-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="continua"
                    value="no"
                    checked={continua === 'no'}
                    onChange={() => setContinua('no')}
                    required
                    className="h-4 w-4 text-rose-600 focus:ring-rose-500"
                  />
                  <span>No por ahora</span>
                </label>
              </div>
            </fieldset>

            {continua !== 'no' && (
              <label className="font-semibold text-cato-navy">
                Cupos solicitados para el próximo semestre
                <input
                  className={campo}
                  name="cupos"
                  required={continua === 'si'}
                  type="number"
                  min="1"
                  defaultValue={informeInicial?.cuposSolicitadosProximoSemestre ?? ''}
                />
              </label>
            )}
          </div>

          <label className="block text-sm font-semibold text-cato-navy">
            {continua === 'no'
              ? '¿Cuál es el motivo por el cual no desea continuar el próximo semestre? (Obligatorio)'
              : '¿Por qué desea continuar con el voluntariado el próximo semestre? (Obligatorio)'}
            <textarea
              className={campo}
              name="justificacionContinuidad"
              rows={3}
              required
              defaultValue={informeInicial?.justificacionContinuidad ?? ''}
              placeholder={
                continua === 'no'
                  ? 'Explica brevemente las razones o circunstancias institucionales...'
                  : 'Comenta por qué es valioso dar continuidad al programa en la institución...'
              }
            />
          </label>
        </div>

        {/* Bloque 4: Observaciones y Testimonio */}
        <div className="rounded-xl border border-purple-200/80 bg-purple-50/40 p-4 sm:p-5 space-y-3">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-purple-900">
            <MessageSquareText className="w-4 h-4 text-purple-700" />
            <span>4. Observaciones, Actividades Sugeridas e Impacto Social</span>
          </div>
          <label className="block text-sm font-semibold text-cato-navy">
            Comparte tu evaluación y recomendaciones para Pastoral UCB
            <textarea
              className={campo}
              name="observaciones"
              rows={5}
              required
              defaultValue={informeInicial?.bloque4ObservacionesSugerenciasLibres ?? ''}
              placeholder="Describe el desempeño de los catovoluntarios, el impacto en la población atendida y sugerencias para el siguiente semestre..."
            />
          </label>
        </div>

        {mensaje && (
          <div
            role={mensaje.error ? 'alert' : 'status'}
            className={`rounded-xl px-4 py-3 text-sm font-semibold border ${
              mensaje.error
                ? 'bg-rose-50 border-rose-200 text-rose-800'
                : 'bg-emerald-50 border-emerald-200 text-emerald-800'
            }`}
          >
            {mensaje.texto}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-cato-border">
          <Button
            type="button"
            variant="outline"
            disabled={ocupado}
            onClick={() => void guardarBorrador()}
            leftIcon={<Save className="w-4 h-4" />}
          >
            Guardar borrador
          </Button>
          <Button
            type="submit"
            variant="primary"
            isLoading={ocupado}
            leftIcon={<Send className="w-4 h-4" />}
          >
            Enviar informe a Pastoral
          </Button>
        </div>
      </div>
    </form>
  );
}

export function ReceptorInformePage() {
  const { semestre, datos, error, reintentar } = useInformes(false);
  const [seleccion, setSeleccion] = useState<number>();
  const proyecto = datos?.find((p) => p.proyectoId === seleccion) ?? datos?.[0];

  return (
    <div className="space-y-6">
      <header className="space-y-1.5">
        <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-purple-800 bg-purple-100 px-3 py-1 rounded-full border border-purple-200">
          <Building2 className="w-3.5 h-3.5 text-purple-700" />
          Portal Encargado Externo · Gestión {semestre}
        </span>
        <h1 className="page-title">
          Informe del Proyecto Receptor
        </h1>
        <p className="text-sm text-cato-muted">
          Evalúa la participación de los catovoluntarios e indica si deseas continuar el convenio para la siguiente gestión.
        </p>
      </header>

      {!datos && (
        <div role="status" className="cato-card p-8 text-center text-sm text-cato-muted">
          Cargando proyectos asignados…
        </div>
      )}
      {error && (
        <div role="alert" className="rounded-xl bg-rose-50 border border-rose-200 p-4 text-sm text-rose-800">
          <p>{error}</p>
          <Button className="mt-3" variant="outline" onClick={reintentar}>Volver a intentar</Button>
        </div>
      )}
      {!error && datos?.length === 0 && (
        <div className="cato-card p-8 text-center text-sm text-cato-muted">
          No tienes proyectos asignados en esta gestión.
        </div>
      )}

      {proyecto && (
        <div className="space-y-5">
          {datos && datos.length > 1 && (
            <label className="block max-w-md text-xs font-bold uppercase tracking-wider text-cato-navy">
              Proyecto a evaluar
              <select
                className={campo}
                value={proyecto.proyectoId}
                onChange={(e) => setSeleccion(Number(e.target.value))}
              >
                {datos.map((p) => (
                  <option key={p.proyectoId} value={p.proyectoId}>
                    {p.nombreProyecto}
                  </option>
                ))}
              </select>
            </label>
          )}
          <FormularioInforme key={semestre + '-' + proyecto.proyectoId} proyecto={proyecto} />
        </div>
      )}
    </div>
  );
}

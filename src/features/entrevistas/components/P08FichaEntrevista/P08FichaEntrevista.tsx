import { useState, type FC } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Info, Mic, Save } from 'lucide-react';
import { ExpedienteConsulta } from '../../../../components/ExpedienteConsulta';
import { AlertBanner } from '../../../../components/feedback/AlertBanner';
import { Button } from '../../../../components/ui/Button';
import { Input } from '../../../../components/ui/Input';
import { Modal } from '../../../../components/ui/Modal';
import { entrevistasApi } from '../../../../services/entrevistas.service';
import {
  BLOQUES_GUIA_ENTREVISTA,
  DICTAMEN_ENTREVISTA,
  PRESENTACION_GUIA_ENTREVISTA,
  TODAS_PREGUNTAS_GUIA,
} from '../../constants/entrevistas.constants';
import { useFichaEntrevista, useProyectosReceptores } from '../../hooks/useFichaEntrevista';
import type {
  DetalleEntrevista,
  FinalizarFichaPayload,
  ProyectoReceptorOpcion,
  RegistrarFichaPayload,
} from '../../types/entrevistas.types';
import { formatearFechaHora } from '../../utils/fechas';
import { AreaTexto } from '../AreaTexto';
import { EstadoCarga } from '../EstadoCarga';
import {
  BloqueFicha,
  EncabezadoFicha,
  EscalaApertura,
  HorariosPostulante,
  ProyectosSugeridosField,
  TarjetaPreguntaGuia,
  VeredictoEntrevista,
  type FichaFormValues,
} from './BloquesFicha';

type Aviso = { tipo: 'success' | 'danger'; texto: string } | null;

function valoresIniciales(detalle: DetalleEntrevista): FichaFormValues {
  const f = detalle.ficha;
  const ids =
    f.proyectosSugeridosIds && f.proyectosSugeridosIds.length > 0
      ? f.proyectosSugeridosIds.map(String)
      : f.proyectoReceptorSugeridoId !== null
        ? [String(f.proyectoReceptorSugeridoId)]
        : [''];
  return {
    respuestasGuia: f.respuestasGuia ?? {},
    religion: f.religion ?? '',
    observacionesMotivacion: f.observacionesMotivacion ?? '',
    manejoTransporte: f.manejoTransporte ?? '',
    tiempoSemanal: f.tiempoSemanal ?? '',
    horariosDisponibles: f.horariosDisponibles,
    observacionesCompromiso: f.observacionesCompromiso ?? '',
    observacionesTrabajoEquipo: f.observacionesTrabajoEquipo ?? '',
    aperturaReligiosaEscala: f.aperturaReligiosaEscala,
    observacionesRecomendaciones: f.observacionesRecomendaciones ?? '',
    proyectosSugeridosIds: ids,
    dictamen: f.dictamen ?? '',
  };
}

const textoOpcional = (valor?: string): string | undefined => {
  const t = (valor ?? '').trim();
  return t === '' ? undefined : t;
};

function limpiarRespuestasGuia(raw: Record<string, string>): Record<string, string> {
  const res: Record<string, string> = {};
  for (const [k, v] of Object.entries(raw ?? {})) {
    const limpio = (v ?? '').trim();
    if (limpio) res[k] = limpio;
  }
  return res;
}

function idsLimpias(lista: string[]): number[] {
  return [...new Set(lista.map((s) => Number(s)).filter((n) => Number.isInteger(n) && n > 0))];
}

/** Borrador: se envía lo diligenciado + resúmenes de compatibilidad. */
function aBorrador(v: FichaFormValues): RegistrarFichaPayload {
  const respuestasGuia = limpiarRespuestasGuia(v.respuestasGuia);
  const proyectosIds = idsLimpias(v.proyectosSugeridosIds);
  const motivacion =
    textoOpcional(v.observacionesMotivacion) ??
    textoOpcional([respuestasGuia.clave1_1, respuestasGuia.clave1_3].filter(Boolean).join(' · '));
  const equipo =
    textoOpcional(v.observacionesTrabajoEquipo) ??
    textoOpcional([respuestasGuia.clave2_2a, respuestasGuia.clave2_2b].filter(Boolean).join(' · '));
  const transporte =
    textoOpcional(v.manejoTransporte) ?? textoOpcional(respuestasGuia.clave3_2);
  const tiempo =
    textoOpcional(v.tiempoSemanal) ?? textoOpcional(respuestasGuia.clave5_1);
  const compromiso =
    textoOpcional(v.observacionesCompromiso) ??
    textoOpcional([respuestasGuia.clave4_1, respuestasGuia.clave4_2].filter(Boolean).join(' · '));

  return {
    respuestasGuia,
    religion: textoOpcional(v.religion),
    observacionesMotivacion: motivacion,
    manejoTransporte: transporte,
    tiempoSemanal: tiempo,
    horariosDisponibles: v.horariosDisponibles,
    observacionesCompromiso: compromiso,
    observacionesTrabajoEquipo: equipo,
    aperturaReligiosaEscala: v.aperturaReligiosaEscala ?? undefined,
    observacionesRecomendaciones: textoOpcional(v.observacionesRecomendaciones),
    proyectosSugeridosIds: proyectosIds,
    proyectoReceptorSugeridoId: proyectosIds[0],
    dictamen: v.dictamen || undefined,
  };
}

/** P-08: Ficha digital de entrevista (Administración Pastoral y Catolíderes). */
export const P08FichaEntrevista: FC = () => {
  const entrevistaId = Number(useParams().entrevistaId);
  const detalle = useFichaEntrevista(entrevistaId);
  const proyectos = useProyectosReceptores();
  const [aviso, setAviso] = useState<Aviso>(null);
  const [tomando, setTomando] = useState(false);
  const [verExpediente, setVerExpediente] = useState(false);

  if (!Number.isInteger(entrevistaId)) {
    return <AlertBanner type="danger">Entrevista no válida.</AlertBanner>;
  }

  const listoParaEditar = Boolean(detalle.datos) && !proyectos.cargando;

  const entrevistar = async () => {
    setTomando(true);
    setAviso(null);
    try {
      await entrevistasApi.entrevistar(entrevistaId);
      await detalle.recargar();
    } catch (e) {
      setAviso({ tipo: 'danger', texto: e instanceof Error ? e.message : 'No se pudo iniciar la entrevista' });
    } finally {
      setTomando(false);
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="page-title">Guía de entrevista semiestructurada Catovoluntarios</h1>
          <p className="text-sm text-cato-muted mt-1">
            Las preguntas resaltadas en amarillo son obligatorias; las demás son de apoyo opcional.
          </p>
        </div>
        <Link to="/ficha-entrevista" className="btn-outline text-sm">
          <ArrowLeft className="w-4 h-4" /> Volver al listado
        </Link>
      </header>

      {detalle.datos && <Button variant="outline" onClick={() => setVerExpediente(true)}>Ver datos de postulación</Button>}
      {verExpediente && detalle.datos && (
        <ExpedienteConsulta
          postulacionId={detalle.datos.cita.postulante.postulacionId}
          entrevistaId={entrevistaId}
          onCerrar={() => setVerExpediente(false)}
        />
      )}
      {aviso && (
        <AlertBanner type={aviso.tipo} onClose={() => setAviso(null)}>
          {aviso.texto}
        </AlertBanner>
      )}

      <EstadoCarga cargando={detalle.cargando && !detalle.datos} error={detalle.error} onReintentar={detalle.recargar} />

      {detalle.datos && listoParaEditar && (
        <FormularioFicha
          key={`${entrevistaId}-${detalle.datos.cita.catoliderId ?? 0}-${detalle.datos.ficha.finalizadaEn ?? ''}`}
          entrevistaId={entrevistaId}
          detalle={detalle.datos}
          proyectos={proyectos.datos ?? []}
          errorProyectos={proyectos.error}
          tomando={tomando}
          onEntrevistar={entrevistar}
          onAviso={setAviso}
          onGuardado={detalle.recargar}
        />
      )}
    </div>
  );
};

interface FormularioFichaProps {
  entrevistaId: number;
  detalle: DetalleEntrevista;
  proyectos: ProyectoReceptorOpcion[];
  errorProyectos: string | null;
  tomando: boolean;
  onEntrevistar: () => void;
  onAviso: (aviso: Aviso) => void;
  onGuardado: () => Promise<void>;
}

const FormularioFicha: FC<FormularioFichaProps> = ({
  entrevistaId,
  detalle,
  proyectos,
  errorProyectos,
  tomando,
  onEntrevistar,
  onAviso,
  onGuardado,
}) => {
  const { register, control, handleSubmit, reset, setError, clearErrors, getValues, formState } =
    useForm<FichaFormValues>({ defaultValues: valoresIniciales(detalle) });
  const [aFinalizar, setAFinalizar] = useState<FinalizarFichaPayload | null>(null);
  const [finalizando, setFinalizando] = useState(false);

  const cita = detalle.cita;
  const habilitada = cita.puedeEditarFicha;
  const { errors, isSubmitting } = formState;

  const avisarYSubir = (nuevo: Aviso) => {
    onAviso(nuevo);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const guardarBorrador = async (v: FichaFormValues) => {
    onAviso(null);
    try {
      const actualizado = await entrevistasApi.registrarFicha(entrevistaId, aBorrador(v));
      reset(valoresIniciales(actualizado));
      avisarYSubir({ tipo: 'success', texto: 'Borrador guardado. Puedes seguir editando la ficha.' });
    } catch (e) {
      avisarYSubir({ tipo: 'danger', texto: e instanceof Error ? e.message : 'No se pudo guardar el borrador' });
    }
  };

  /** Valida las preguntas amarillas obligatorias, religión, apertura, proyectos y dictamen. */
  const pedirFinalizar = () => {
    clearErrors();
    const v = getValues();
    let valido = true;

    for (const q of TODAS_PREGUNTAS_GUIA) {
      if (q.obligatoria && !(v.respuestasGuia?.[q.id] ?? '').trim()) {
        setError(`respuestasGuia.${q.id}` as const, {
          message: 'Esta pregunta obligatoria debe tener respuesta antes de finalizar',
        });
        valido = false;
      }
    }

    if (!v.religion.trim()) {
      setError('religion', { message: 'Indica la respuesta del postulante sobre su religión' });
      valido = false;
    }

    if (v.aperturaReligiosaEscala === null) {
      setError('aperturaReligiosaEscala', { message: 'Selecciona un valor del 1 al 10' });
      valido = false;
    }

    const proyectosIds = idsLimpias(v.proyectosSugeridosIds);
    if (proyectosIds.length === 0) {
      setError('proyectosSugeridosIds', { message: 'Selecciona al menos un Proyecto Receptor sugerido' });
      valido = false;
    }

    if (!v.dictamen) {
      setError('dictamen', { message: 'Selecciona el veredicto de la entrevista' });
      valido = false;
    }

    if (!valido || v.aperturaReligiosaEscala === null || !v.dictamen || proyectosIds.length === 0) {
      avisarYSubir({
        tipo: 'danger',
        texto: 'Completa todas las preguntas obligatorias (resaltadas en amarillo), proyectos sugeridos y el veredicto.',
      });
      return;
    }

    const payloadBorrador = aBorrador(v);
    setAFinalizar({
      ...payloadBorrador,
      aperturaReligiosaEscala: v.aperturaReligiosaEscala,
      proyectosSugeridosIds: proyectosIds,
      proyectoReceptorSugeridoId: proyectosIds[0],
      dictamen: v.dictamen,
    });
  };

  const confirmarFinalizar = async () => {
    if (!aFinalizar) return;
    setFinalizando(true);
    try {
      await entrevistasApi.finalizarFicha(entrevistaId, aFinalizar);
      setAFinalizar(null);
      onAviso({ tipo: 'success', texto: 'Entrevista finalizada. La ficha quedó en modo de solo lectura.' });
      window.scrollTo({ top: 0, behavior: 'smooth' });
      await onGuardado();
    } catch (e) {
      setAFinalizar(null);
      avisarYSubir({ tipo: 'danger', texto: e instanceof Error ? e.message : 'No se pudo finalizar la entrevista' });
    } finally {
      setFinalizando(false);
    }
  };

  const nombresFinalizar = aFinalizar
    ? aFinalizar.proyectosSugeridosIds
        .map((id) => proyectos.find((p) => p.id === id)?.nombreProyecto ?? `#${id}`)
        .join(', ')
    : '';

  return (
    <>
      <EncabezadoFicha cita={cita} />

      <section className="rounded-2xl border border-blue-200 bg-blue-50/70 p-4 flex items-start gap-3">
        <Info className="w-5 h-5 text-cato-navy shrink-0 mt-0.5" />
        <div className="space-y-1 text-sm">
          <p className="font-bold text-cato-navy">Presentación de inicio</p>
          <p className="text-cato-slate leading-relaxed">{PRESENTACION_GUIA_ENTREVISTA}</p>
        </div>
      </section>

      {cita.fichaFinalizada && (
        <AlertBanner type="success" title="Entrevista finalizada">
          {detalle.ficha.finalizadaEn ? `Finalizada el ${formatearFechaHora(detalle.ficha.finalizadaEn)}. ` : ''}
          La ficha es de solo lectura.
        </AlertBanner>
      )}
      {!cita.fichaFinalizada && cita.estado !== 'ASISTIO' && cita.puedeEntrevistar && (
        <AlertBanner
          type="warning"
          action={
            <Button size="sm" variant="primary" isLoading={tomando} leftIcon={<Mic className="w-4 h-4" />} onClick={onEntrevistar}>
              Entrevistar
            </Button>
          }
        >
          Esta cita todavía no tiene entrevistador. Pulsa «Entrevistar» para tomarla y llenar la ficha.
        </AlertBanner>
      )}
      {!cita.fichaFinalizada && cita.estado === 'ASISTIO' && !habilitada && (
        <AlertBanner type="info">
          {cita.catoliderNombre
            ? `Esta entrevista la está realizando ${cita.catoliderNombre}. Puedes ver la ficha, pero no editarla.`
            : 'Puedes ver la ficha, pero no editarla.'}
        </AlertBanner>
      )}
      {!cita.fichaFinalizada && !['PROGRAMADA', 'ASISTIO'].includes(cita.estado) && (
        <AlertBanner type="warning">Esta cita no está vigente; reprográmala en la agenda (P-07).</AlertBanner>
      )}

      <form noValidate onSubmit={handleSubmit(guardarBorrador)} className="space-y-6">
        <fieldset disabled={!habilitada || isSubmitting || finalizando} className="space-y-6">
          {BLOQUES_GUIA_ENTREVISTA.map((bloque) => (
            <BloqueFicha
              key={bloque.numero}
              numero={bloque.numero}
              titulo={bloque.titulo}
              acentoClase={bloque.acentoClase}
            >
              <div className="space-y-4">
                {bloque.preguntas.map((q) => (
                  <TarjetaPreguntaGuia
                    key={q.id}
                    pregunta={q}
                    register={register}
                    error={errors.respuestasGuia?.[q.id]?.message}
                  />
                ))}
              </div>
              {bloque.numero === 6 && (
                <div className="space-y-4 pt-2">
                  <Input
                    label="Resumen horario semanal comprometido (opcional)"
                    placeholder="Ej. 4 a 6 horas semanales"
                    {...register('tiempoSemanal')}
                  />
                  <HorariosPostulante control={control} register={register} />
                </div>
              )}
            </BloqueFicha>
          ))}

          <BloqueFicha numero={8} titulo="Pregunta adicional: Apertura y afinidad religiosa" acentoClase="bg-amber-600" destacado>
            <div className="rounded-xl border border-amber-300 bg-amber-50/75 p-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-950">
                  Preguntas obligatorias de cierre espiritual
                </span>
                <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-amber-200/80 text-amber-950 border border-amber-400">
                  Obligatoria
                </span>
              </div>
              <Input
                label="¿Qué religión tienes?"
                required
                placeholder="Respuesta del postulante..."
                error={errors.religion?.message}
                {...register('religion')}
              />
              <Controller
                control={control}
                name="aperturaReligiosaEscala"
                render={({ field }) => (
                  <EscalaApertura valor={field.value} onCambiar={field.onChange} error={errors.aperturaReligiosaEscala?.message} />
                )}
              />
            </div>
            <AreaTexto
              rows={4}
              etiqueta="Notas adicionales y recomendaciones del entrevistador (opcional)"
              ayuda="Madurez, vulnerabilidades u otros aspectos que Pastoral deba conocer."
              {...register('observacionesRecomendaciones')}
            />
          </BloqueFicha>

          <section className="cato-card space-y-6 border-t-4 border-t-cato-gold">
            <Controller
              control={control}
              name="proyectosSugeridosIds"
              render={({ field }) => (
                <ProyectosSugeridosField
                  valores={field.value}
                  proyectos={proyectos}
                  onCambiar={field.onChange}
                  error={errors.proyectosSugeridosIds?.message}
                />
              )}
            />
            {errorProyectos && <p className="text-xs text-semaforo-red-text">{errorProyectos}</p>}
            {!errorProyectos && proyectos.length === 0 && (
              <p className="text-xs text-cato-muted">No hay Proyectos Receptores activos en esta gestión.</p>
            )}
            <Controller
              control={control}
              name="dictamen"
              render={({ field }) => (
                <VeredictoEntrevista valor={field.value} onCambiar={field.onChange} error={errors.dictamen?.message} />
              )}
            />
          </section>
        </fieldset>

        {habilitada && (
          <div className="flex flex-wrap justify-end gap-3">
            <Button
              type="submit"
              variant="outline"
              size="lg"
              isLoading={isSubmitting}
              disabled={finalizando}
              leftIcon={<Save className="w-4 h-4" />}
            >
              Guardar borrador
            </Button>
            <Button
              type="button"
              variant="primary"
              size="lg"
              disabled={isSubmitting || finalizando}
              onClick={pedirFinalizar}
              leftIcon={<CheckCircle2 className="w-4 h-4" />}
            >
              Finalizar Entrevista
            </Button>
          </div>
        )}
      </form>

      {aFinalizar && (
        <Modal
          isOpen
          onClose={() => setAFinalizar(null)}
          title="¿Finalizar la entrevista?"
          subtitle="Después de finalizar, la ficha ya no podrá editarse."
          footer={
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setAFinalizar(null)} disabled={finalizando}>
                Volver
              </Button>
              <Button variant="primary" isLoading={finalizando} onClick={confirmarFinalizar}>
                Sí, finalizar
              </Button>
            </div>
          }
        >
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-cato-muted">Postulante</dt>
              <dd className="font-medium text-cato-text">{cita.postulante.nombreCompleto}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-cato-muted">Proyectos Sugeridos</dt>
              <dd className="font-medium text-cato-text text-right">{nombresFinalizar || '—'}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-cato-muted">Veredicto</dt>
              <dd>
                <span className={DICTAMEN_ENTREVISTA[aFinalizar.dictamen].clase}>
                  {DICTAMEN_ENTREVISTA[aFinalizar.dictamen].etiqueta}
                </span>
              </dd>
            </div>
          </dl>
        </Modal>
      )}
    </>
  );
};

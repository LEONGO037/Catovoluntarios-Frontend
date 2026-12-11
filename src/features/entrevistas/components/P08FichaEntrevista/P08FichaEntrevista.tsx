import { useState, type FC } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Mic, Save } from 'lucide-react';
import { ExpedienteConsulta } from '../../../../components/ExpedienteConsulta';
import { AlertBanner } from '../../../../components/feedback/AlertBanner';
import { Button } from '../../../../components/ui/Button';
import { Input } from '../../../../components/ui/Input';
import { Modal } from '../../../../components/ui/Modal';
import { Select } from '../../../../components/ui/Select';
import { entrevistasApi } from '../../../../services/entrevistas.service';
import { DICTAMEN_ENTREVISTA } from '../../constants/entrevistas.constants';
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
  VeredictoEntrevista,
  type FichaFormValues,
} from './BloquesFicha';

type Aviso = { tipo: 'success' | 'danger'; texto: string } | null;

function valoresIniciales(detalle: DetalleEntrevista): FichaFormValues {
  const f = detalle.ficha;
  return {
    observacionesMotivacion: f.observacionesMotivacion ?? '',
    manejoTransporte: f.manejoTransporte ?? '',
    tiempoSemanal: f.tiempoSemanal ?? '',
    horariosDisponibles: f.horariosDisponibles,
    observacionesCompromiso: f.observacionesCompromiso ?? '',
    observacionesTrabajoEquipo: f.observacionesTrabajoEquipo ?? '',
    aperturaReligiosaEscala: f.aperturaReligiosaEscala,
    observacionesRecomendaciones: f.observacionesRecomendaciones ?? '',
    proyectoReceptorSugeridoId: f.proyectoReceptorSugeridoId !== null ? String(f.proyectoReceptorSugeridoId) : '',
    dictamen: f.dictamen ?? '',
  };
}

const textoOpcional = (valor: string): string | undefined => (valor.trim() === '' ? undefined : valor.trim());

/** Borrador: se envía solo lo que tenga valor. */
function aBorrador(v: FichaFormValues): RegistrarFichaPayload {
  return {
    observacionesMotivacion: textoOpcional(v.observacionesMotivacion),
    manejoTransporte: textoOpcional(v.manejoTransporte),
    tiempoSemanal: textoOpcional(v.tiempoSemanal),
    horariosDisponibles: v.horariosDisponibles,
    observacionesCompromiso: textoOpcional(v.observacionesCompromiso),
    observacionesTrabajoEquipo: textoOpcional(v.observacionesTrabajoEquipo),
    aperturaReligiosaEscala: v.aperturaReligiosaEscala ?? undefined,
    observacionesRecomendaciones: textoOpcional(v.observacionesRecomendaciones),
    proyectoReceptorSugeridoId: v.proyectoReceptorSugeridoId ? Number(v.proyectoReceptorSugeridoId) : undefined,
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

  // El formulario se monta recién con la ficha y los proyectos cargados, para que sus valores
  // iniciales estén desde el primer render (un reset() posterior podía borrar lo ya escrito).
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
          <h1 className="page-title">Ficha digital de entrevista</h1>
          <p className="text-sm text-cato-muted mt-1">Guía de entrevista pastoral digitalizada.</p>
        </div>
        <Link to="/ficha-entrevista" className="btn-outline text-sm">
          <ArrowLeft className="w-4 h-4" /> Volver al listado
        </Link>
      </header>

      {detalle.datos && <Button variant="outline" onClick={() => setVerExpediente(true)}>Ver datos de postulación</Button>}
      {verExpediente && detalle.datos && <ExpedienteConsulta
        postulacionId={detalle.datos.cita.postulante.postulacionId}
        entrevistaId={entrevistaId}
        onCerrar={() => setVerExpediente(false)}
      />}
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

  /** Valida los campos obligatorios y pide confirmación antes de bloquear la ficha. */
  const pedirFinalizar = () => {
    clearErrors();
    const v = getValues();
    let valido = true;
    if (v.aperturaReligiosaEscala === null) {
      setError('aperturaReligiosaEscala', { message: 'Selecciona un valor del 1 al 10' });
      valido = false;
    }
    if (!v.proyectoReceptorSugeridoId) {
      setError('proyectoReceptorSugeridoId', { message: 'Selecciona el Proyecto Receptor sugerido' });
      valido = false;
    }
    if (!v.dictamen) {
      setError('dictamen', { message: 'Selecciona el veredicto de la entrevista' });
      valido = false;
    }
    if (!valido || v.aperturaReligiosaEscala === null || !v.dictamen) return;
    setAFinalizar({
      ...aBorrador(v),
      aperturaReligiosaEscala: v.aperturaReligiosaEscala,
      proyectoReceptorSugeridoId: Number(v.proyectoReceptorSugeridoId),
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

  return (
    <>
      <EncabezadoFicha cita={cita} />

      {cita.fichaFinalizada && (
        <AlertBanner type="success" title="Entrevista finalizada">
          {detalle.ficha.finalizadaEn
            ? `Finalizada el ${formatearFechaHora(detalle.ficha.finalizadaEn)}. `
            : ''}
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
          <BloqueFicha numero={1} titulo="Motivación y expectativas">
            <AreaTexto etiqueta="Resumen cualitativo" {...register('observacionesMotivacion')} />
          </BloqueFicha>

          <BloqueFicha numero={2} titulo="Compromiso y autonomía">
            <div className="grid md:grid-cols-2 gap-4">
              <Input label="Manejo de transporte" placeholder="¿Cómo llegaría al Proyecto Receptor?" {...register('manejoTransporte')} />
              <Input label="Tiempo semanal" placeholder="Horas por semana que puede dedicar" {...register('tiempoSemanal')} />
            </div>
            <HorariosPostulante control={control} register={register} />
            <AreaTexto etiqueta="Resumen cualitativo" {...register('observacionesCompromiso')} />
          </BloqueFicha>

          <BloqueFicha numero={3} titulo="Trabajo en equipo y resolución de conflictos">
            <AreaTexto etiqueta="Resumen cualitativo" {...register('observacionesTrabajoEquipo')} />
          </BloqueFicha>

          <BloqueFicha numero={4} titulo="Apertura y afinidad con el carisma católico institucional">
            <Controller
              control={control}
              name="aperturaReligiosaEscala"
              render={({ field }) => (
                <EscalaApertura valor={field.value} onCambiar={field.onChange} error={errors.aperturaReligiosaEscala?.message} />
              )}
            />
          </BloqueFicha>

          <BloqueFicha numero={5} titulo="Observaciones y recomendaciones" conPreguntaGuia={false} destacado>
            <AreaTexto
              rows={6}
              etiqueta="Notas del entrevistador"
              ayuda="Madurez, vulnerabilidades u otros aspectos que Pastoral deba conocer."
              {...register('observacionesRecomendaciones')}
            />
          </BloqueFicha>

          <section className="cato-card space-y-5">
            <Select
              label="Proyecto Sugerido"
              required
              error={errors.proyectoReceptorSugeridoId?.message}
              options={[
                { value: '', label: 'Selecciona un Proyecto Receptor' },
                ...proyectos.map((p) => ({ value: p.id, label: p.nombreProyecto })),
              ]}
              {...register('proyectoReceptorSugeridoId')}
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
              <dt className="text-cato-muted">Proyecto Sugerido</dt>
              <dd className="font-medium text-cato-text">
                {proyectos.find((p) => p.id === aFinalizar.proyectoReceptorSugeridoId)?.nombreProyecto ?? '—'}
              </dd>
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

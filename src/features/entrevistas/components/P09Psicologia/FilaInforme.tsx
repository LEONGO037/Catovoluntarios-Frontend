import { useRef, useState, type FC } from 'react';
import { Download, FileUp, Save } from 'lucide-react';
import { AlertBanner } from '../../../../components/feedback/AlertBanner';
import { Button } from '../../../../components/ui/Button';
import { Modal } from '../../../../components/ui/Modal';
import { psicologiaApi } from '../../../../services/psicologia.service';
import { cn } from '../../../../utils/cn';
import {
  ACCEPT_INFORME,
  DICTAMEN_ENTREVISTA,
  DICTAMEN_PSICOLOGICO,
  OPCIONES_DICTAMEN_PSICOLOGICO,
} from '../../constants/entrevistas.constants';
import { MENSAJE_ALTA } from '../../hooks/useInformesPsicologicos';
import type { DictamenPsicologico, PostulantePsicologia } from '../../types/entrevistas.types';
import { validarInforme } from '../../utils/informe';

interface FilaInformeProps {
  postulante: PostulantePsicologia;
  onGuardado: () => Promise<void>;
}

type Aviso = { tipo: 'success' | 'warning' | 'danger'; texto: string } | null;

const RESULTADOS = {
  APROBADO: { titulo: 'Apto', color: 'border-green-600 bg-green-50 text-green-800', mensaje: 'Apto: el postulante se acepta como Catovoluntario. Al guardar se activará su cuenta y se enviarán sus datos de acceso.' },
  OBSERVADO: { titulo: 'Observado', color: 'border-amber-500 bg-amber-50 text-amber-800', mensaje: 'Observado: el postulante sí se acepta como Catovoluntario, con una alerta visible para su ubicación.' },
  NO_HABILITADO: { titulo: 'No apto', color: 'border-red-600 bg-red-50 text-red-800', mensaje: 'Rechazado: el postulante no recibirá acceso de Catovoluntario.' },
} as const;

/** Un postulante Apto: subir informe (Word o PDF), verlo/descargarlo y registrar el dictamen. */
export const FilaInforme: FC<FilaInformeProps> = ({ postulante, onGuardado }) => {
  const evaluacion = postulante.evaluacion;
  const [dictamen, setDictamen] = useState<DictamenPsicologico | ''>(evaluacion?.dictamen ?? '');
  const [archivo, setArchivo] = useState<File | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [descargando, setDescargando] = useState(false);
  const [aviso, setAviso] = useState<Aviso>(null);
  const [abierto, setAbierto] = useState(false);
  const entrada = useRef<HTMLInputElement>(null);

  // Tras el alta no se permite pasar a Rechazado (el backend también lo bloquea).
  const hayCambios = archivo !== null || (dictamen !== '' && dictamen !== evaluacion?.dictamen);
  const puedeGuardar = dictamen !== '' && (evaluacion !== null || archivo !== null) && hayCambios;

  const elegirArchivo = (nuevo: File | null) => {
    setAviso(null);
    if (!nuevo) return;
    const error = validarInforme(nuevo);
    if (error) {
      setArchivo(null);
      setAviso({ tipo: 'danger', texto: error });
      if (entrada.current) entrada.current.value = '';
      return;
    }
    setArchivo(nuevo);
  };

  const guardar = async () => {
    if (dictamen === '' || !puedeGuardar || guardando) return;
    setGuardando(true);
    setAviso(null);
    try {
      const { alta } = await psicologiaApi.guardarInforme(postulante.postulacionId, dictamen, archivo);
      setArchivo(null);
      if (entrada.current) entrada.current.value = '';
      setAviso({ tipo: alta === 'PENDIENTE_NOTIFICACION' ? 'warning' : 'success', texto: MENSAJE_ALTA[alta] });
      setAbierto(false);
      await onGuardado();
    } catch (e) {
      setAviso({ tipo: 'danger', texto: e instanceof Error ? e.message : 'No se pudo guardar el dictamen' });
    } finally {
      setGuardando(false);
    }
  };

  const descargar = async () => {
    if (!evaluacion) return;
    setDescargando(true);
    try {
      await psicologiaApi.descargarInforme(evaluacion.id, evaluacion.informeNombre);
    } catch (e) {
      setAviso({ tipo: 'danger', texto: e instanceof Error ? e.message : 'No se pudo descargar el informe' });
    } finally {
      setDescargando(false);
    }
  };

  return (
    <li className="py-4 space-y-3" data-testid={`informe-${postulante.postulacionId}`}>
      <div className="flex flex-col lg:flex-row lg:items-center gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-medium text-cato-text">{postulante.nombreCompleto}</p>
            {postulante.dictamenEntrevista === 'RECOMENDADO_CON_OBSERVACION' && (
              <span className={DICTAMEN_ENTREVISTA.RECOMENDADO_CON_OBSERVACION.clase}>
                Entrevista: {DICTAMEN_ENTREVISTA.RECOMENDADO_CON_OBSERVACION.etiqueta}
              </span>
            )}
          </div>
          <p className="text-xs text-cato-muted">
            CI {postulante.ci} · {postulante.carrera}
            {postulante.diaPsicologia ? ` · Día psicológico ${postulante.diaPsicologia.numero}` : ' · Sin día asignado'}
          </p>
          {evaluacion && (
            <p className="text-xs text-cato-slate mt-1">
              <span className={DICTAMEN_PSICOLOGICO[evaluacion.dictamen].clase}>
                {DICTAMEN_PSICOLOGICO[evaluacion.dictamen].etiqueta}
              </span>
              {evaluacion.registradoPorNombre && ` · Registrado por ${evaluacion.registradoPorNombre}`}
              {evaluacion.altaNotificada && ' · Alta enviada'}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" variant="primary" leftIcon={<FileUp className="w-4 h-4" />} onClick={() => {
            setDictamen(evaluacion?.dictamen ?? '');
            setArchivo(null);
            setAviso(null);
            setAbierto(true);
          }}>
            {evaluacion ? 'Editar informe y dictamen' : 'Registrar informe y dictamen'}
          </Button>
          {evaluacion && (
            <Button
              size="sm"
              variant="ghost"
              leftIcon={<Download className="w-3.5 h-3.5" />}
              isLoading={descargando}
              onClick={() => void descargar()}
              title={evaluacion.informeNombre}
            >
              Ver informe
            </Button>
          )}
        </div>
      </div>

      <Modal isOpen={abierto} onClose={() => { if (!guardando) setAbierto(false); }}
        title="Informe y dictamen psicológico" subtitle={postulante.nombreCompleto} maxWidth="xl"
        footer={<>
          <Button variant="outline" disabled={guardando} onClick={() => setAbierto(false)}>Cancelar</Button>
          <Button variant="primary" leftIcon={<Save className="w-4 h-4" />} disabled={!puedeGuardar || guardando}
            isLoading={guardando} onClick={() => void guardar()}>Guardar</Button>
        </>}>
        <div className="space-y-6">
          <div className="rounded-xl border-2 border-dashed border-cato-navy/20 bg-cato-navy/5 p-5 text-center space-y-3">
            <FileUp className="w-8 h-8 mx-auto text-cato-navy" aria-hidden="true" />
            <div>
              <p className="font-semibold text-cato-navy">Informe psicológico</p>
              <p className="text-xs text-cato-muted mt-1">PDF o Word · Máximo 10 MB</p>
            </div>
            <input ref={entrada} type="file" accept={ACCEPT_INFORME} className="sr-only" aria-label="Subir informe"
              disabled={guardando} onChange={(e) => elegirArchivo(e.target.files?.[0] ?? null)} />
            <Button variant="cta" disabled={guardando} onClick={() => entrada.current?.click()}>
              {archivo ? 'Cambiar archivo' : evaluacion ? 'Reemplazar informe' : 'Seleccionar archivo'}
            </Button>
            <p className="text-sm text-cato-slate break-all">
              {archivo ? `Archivo seleccionado: ${archivo.name}` : evaluacion ? `Informe actual: ${evaluacion.informeNombre}` : 'Adjunta el informe para registrar el dictamen.'}
            </p>
          </div>
          <fieldset disabled={guardando} className="space-y-3">
            <legend className="text-sm font-semibold text-cato-navy mb-3">Selecciona el dictamen</legend>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {OPCIONES_DICTAMEN_PSICOLOGICO.map((d) => (
                <button key={d} type="button" aria-pressed={dictamen === d}
                  disabled={guardando || (d === 'NO_HABILITADO' && evaluacion?.altaNotificada)}
                  onClick={() => setDictamen(d)}
                  className={cn('rounded-xl border-2 px-3 py-4 font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cato-navy focus-visible:ring-offset-2 disabled:opacity-40 disabled:cursor-not-allowed',
                    RESULTADOS[d].color, dictamen === d ? 'ring-2 ring-cato-navy ring-offset-2 shadow-sm' : 'opacity-75 hover:opacity-100')}>
                  {RESULTADOS[d].titulo}
                  {dictamen === d && <span className="block text-xs mt-1">Seleccionado</span>}
                </button>
              ))}
            </div>
          </fieldset>
          {evaluacion?.altaNotificada && <p className="text-xs text-cato-muted">No se puede seleccionar No apto porque el alta ya fue enviada.</p>}
          {dictamen && <div aria-live="polite"><AlertBanner type={dictamen === 'APROBADO' ? 'success' : dictamen === 'OBSERVADO' ? 'warning' : 'danger'}>
            {RESULTADOS[dictamen].mensaje}
          </AlertBanner></div>}
          {aviso && <AlertBanner type={aviso.tipo} onClose={() => setAviso(null)}>{aviso.texto}</AlertBanner>}
        </div>
      </Modal>
      {!abierto && aviso && (
        <AlertBanner type={aviso.tipo} onClose={() => setAviso(null)}>
          {aviso.texto}
        </AlertBanner>
      )}
    </li>
  );
};

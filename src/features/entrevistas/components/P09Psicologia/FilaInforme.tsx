import { useRef, useState, type FC } from 'react';
import { Download, FileUp, Save } from 'lucide-react';
import { AlertBanner } from '../../../../components/feedback/AlertBanner';
import { Button } from '../../../../components/ui/Button';
import { psicologiaApi } from '../../../../services/psicologia.service';
import { cn } from '../../../../utils/cn';
import {
  ACCEPT_INFORME,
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

/** Un postulante Apto: subir informe (Word o PDF), verlo/descargarlo y registrar el dictamen. */
export const FilaInforme: FC<FilaInformeProps> = ({ postulante, onGuardado }) => {
  const evaluacion = postulante.evaluacion;
  const [dictamen, setDictamen] = useState<DictamenPsicologico | ''>(evaluacion?.dictamen ?? '');
  const [archivo, setArchivo] = useState<File | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [descargando, setDescargando] = useState(false);
  const [aviso, setAviso] = useState<Aviso>(null);
  const entrada = useRef<HTMLInputElement>(null);

  // Tras el alta no se permite pasar a Rechazado (el backend también lo bloquea).
  const opciones = evaluacion?.altaNotificada
    ? OPCIONES_DICTAMEN_PSICOLOGICO.filter((d) => d !== 'NO_HABILITADO')
    : OPCIONES_DICTAMEN_PSICOLOGICO;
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
    if (dictamen === '') return;
    setGuardando(true);
    setAviso(null);
    try {
      const { alta } = await psicologiaApi.guardarInforme(postulante.postulacionId, dictamen, archivo);
      setArchivo(null);
      if (entrada.current) entrada.current.value = '';
      setAviso({ tipo: alta === 'PENDIENTE_NOTIFICACION' ? 'warning' : 'success', texto: MENSAJE_ALTA[alta] });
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
          <p className="font-medium text-cato-text">{postulante.nombreCompleto}</p>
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
          <input
            ref={entrada}
            id={`informe-archivo-${postulante.postulacionId}`}
            type="file"
            accept={ACCEPT_INFORME}
            className="sr-only"
            onChange={(e) => elegirArchivo(e.target.files?.[0] ?? null)}
          />
          <label
            htmlFor={`informe-archivo-${postulante.postulacionId}`}
            className="btn-outline text-xs px-2.5 py-1.5 inline-flex items-center gap-1 cursor-pointer"
          >
            <FileUp className="w-3.5 h-3.5" />
            {archivo ? 'Cambiar archivo' : evaluacion ? 'Reemplazar informe' : 'Subir informe'}
          </label>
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
          <label className="sr-only" htmlFor={`dictamen-${postulante.postulacionId}`}>
            Dictamen de {postulante.nombreCompleto}
          </label>
          <select
            id={`dictamen-${postulante.postulacionId}`}
            value={dictamen}
            onChange={(e) => setDictamen(e.target.value as DictamenPsicologico | '')}
            className={cn(
              'text-xs font-semibold p-2 rounded-lg border border-cato-border bg-white text-cato-text',
              'focus:ring-2 focus:ring-cato-navy focus:outline-none',
            )}
          >
            <option value="">Dictamen…</option>
            {opciones.map((d) => (
              <option key={d} value={d}>
                {DICTAMEN_PSICOLOGICO[d].etiqueta}
              </option>
            ))}
          </select>
          <Button
            size="sm"
            variant="primary"
            leftIcon={<Save className="w-3.5 h-3.5" />}
            disabled={!puedeGuardar || guardando}
            isLoading={guardando}
            onClick={() => void guardar()}
          >
            Guardar
          </Button>
        </div>
      </div>

      {archivo && <p className="text-xs text-cato-slate">Archivo seleccionado: {archivo.name}</p>}
      {!evaluacion && dictamen !== '' && !archivo && (
        <p className="text-xs text-cato-muted">Adjunta el informe (Word o PDF) para registrar el dictamen.</p>
      )}
      {dictamen === 'OBSERVADO' && (
        <AlertBanner type="warning">
          Observado: el postulante sí se acepta como Catovoluntario, con una alerta visible para su ubicación.
        </AlertBanner>
      )}
      {dictamen === 'NO_HABILITADO' && (
        <AlertBanner type="info">Rechazado: el postulante no recibirá acceso de Catovoluntario.</AlertBanner>
      )}
      {aviso && (
        <AlertBanner type={aviso.tipo} onClose={() => setAviso(null)}>
          {aviso.texto}
        </AlertBanner>
      )}
    </li>
  );
};

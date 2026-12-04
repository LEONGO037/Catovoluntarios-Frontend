import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Clock,
  FileText,
  GraduationCap,
  HeartHandshake,
  Loader2,
  MapPin,
  Sparkles,
} from 'lucide-react';
import type { VoluntarioAdmitido } from '../../types/proyectos.types';
import type { DetalleEntrevista } from '../../../entrevistas/types/entrevistas.types';
import type { Postulacion } from '../../../admision/types/postulacion.types';
import type { UserRole } from '../../../../types/auth.types';
import { entrevistasApi } from '../../../../services/entrevistas.service';
import { postulacionesApi } from '../../../../services/postulaciones.service';
import { formatHorarioProyecto } from '../../utils/horarios';
import { Modal } from '../../../../components/ui/Modal';
import { Button } from '../../../../components/ui/Button';

interface EntrevistaModalProps {
  isOpen: boolean;
  onClose: () => void;
  volunteer: VoluntarioAdmitido | null;
  semestre: string;
}

const EntrevistaContent: React.FC<{
  volunteer: VoluntarioAdmitido;
  semestre: string;
  onClose: () => void;
}> = ({ volunteer, semestre, onClose }) => {
  const canFetch = Boolean(volunteer.entrevistaId || volunteer.ci || volunteer.nombre_completo);
  const [loading, setLoading] = useState(canFetch);
  const [detalle, setDetalle] = useState<DetalleEntrevista | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!canFetch) return;
    let active = true;

    const load = async () => {
      try {
        if (volunteer.entrevistaId) {
          const res = await entrevistasApi.detalle(volunteer.entrevistaId);
          if (active) setDetalle(res);
          return;
        }
        const citas = await entrevistasApi.listarFichas(semestre);
        const targetCi = volunteer.ci.trim().toLowerCase();
        const targetName = volunteer.nombre_completo.trim().toLowerCase();
        const match = citas.find((c) => {
          const citaCi = c.postulante.ci?.trim().toLowerCase();
          const citaName = c.postulante.nombreCompleto?.trim().toLowerCase();
          return (
            (targetCi && citaCi === targetCi) ||
            (targetName && citaName === targetName)
          );
        });
        if (match?.id) {
          const res = await entrevistasApi.detalle(match.id);
          if (active) setDetalle(res);
        }
      } catch (err: unknown) {
        if (!active) return;
        if (!volunteer.entrevistaResumen && !volunteer.proyectoSugerido) {
          setErrorMsg(
            err instanceof Error
              ? err.message
              : 'No se pudo obtener la ficha completa de entrevista.'
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void load();
    return () => {
      active = false;
    };
  }, [canFetch, semestre, volunteer.ci, volunteer.entrevistaId, volunteer.entrevistaResumen, volunteer.nombre_completo, volunteer.proyectoSugerido]);

  const ficha = detalle?.ficha;
  const resumen = volunteer.entrevistaResumen;
  const proyectoSugerido =
    ficha?.proyectoReceptorSugeridoNombre ||
    resumen?.proyectoSugerido ||
    volunteer.proyectoSugerido ||
    'No especificado';
  const dictamen = ficha?.dictamen || resumen?.dictamen || 'Registrado';
  const horarios =
    ficha?.horariosDisponibles?.length
      ? ficha.horariosDisponibles
      : resumen?.horariosDisponibles ?? [];

  return (
    <div className="space-y-4">
      {volunteer.observadoPsicologia && (
        <div className="p-3 rounded-lg bg-amber-50 border border-amber-300 flex items-start gap-2.5 text-xs text-amber-900">
          <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Observado en Psicología</p>
            <p className="text-[11px] text-amber-800 mt-0.5">
              {resumen?.observacionPsicologia ||
                'Este postulante cuenta con observación psicológica vigente. Revisar recomendaciones antes de asignar sede.'}
            </p>
          </div>
        </div>
      )}

      {loading ? (
        <div className="py-8 flex flex-col items-center justify-center gap-2 text-xs text-cato-muted">
          <Loader2 className="w-6 h-6 animate-spin text-cato-navy" />
          <span>Cargando ficha de entrevista...</span>
        </div>
      ) : errorMsg ? (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
          {errorMsg}
        </div>
      ) : (
        <div className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3 rounded-lg bg-cato-canvas border border-cato-border">
              <div className="text-[10px] font-bold uppercase text-cato-muted flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-cato-gold-dark" />
                Proyecto Receptor Sugerido
              </div>
              <p className="text-sm font-bold text-cato-navy mt-1">{proyectoSugerido}</p>
            </div>

            <div className="p-3 rounded-lg bg-cato-canvas border border-cato-border">
              <div className="text-[10px] font-bold uppercase text-cato-muted flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                Dictamen de Entrevista
              </div>
              <p className="text-sm font-bold text-cato-navy mt-1">
                {dictamen.replace(/_/g, ' ')}
              </p>
              {detalle?.cita?.catoliderNombre && (
                <p className="text-[11px] text-cato-muted mt-0.5">
                  Entrevistador: {detalle.cita.catoliderNombre}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-3 rounded-lg bg-white border border-cato-border">
              <span className="text-[10px] font-bold uppercase text-cato-muted">
                Población de interés
              </span>
              <p className="font-semibold text-cato-text mt-1">
                {Array.isArray(volunteer.poblacionInteres)
                  ? volunteer.poblacionInteres.join(', ')
                  : volunteer.poblacionInteres || volunteer.poblacion_sugerida}
              </p>
            </div>
            <div className="p-3 rounded-lg bg-white border border-cato-border">
              <span className="text-[10px] font-bold uppercase text-cato-muted">
                Tiempo semanal
              </span>
              <p className="font-semibold text-cato-text mt-1">
                {ficha?.tiempoSemanal || volunteer.horario_comprometido || 'Por coordinar'}
              </p>
            </div>
            <div className="p-3 rounded-lg bg-white border border-cato-border">
              <span className="text-[10px] font-bold uppercase text-cato-muted">
                Manejo de transporte
              </span>
              <p className="font-semibold text-cato-text mt-1">
                {ficha?.manejoTransporte || 'No registrado'}
              </p>
            </div>
          </div>

          {horarios.length > 0 && (
            <div className="p-3 rounded-lg bg-cato-canvas border border-cato-border">
              <div className="text-[11px] font-bold text-cato-slate flex items-center gap-1.5 mb-2">
                <Clock className="w-3.5 h-3.5 text-cato-steel" />
                Horarios Disponibles Registrados
              </div>
              <div className="flex flex-wrap gap-1.5">
                {horarios.map((h, idx) => (
                  <span
                    key={`${h.dia}-${idx}`}
                    className="px-2.5 py-1 rounded-md bg-white border border-cato-border font-semibold text-cato-navy text-[11px]"
                  >
                    {formatHorarioProyecto(h)}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-2.5">
            {(ficha?.observacionesMotivacion || resumen?.observacionesGenerales) && (
              <div className="p-3 rounded-lg bg-white border border-cato-border">
                <div className="text-[11px] font-bold text-cato-slate mb-1">
                  Motivación y Observaciones
                </div>
                <p className="text-cato-text leading-relaxed">
                  {ficha?.observacionesMotivacion || resumen?.observacionesGenerales}
                </p>
              </div>
            )}

            {ficha?.observacionesCompromiso && (
              <div className="p-3 rounded-lg bg-white border border-cato-border">
                <div className="text-[11px] font-bold text-cato-slate mb-1">
                  Compromiso
                </div>
                <p className="text-cato-text leading-relaxed">{ficha.observacionesCompromiso}</p>
              </div>
            )}

            {ficha?.observacionesTrabajoEquipo && (
              <div className="p-3 rounded-lg bg-white border border-cato-border">
                <div className="text-[11px] font-bold text-cato-slate mb-1">
                  Trabajo en Equipo
                </div>
                <p className="text-cato-text leading-relaxed">{ficha.observacionesTrabajoEquipo}</p>
              </div>
            )}

            {ficha?.observacionesRecomendaciones && (
              <div className="p-3 rounded-lg bg-blue-50/70 border border-blue-200">
                <div className="text-[11px] font-bold text-cato-navy mb-1">
                  Recomendaciones del Entrevistador
                </div>
                <p className="text-cato-text leading-relaxed">
                  {ficha.observacionesRecomendaciones}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="pt-3 border-t border-cato-border flex justify-end">
        <Button variant="outline" size="sm" onClick={onClose}>
          Cerrar
        </Button>
      </div>
    </div>
  );
};

export const VolunteerEntrevistaModal: React.FC<EntrevistaModalProps> = ({
  isOpen,
  onClose,
  volunteer,
  semestre,
}) => {
  if (!volunteer) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <span className="flex items-center gap-2">
          <ClipboardList className="w-5 h-5 text-cato-navy" />
          <span>Ficha de Entrevista</span>
        </span>
      }
      subtitle={`${volunteer.nombre_completo} — CI: ${volunteer.ci || 'N/D'} (${volunteer.carrera})`}
      size="lg"
    >
      <EntrevistaContent
        key={`ent-${volunteer.id}-${volunteer.entrevistaId ?? 'lookup'}-${isOpen ? 'open' : 'closed'}`}
        volunteer={volunteer}
        semestre={semestre}
        onClose={onClose}
      />
    </Modal>
  );
};

interface PostulacionModalProps {
  isOpen: boolean;
  onClose: () => void;
  volunteer: VoluntarioAdmitido | null;
  semestre: string;
  userRol: UserRole;
}

const PostulacionContent: React.FC<{
  volunteer: VoluntarioAdmitido;
  semestre: string;
  userRol: UserRole;
  onClose: () => void;
}> = ({ volunteer, semestre, userRol, onClose }) => {
  const canFetch = Boolean(volunteer.postulacionId || volunteer.ci || volunteer.nombre_completo);
  const [loading, setLoading] = useState(canFetch);
  const [postulacion, setPostulacion] = useState<Postulacion | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!canFetch) return;
    let active = true;

    const load = async () => {
      try {
        if (volunteer.postulacionId) {
          const res = await postulacionesApi.obtenerPorId(volunteer.postulacionId, userRol);
          if (active) setPostulacion(res);
          return;
        }
        const searchKey = volunteer.ci || volunteer.nombre_completo;
        const page = await postulacionesApi.obtenerPostulaciones(
          { search: searchKey, semestre, limit: 10 },
          userRol
        );
        const targetCi = volunteer.ci.trim().toLowerCase();
        const targetName = volunteer.nombre_completo.trim().toLowerCase();
        const match = page.items.find((item) => {
          const full = `${item.nombres} ${item.primerApellido}`.trim().toLowerCase();
          return (
            (targetCi && item.ci?.trim().toLowerCase() === targetCi) ||
            (targetName && full === targetName)
          );
        });
        if (match && active) {
          setPostulacion(match);
        }
      } catch (err: unknown) {
        if (!active) return;
        if (!volunteer.postulacionResumen) {
          setErrorMsg(
            err instanceof Error
              ? err.message
              : 'No se pudo cargar el expediente de postulación.'
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void load();
    return () => {
      active = false;
    };
  }, [canFetch, semestre, userRol, volunteer.ci, volunteer.nombre_completo, volunteer.postulacionId, volunteer.postulacionResumen]);

  const resumen = volunteer.postulacionResumen;
  const fallbackPob = volunteer.poblacionInteres ?? volunteer.poblacion_sugerida;
  const poblaciones = postulacion?.poblacionesInteres?.length
    ? postulacion.poblacionesInteres
    : Array.isArray(fallbackPob)
    ? fallbackPob.filter(Boolean)
    : [fallbackPob].filter(Boolean);

  return (
    <div className="space-y-4">
      {loading ? (
        <div className="py-8 flex flex-col items-center justify-center gap-2 text-xs text-cato-muted">
          <Loader2 className="w-6 h-6 animate-spin text-cato-navy" />
          <span>Cargando ficha de postulación...</span>
        </div>
      ) : errorMsg ? (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
          {errorMsg}
        </div>
      ) : (
        <div className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-3 rounded-lg bg-cato-canvas border border-cato-border">
              <div className="text-[10px] font-bold uppercase text-cato-muted flex items-center gap-1">
                <GraduationCap className="w-3.5 h-3.5 text-cato-steel" />
                Carrera / Relación UCB
              </div>
              <p className="font-bold text-cato-navy mt-1">
                {postulacion?.carrera || resumen?.carrera || volunteer.carrera}
              </p>
              <p className="text-[11px] text-cato-muted mt-0.5">
                {postulacion?.tipoRelacionUcb || 'Voluntario registrado'}
              </p>
            </div>

            <div className="p-3 rounded-lg bg-cato-canvas border border-cato-border">
              <div className="text-[10px] font-bold uppercase text-cato-muted flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-cato-steel" />
                Zona de Residencia
              </div>
              <p className="font-bold text-cato-navy mt-1">
                {postulacion?.zonaResidencia || resumen?.macrodistritoZona || 'No registrada'}
              </p>
              {postulacion?.codigoPostulacion && (
                <p className="text-[11px] text-cato-muted mt-0.5 font-mono">
                  Código: {postulacion.codigoPostulacion}
                </p>
              )}
            </div>

            <div className="p-3 rounded-lg bg-cato-canvas border border-cato-border">
              <div className="text-[10px] font-bold uppercase text-cato-muted flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-cato-steel" />
                Carga Académica
              </div>
              <p className="font-bold text-cato-navy mt-1">
                {postulacion?.numeroMaterias ?? resumen?.numeroMaterias ?? 'N/D'} materias
              </p>
              <p className="text-[11px] text-cato-muted mt-0.5">
                Edad: {volunteer.edad} años ({volunteer.condicion})
              </p>
            </div>
          </div>

          <div className="p-3 rounded-lg bg-white border border-cato-border">
            <div className="text-[11px] font-bold text-cato-slate flex items-center gap-1.5 mb-2">
              <HeartHandshake className="w-3.5 h-3.5 text-cato-navy" />
              Poblaciones de Interés
            </div>
            <div className="flex flex-wrap gap-1.5">
              {poblaciones.map((pob, idx) => (
                <span
                  key={`${pob}-${idx}`}
                  className="px-2.5 py-1 rounded-full bg-blue-50 text-cato-navy font-semibold border border-blue-200 text-[11px]"
                >
                  {pob}
                </span>
              ))}
            </div>
          </div>

          {(postulacion?.detalleExperiencia || resumen?.experienciaPrevia) && (
            <div className="p-3 rounded-lg bg-white border border-cato-border">
              <div className="text-[11px] font-bold text-cato-slate mb-1">
                Experiencia Previa en Voluntariado
              </div>
              <p className="text-cato-text leading-relaxed">
                {postulacion?.detalleExperiencia || resumen?.experienciaPrevia}
              </p>
            </div>
          )}

          {(postulacion?.habilidadesDestacadas?.length || resumen?.habilidades?.length) && (
            <div className="p-3 rounded-lg bg-white border border-cato-border">
              <div className="text-[11px] font-bold text-cato-slate mb-1.5">
                Habilidades Destacadas
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(postulacion?.habilidadesDestacadas || resumen?.habilidades || []).map((hab, idx) => (
                  <span
                    key={`${hab}-${idx}`}
                    className="px-2 py-0.5 rounded bg-cato-canvas border border-cato-border text-cato-slate font-medium"
                  >
                    {hab}
                  </span>
                ))}
              </div>
            </div>
          )}

          {postulacion?.tresPalabrasPersonalidad?.length ? (
            <div className="p-3 rounded-lg bg-white border border-cato-border">
              <div className="text-[11px] font-bold text-cato-slate mb-1">
                Rasgos de Personalidad
              </div>
              <p className="text-cato-text font-medium">
                {postulacion.tresPalabrasPersonalidad.join(' · ')}
              </p>
            </div>
          ) : null}

          {postulacion?.alergiasCondicionesMedicas && (
            <div className="p-3 rounded-lg bg-amber-50 border border-amber-200">
              <div className="text-[11px] font-bold text-amber-900 mb-1">
                Alergias o Condiciones Médicas
              </div>
              <p className="text-amber-800">{postulacion.alergiasCondicionesMedicas}</p>
            </div>
          )}

          {volunteer.edad < 18 && (
            <div className="p-3 rounded-lg bg-blue-50 border border-blue-200">
              <div className="text-[11px] font-bold text-cato-navy mb-0.5">
                Postulante Menor de 18 Años
              </div>
              <p className="text-cato-slate">
                Autorización de padres/tutores:{' '}
                <strong>
                  {postulacion?.autorizacionPadresConfirmada ? 'Confirmada' : 'Por verificar'}
                </strong>
              </p>
            </div>
          )}

          {postulacion?.observacionesPostulacion && (
            <div className="p-3 rounded-lg bg-cato-canvas border border-cato-border">
              <div className="text-[11px] font-bold text-cato-slate mb-1">
                Observaciones de Postulación
              </div>
              <p className="text-cato-text">{postulacion.observacionesPostulacion}</p>
            </div>
          )}
        </div>
      )}

      <div className="pt-3 border-t border-cato-border flex justify-end">
        <Button variant="outline" size="sm" onClick={onClose}>
          Cerrar
        </Button>
      </div>
    </div>
  );
};

export const VolunteerPostulacionModal: React.FC<PostulacionModalProps> = ({
  isOpen,
  onClose,
  volunteer,
  semestre,
  userRol,
}) => {
  if (!volunteer) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <span className="flex items-center gap-2">
          <FileText className="w-5 h-5 text-cato-navy" />
          <span>Ficha de Postulación</span>
        </span>
      }
      subtitle={`${volunteer.nombre_completo} — CI: ${volunteer.ci || 'N/D'}`}
      size="lg"
    >
      <PostulacionContent
        key={`post-${volunteer.id}-${volunteer.postulacionId ?? 'lookup'}-${isOpen ? 'open' : 'closed'}`}
        volunteer={volunteer}
        semestre={semestre}
        userRol={userRol}
        onClose={onClose}
      />
    </Modal>
  );
};

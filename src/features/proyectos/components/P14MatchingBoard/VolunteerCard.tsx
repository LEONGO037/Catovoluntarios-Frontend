import React from 'react';
import {
  GraduationCap,
  Calendar,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  AlertTriangle,
  ClipboardList,
  FileText,
  Building2,
} from 'lucide-react';
import type { VoluntarioAdmitido } from '../../types/proyectos.types';
import { Button } from '../../../../components/ui/Button';

export interface VolunteerCardProps {
  volunteer: VoluntarioAdmitido;
  onAssignClick: (volunteer: VoluntarioAdmitido) => void;
  onViewEntrevista: (volunteer: VoluntarioAdmitido) => void;
  onViewPostulacion: (volunteer: VoluntarioAdmitido) => void;
  canAssign?: boolean;
  matchesCurrentProjectPopulation?: boolean;
}

export const VolunteerCard: React.FC<VolunteerCardProps> = ({
  volunteer,
  onAssignClick,
  onViewEntrevista,
  onViewPostulacion,
  canAssign = true,
  matchesCurrentProjectPopulation = false,
}) => {
  const rawPoblacion: unknown = volunteer.poblacionInteres ?? volunteer.poblacion_sugerida;
  const poblacionInteres = Array.isArray(rawPoblacion)
    ? rawPoblacion
        .map((item) => String(item ?? '').trim())
        .filter(Boolean)
        .join(', ') || 'General'
    : String(rawPoblacion ?? '').trim() || 'General';

  return (
    <div
      className={`p-3.5 rounded-lg border transition-all duration-150 bg-white ${
        volunteer.observadoPsicologia
          ? 'border-amber-300 shadow-xs ring-1 ring-amber-200'
          : matchesCurrentProjectPopulation
          ? 'border-emerald-300 shadow-xs ring-1 ring-emerald-200'
          : 'border-cato-border hover:border-cato-steel'
      }`}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                volunteer.condicion === 'Nuevo'
                  ? 'bg-blue-100 text-blue-800'
                  : 'bg-amber-100 text-amber-800'
              }`}
            >
              {volunteer.condicion}
            </span>
            <span
              className={`text-[11px] font-medium ${
                volunteer.edad < 18 ? 'text-cato-navy font-bold' : 'text-cato-muted'
              }`}
            >
              {volunteer.edad} años{volunteer.edad < 18 ? ' (<18)' : ''}
            </span>
            {volunteer.puntaje_esre !== undefined && (
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-purple-50 text-purple-700 font-semibold border border-purple-200">
                E-SRE: {volunteer.puntaje_esre} pts
              </span>
            )}
            {volunteer.observadoPsicologia && (
              <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 font-bold border border-amber-300">
                <AlertTriangle className="w-3 h-3 text-amber-700" />
                Observado en Psicología
              </span>
            )}
          </div>
          <h4 className="text-xs font-bold text-cato-navy mt-1">
            {volunteer.nombre_completo}
          </h4>
        </div>
      </div>

      {/* Carrera y horario */}
      <div className="space-y-1 text-[11px] text-cato-muted mb-2.5">
        <div className="flex items-center gap-1.5 text-cato-text">
          <GraduationCap className="w-3.5 h-3.5 text-cato-steel shrink-0" />
          <span className="truncate font-medium">{volunteer.carrera}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Calendar className="w-3.5 h-3.5 text-cato-steel shrink-0" />
          <span className="truncate">{volunteer.horario_comprometido}</span>
        </div>
      </div>

      {/* Población de interés y Proyecto sugerido */}
      <div className="mb-2.5 p-2 rounded bg-cato-surface-header border border-cato-border/80 space-y-1.5">
        <div>
          <div className="flex items-center justify-between text-[10px] text-cato-slate font-semibold mb-0.5">
            <span className="flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-cato-gold-dark" />
              Población de interés:
            </span>
            {matchesCurrentProjectPopulation && (
              <span className="text-emerald-700 font-bold flex items-center gap-0.5">
                <ShieldCheck className="w-3 h-3" /> Coincide
              </span>
            )}
          </div>
          <div className="text-[11px] font-bold text-cato-navy truncate">
            {poblacionInteres}
          </div>
        </div>

        {volunteer.proyectoSugerido && (
          <div className="pt-1 border-t border-cato-border/60">
            <div className="text-[10px] text-cato-slate font-semibold flex items-center gap-1">
              <Building2 className="w-3 h-3 text-cato-steel" />
              Proyecto sugerido:
            </div>
            <div className="text-[11px] font-semibold text-cato-text truncate">
              {volunteer.proyectoSugerido}
            </div>
          </div>
        )}
      </div>

      {/* Accesos rápidos a Entrevista y Postulación */}
      <div className="grid grid-cols-2 gap-1.5 mb-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onViewEntrevista(volunteer)}
          className="text-[11px] h-7 px-2"
        >
          <ClipboardList className="w-3 h-3" />
          <span>Ver Entrevista</span>
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onViewPostulacion(volunteer)}
          className="text-[11px] h-7 px-2"
        >
          <FileText className="w-3 h-3" />
          <span>Ver Postulación</span>
        </Button>
      </div>

      {/* Action */}
      <Button
        variant="primary"
        size="sm"
        onClick={() => onAssignClick(volunteer)}
        disabled={!canAssign}
        className="w-full text-xs h-8"
      >
        <span>{canAssign ? 'Ubicar en Proyecto' : 'Ubicación Cerrada'}</span>
        {canAssign && <ArrowRight className="w-3.5 h-3.5" />}
      </Button>
    </div>
  );
};

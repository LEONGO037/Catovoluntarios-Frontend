import { useState, type FC } from 'react';
import { CalendarDays, FileText } from 'lucide-react';
import { useAuth } from '../../../auth/hooks/useAuth';
import { cn } from '../../../../utils/cn';
import { TabDiasPsicologicos } from './TabDiasPsicologicos';
import { TabInformesDictamen } from './TabInformesDictamen';

type Pestana = 'dias' | 'informes';

const PESTANAS: { clave: Pestana; etiqueta: string; Icono: typeof CalendarDays }[] = [
  { clave: 'dias', etiqueta: 'Agenda de Días Psicológicos', Icono: CalendarDays },
  { clave: 'informes', etiqueta: 'Informes y Dictamen', Icono: FileText },
];

/**
 * P-09 — Evaluación psicológica (Administración Pastoral y Catolíderes).
 * Reemplaza el test E-SRE: días psicológicos + informe Word/PDF y dictamen por postulante.
 */
export const P09Psicologia: FC = () => {
  const { user } = useAuth();
  const [pestana, setPestana] = useState<Pestana>('dias');

  return (
    <div className="space-y-6">
      <header>
        <h1 className="page-title">Evaluación psicológica</h1>
        <p className="text-sm text-cato-muted mt-1">
          Cita a los postulantes Aptos en uno de los 2 días psicológicos y registra su informe y dictamen.
        </p>
      </header>

      <div role="tablist" aria-label="Secciones de evaluación psicológica" className="flex flex-wrap gap-2 border-b border-cato-border">
        {PESTANAS.map(({ clave, etiqueta, Icono }) => (
          <button
            key={clave}
            type="button"
            role="tab" id={`psicologia-tab-${clave}`} aria-controls="psicologia-panel"
            tabIndex={pestana === clave ? 0 : -1}
            onKeyDown={(event) => {
              if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
              event.preventDefault();
              const ultima = PESTANAS.length - 1;
              const actual = PESTANAS.findIndex((item) => item.clave === clave);
              const direccion = event.key === 'ArrowRight' ? 1 : -1;
              const siguiente = event.key === 'Home' ? 0 : event.key === 'End' ? ultima
                : (actual + direccion + PESTANAS.length) % PESTANAS.length;
              const destino = PESTANAS[siguiente].clave;
              setPestana(destino);
              document.getElementById(`psicologia-tab-${destino}`)?.focus();
            }}
            aria-selected={pestana === clave}
            onClick={() => setPestana(clave)}
            className={cn(
              'inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold border-b-2 -mb-px transition-colors',
              pestana === clave
                ? 'border-cato-navy text-cato-navy'
                : 'border-transparent text-cato-muted hover:text-cato-navy',
            )}
          >
            <Icono className="w-4 h-4" /> {etiqueta}
          </button>
        ))}
      </div>

      <div role="tabpanel" id="psicologia-panel" aria-labelledby={`psicologia-tab-${pestana}`}>
        {pestana === 'dias' ? (
          <TabDiasPsicologicos puedeDefinirDias={user?.rol === 'ADMIN_PASTORAL'} />
        ) : (
          <TabInformesDictamen />
        )}
      </div>
    </div>
  );
};

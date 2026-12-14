import type { FC, ReactNode } from 'react';
import { useFieldArray, type Control, type FieldErrors, type UseFormRegister } from 'react-hook-form';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '../../../../components/ui/Button';
import { cn } from '../../../../utils/cn';
import {
  DIAS_SEMANA,
  DICTAMEN_ENTREVISTA,
  type PreguntaGuiaEntrevista,
} from '../../constants/entrevistas.constants';
import type {
  CitaVista,
  DictamenEntrevista,
  HorarioDisponible,
  ProyectoReceptorOpcion,
} from '../../types/entrevistas.types';
import { formatearFechaHora } from '../../utils/fechas';

export interface FichaFormValues {
  respuestasGuia: Record<string, string>;
  religion: string;
  observacionesMotivacion: string;
  manejoTransporte: string;
  tiempoSemanal: string;
  horariosDisponibles: HorarioDisponible[];
  observacionesCompromiso: string;
  observacionesTrabajoEquipo: string;
  aperturaReligiosaEscala: number | null;
  observacionesRecomendaciones: string;
  proyectosSugeridosIds: string[];
  dictamen: DictamenEntrevista | '';
}

export const EncabezadoFicha: FC<{ cita: CitaVista }> = ({ cita }) => (
  <section className="cato-card border-l-4 border-l-cato-navy">
    <dl className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4 text-sm">
      {[
        ['Postulante', cita.postulante.nombreCompleto],
        ['CI', cita.postulante.ci],
        ['Carrera', cita.postulante.carrera],
        ['Entrevistador', cita.catoliderNombre ?? 'Pendiente'],
        ['Fecha y hora', formatearFechaHora(cita.fechaHora)],
      ].map(([etiqueta, valor]) => (
        <div key={etiqueta}>
          <dt className="text-xs font-semibold text-cato-slate uppercase tracking-wider">{etiqueta}</dt>
          <dd className="mt-1 font-medium text-cato-text first-letter:uppercase">{valor}</dd>
        </div>
      ))}
    </dl>
  </section>
);

interface BloqueFichaProps {
  numero: number;
  titulo: string;
  acentoClase?: string;
  destacado?: boolean;
  children: ReactNode;
}

export const BloqueFicha: FC<BloqueFichaProps> = ({
  numero,
  titulo,
  acentoClase = 'bg-cato-navy',
  destacado,
  children,
}) => (
  <section className={cn('cato-card space-y-4', destacado && 'border-amber-300 bg-amber-50/30')}>
    <header className="flex items-center gap-3 pb-2 border-b border-cato-border">
      <span
        className={cn(
          'w-8 h-8 shrink-0 rounded-full text-white flex items-center justify-center text-sm font-bold shadow-2xs',
          acentoClase,
        )}
      >
        {numero}
      </span>
      <h2 className="text-lg font-bold text-cato-navy">{titulo}</h2>
    </header>
    {children}
  </section>
);

interface TarjetaPreguntaGuiaProps {
  pregunta: PreguntaGuiaEntrevista;
  register: UseFormRegister<FichaFormValues>;
  error?: string;
}

export const TarjetaPreguntaGuia: FC<TarjetaPreguntaGuiaProps> = ({ pregunta, register, error }) => (
  <div
    className={cn(
      'rounded-xl border p-4 space-y-2.5 transition-colors',
      pregunta.obligatoria
        ? 'border-amber-300 bg-amber-50/75 shadow-2xs'
        : 'border-cato-border bg-cato-canvas/60',
    )}
  >
    <div className="flex flex-wrap items-start justify-between gap-2">
      <p className="text-sm font-semibold text-cato-navy leading-snug">
        {pregunta.texto}
        {pregunta.obligatoria && <span className="text-rose-600 ml-1">*</span>}
      </p>
      <span
        className={cn(
          'text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full shrink-0 border',
          pregunta.obligatoria
            ? 'bg-amber-200/80 text-amber-950 border-amber-400'
            : 'bg-white text-cato-muted border-cato-border',
        )}
      >
        {pregunta.obligatoria ? 'Obligatoria' : 'Opcional'}
      </span>
    </div>

    {pregunta.palabrasClave.length > 0 && (
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[11px] font-bold uppercase tracking-wider text-cato-slate mr-1">
          Palabras clave:
        </span>
        {pregunta.palabrasClave.map((kw) => (
          <span
            key={kw}
            className={cn(
              'text-xs px-2 py-0.5 rounded-md font-medium border',
              pregunta.obligatoria
                ? 'bg-white/90 text-amber-950 border-amber-300'
                : 'bg-white text-cato-slate border-cato-border',
            )}
          >
            {kw}
          </span>
        ))}
      </div>
    )}

    <textarea
      rows={3}
      {...register(`respuestasGuia.${pregunta.id}` as const)}
      placeholder={pregunta.placeholder ?? 'Apuntes sobre la respuesta del postulante...'}
      className="cato-input w-full bg-white text-sm"
    />
    {error && <p className="text-xs font-semibold text-semaforo-red-text">{error}</p>}
  </div>
);

interface EscalaAperturaProps {
  valor: number | null;
  onCambiar: (valor: number) => void;
  error?: string;
}

export const EscalaApertura: FC<EscalaAperturaProps> = ({ valor, onCambiar, error }) => (
  <div className="space-y-2">
    <p className="text-sm font-semibold text-cato-navy">
      ¿Del 1 al 10 cuán abiertos crees que están tu corazón y tu mente a posturas y prácticas religiosas diferentes a las tuyas?{' '}
      <span className="text-semaforo-red-text">*</span>
    </p>
    <div role="radiogroup" className="flex flex-wrap gap-2">
      {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={valor === n}
          onClick={() => onCambiar(n)}
          className={cn(
            'w-10 h-10 rounded-lg border text-sm font-bold transition-colors',
            valor === n
              ? 'bg-cato-navy border-cato-navy text-white'
              : 'bg-white border-cato-input text-cato-slate hover:border-cato-navy',
          )}
        >
          {n}
        </button>
      ))}
    </div>
    <div className="flex justify-between text-xs text-cato-muted max-w-[480px]">
      <span>1 · Baja apertura</span>
      <span>10 · Alta afinidad</span>
    </div>
    {error && <p className="text-xs font-semibold text-semaforo-red-text">{error}</p>}
  </div>
);

interface HorariosPostulanteProps {
  control: Control<FichaFormValues>;
  register: UseFormRegister<FichaFormValues>;
}

export const HorariosPostulante: FC<HorariosPostulanteProps> = ({ control, register }) => {
  const { fields, append, remove } = useFieldArray({ control, name: 'horariosDisponibles' });
  return (
    <div className="space-y-2 rounded-xl border border-cato-border bg-cato-canvas/60 p-4">
      <p className="text-xs font-semibold text-cato-slate uppercase tracking-wider">
        Horarios disponibles del postulante
      </p>
      {fields.length === 0 && <p className="text-xs text-cato-muted">Sin horarios registrados.</p>}
      {fields.map((campo, i) => (
        <div key={campo.id} className="flex flex-wrap items-center gap-2">
          <select {...register(`horariosDisponibles.${i}.dia` as const)} className="cato-input w-40 bg-white" aria-label="Día">
            {DIAS_SEMANA.map((d) => (
              <option key={d.valor} value={d.valor}>
                {d.etiqueta}
              </option>
            ))}
          </select>
          <input type="time" {...register(`horariosDisponibles.${i}.horaInicio` as const, { required: true })} className="cato-input w-32 bg-white" aria-label="Desde" />
          <span className="text-xs text-cato-muted">a</span>
          <input type="time" {...register(`horariosDisponibles.${i}.horaFin` as const, { required: true })} className="cato-input w-32 bg-white" aria-label="Hasta" />
          <Button type="button" variant="ghost" size="sm" onClick={() => remove(i)} aria-label="Quitar horario">
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      ))}
      <Button
        type="button"
        variant="outline"
        size="sm"
        leftIcon={<Plus className="w-4 h-4" />}
        onClick={() => append({ dia: 'LUNES', horaInicio: '14:00', horaFin: '18:00' })}
      >
        Agregar horario
      </Button>
    </div>
  );
};

interface ProyectosSugeridosFieldProps {
  valores: string[];
  proyectos: ProyectoReceptorOpcion[];
  onCambiar: (nuevos: string[]) => void;
  error?: string;
}

export const ProyectosSugeridosField: FC<ProyectosSugeridosFieldProps> = ({
  valores,
  proyectos,
  onCambiar,
  error,
}) => {
  const lista = valores.length > 0 ? valores : [''];
  const actualizar = (idx: number, val: string) => {
    const copia = [...lista];
    copia[idx] = val;
    onCambiar(copia);
  };
  const quitar = (idx: number) => {
    const filtrados = lista.filter((_, i) => i !== idx);
    onCambiar(filtrados.length > 0 ? filtrados : ['']);
  };
  const agregar = () => onCambiar([...lista, '']);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-semibold text-cato-slate uppercase tracking-wider">
            Posibles proyectos sugeridos (Primera impresión) <span className="text-semaforo-red-text">*</span>
          </p>
          <p className="text-xs text-cato-muted mt-0.5">
            Puedes agregar tantos proyectos recomendados como consideres oportunos (en orden de prioridad).
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          leftIcon={<Plus className="w-4 h-4" />}
          onClick={agregar}
        >
          Agregar otro proyecto sugerido
        </Button>
      </div>

      <div className="space-y-2.5">
        {lista.map((val, idx) => {
          const seleccionadosEnOtros = new Set(lista.filter((v, i) => i !== idx && v !== ''));
          return (
            <div key={idx} className="flex items-center gap-2">
              <span className="text-xs font-bold text-cato-navy bg-cato-gold-light border border-cato-gold px-2.5 py-1.5 rounded-lg shrink-0">
                Opción {idx + 1}
              </span>
              <select
                aria-label={`Proyecto sugerido ${idx + 1}`}
                value={val}
                onChange={(e) => actualizar(idx, e.target.value)}
                className="cato-input flex-1 bg-white"
              >
                <option value="">Selecciona un Proyecto Receptor</option>
                {proyectos.map((p) => (
                  <option key={p.id} value={String(p.id)} disabled={seleccionadosEnOtros.has(String(p.id))}>
                    {p.nombreProyecto}
                  </option>
                ))}
              </select>
              {lista.length > 1 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => quitar(idx)}
                  aria-label={`Quitar proyecto sugerido ${idx + 1}`}
                >
                  <Trash2 className="w-4 h-4 text-rose-600" />
                </Button>
              )}
            </div>
          );
        })}
      </div>
      {error && <p className="text-xs font-semibold text-semaforo-red-text">{error}</p>}
    </div>
  );
};

interface VeredictoEntrevistaProps {
  valor: DictamenEntrevista | '';
  onCambiar: (valor: DictamenEntrevista) => void;
  error?: string;
}

/** Veredicto de la entrevista: Apto / Observado / No Apto (valores de dictamen_entrevista_enum). */
export const VeredictoEntrevista: FC<VeredictoEntrevistaProps> = ({ valor, onCambiar, error }) => (
  <div className="space-y-2">
    <p className="text-xs font-semibold text-cato-slate uppercase tracking-wider">
      Veredicto de la entrevista <span className="text-semaforo-red-text">*</span>
    </p>
    <div role="radiogroup" className="grid sm:grid-cols-3 gap-3">
      {(Object.keys(DICTAMEN_ENTREVISTA) as DictamenEntrevista[]).map((clave) => (
        <button
          key={clave}
          type="button"
          role="radio"
          aria-checked={valor === clave}
          onClick={() => onCambiar(clave)}
          className={cn(
            'rounded-xl border-2 px-4 py-3 text-left transition-colors',
            valor === clave
              ? 'border-cato-navy bg-cato-gold-light'
              : 'border-cato-border bg-white hover:border-cato-steel',
          )}
        >
          <span className={DICTAMEN_ENTREVISTA[clave].clase}>{DICTAMEN_ENTREVISTA[clave].etiqueta}</span>
        </button>
      ))}
    </div>
    {error && <p className="text-xs font-semibold text-semaforo-red-text">{error}</p>}
  </div>
);

export type FormErrorsFicha = FieldErrors<FichaFormValues>;

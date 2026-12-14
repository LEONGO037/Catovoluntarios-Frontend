import type {
  DiaSemana,
  DictamenEntrevista,
  DictamenPsicologico,
  EstadoCita,
  PoblacionSugerida,
} from '../types/entrevistas.types';

/** P-07: las 4 fases visibles del ciclo de voluntariado. M03 corresponde a la fase 2. */
export const CICLO_ETAPAS = [
  'Convocatoria',
  'Postulación y Selección',
  'Ubicación de Voluntarios',
  'Desarrollo del Voluntariado',
] as const;
export const ETAPA_ACTUAL_M03 = 1; // índice 0-based → "Postulación y Selección"

export const ZONA_HORARIA_AGENDA = 'America/La_Paz';

export const ESTADO_CITA: Record<EstadoCita, { etiqueta: string; clase: string }> = {
  PROGRAMADA: { etiqueta: 'Programada', clase: 'bg-cato-canvas text-cato-slate border border-cato-border px-2.5 py-0.5 rounded-full text-xs font-semibold' },
  ASISTIO: { etiqueta: 'Asistió', clase: 'badge-semaforo-green' },
  NO_ASISTIO: { etiqueta: 'No asistió', clase: 'badge-semaforo-red' },
  REPROGRAMADA: { etiqueta: 'Por reprogramar', clase: 'badge-semaforo-amber' },
};

/**
 * Veredicto de la entrevista (P-08): Apto / Observado / No Apto. Los valores enviados a
 * la API no cambian porque Ubicación (P-14) los lee tal cual.
 */
export const DICTAMEN_ENTREVISTA: Record<DictamenEntrevista, { etiqueta: string; clase: string }> = {
  RECOMENDADO: { etiqueta: 'Apto', clase: 'badge-semaforo-green' },
  RECOMENDADO_CON_OBSERVACION: { etiqueta: 'Observado', clase: 'badge-semaforo-amber' },
  NO_RECOMENDADO: { etiqueta: 'No Apto', clase: 'badge-semaforo-red' },
};

/**
 * Dictamen psicológico (P-09): Aprobado / Observado / Rechazado. Los valores enviados a
 * la API no cambian (APROBADO, OBSERVADO, NO_HABILITADO) porque Ubicación (P-14) los lee tal cual.
 */
export const DICTAMEN_PSICOLOGICO: Record<DictamenPsicologico, { etiqueta: string; clase: string }> = {
  APROBADO: { etiqueta: 'Aprobado', clase: 'badge-semaforo-green' },
  OBSERVADO: { etiqueta: 'Observado', clase: 'badge-semaforo-amber' },
  NO_HABILITADO: { etiqueta: 'Rechazado', clase: 'badge-semaforo-red' },
};

/** Orden en que se ofrecen las opciones de dictamen psicológico. */
export const OPCIONES_DICTAMEN_PSICOLOGICO: DictamenPsicologico[] = ['APROBADO', 'OBSERVADO', 'NO_HABILITADO'];

/** Formatos de informe psicológico aceptados (Word o PDF) y tamaño máximo. */
export const EXTENSIONES_INFORME = ['pdf', 'doc', 'docx'] as const;
export const ACCEPT_INFORME =
  '.pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document';
export const TAMANO_MAXIMO_INFORME = 10 * 1024 * 1024;

/** Cantidad de días psicológicos por gestión. */
export const NUMEROS_DIA_PSICOLOGICO = [1, 2] as const;

/** Mismas 6 poblaciones del formulario de postulación (M02). Códigos = poblacion_sugerida_enum. */
export const POBLACIONES: { codigo: PoblacionSugerida; etiqueta: string }[] = [
  { codigo: 'NINEZ_PRIMERA_INFANCIA', etiqueta: 'Niños y primera infancia' },
  { codigo: 'ADULTOS_MAYORES', etiqueta: 'Adultos mayores' },
  { codigo: 'SITUACION_CALLE_ADICCIONES', etiqueta: 'Personas en situación de calle / adicciones' },
  { codigo: 'DISCAPACIDAD', etiqueta: 'Personas con discapacidad' },
  { codigo: 'SALUD_HOSPITALES', etiqueta: 'Salud y hospitales' },
  { codigo: 'CUIDADO_ANIMAL_MEDIO_AMBIENTE', etiqueta: 'Cuidado animal y medio ambiente' },
];

export const DIAS_SEMANA: { valor: DiaSemana; etiqueta: string }[] = [
  { valor: 'LUNES', etiqueta: 'Lunes' },
  { valor: 'MARTES', etiqueta: 'Martes' },
  { valor: 'MIERCOLES', etiqueta: 'Miércoles' },
  { valor: 'JUEVES', etiqueta: 'Jueves' },
  { valor: 'VIERNES', etiqueta: 'Viernes' },
  { valor: 'SABADO', etiqueta: 'Sábado' },
  { valor: 'DOMINGO', etiqueta: 'Domingo' },
];

export interface PreguntaGuiaEntrevista {
  id: string;
  texto: string;
  obligatoria: boolean;
  palabrasClave: string[];
  placeholder?: string;
}

export interface BloqueGuiaEntrevista {
  numero: number;
  titulo: string;
  acentoClase: string;
  preguntas: PreguntaGuiaEntrevista[];
}

export const PRESENTACION_GUIA_ENTREVISTA =
  'Para el inicio de la entrevista se recomienda empezar con una breve presentación de parte del entrevistador que incluya su nombre y algo de información sobre el puesto que desempeña dentro del voluntariado. Asimismo, es importante dejar en claro el propósito de la entrevista (recabar información del postulante como parte del proceso de selección del programa Catovoluntarios) y verbalizar que los datos obtenidos solo serán utilizados para este proceso y su validación posterior.';

/** Guía oficial de entrevista semiestructurada Catovoluntarios (COPIA ORIGINAL Guía de entrevista Postulantes REVISADA). */
export const BLOQUES_GUIA_ENTREVISTA: BloqueGuiaEntrevista[] = [
  {
    numero: 1,
    titulo: 'Preguntas introductorias',
    acentoClase: 'bg-sky-700',
    preguntas: [
      {
        id: 'intro_1',
        texto: '¿Qué otras actividades extracurriculares o voluntariados has realizado antes?',
        obligatoria: false,
        palabrasClave: ['actividad extra', 'voluntariado', 'ayuda comunitaria', 'social'],
      },
      {
        id: 'intro_2',
        texto: '¿Qué sabes acerca del voluntariado?',
        obligatoria: false,
        palabrasClave: ['¿Qué es?', '¿Qué no es?'],
      },
      {
        id: 'intro_3',
        texto: 'De lo que conoces acerca del voluntariado: ¿Qué es lo que más te llama la atención?',
        obligatoria: false,
        palabrasClave: ['¿Qué le atrae?', 'Por qué'],
      },
    ],
  },
  {
    numero: 2,
    titulo: 'Preguntas clave I: Intencionalidad y compromiso',
    acentoClase: 'bg-cato-navy',
    preguntas: [
      {
        id: 'clave1_1',
        texto: '¿Qué es lo que más disfrutas de ayudar a las personas?',
        obligatoria: true,
        palabrasClave: [
          'participa',
          'se involucra',
          'actúa',
          '1) se involucra porque lo hace sentir bien ayudar a otros',
          '2) se involucra porque cree que construye un mundo mejor',
        ],
      },
      {
        id: 'clave1_2',
        texto: '¿Con qué tipo de población preferirías trabajar y por qué?',
        obligatoria: false,
        palabrasClave: ['emoción', 'razón', 'repulsión', 'rechazo'],
      },
      {
        id: 'clave1_3',
        texto: '¿Qué impacto esperas generar siendo parte del voluntariado?',
        obligatoria: true,
        palabrasClave: [
          'objetivo',
          'planifica',
          'se deja llevar',
          '1) revisar si su impacto está alineado con los valores de Catovoluntarios',
        ],
      },
    ],
  },
  {
    numero: 3,
    titulo: 'Preguntas clave II: Trabajo en equipo',
    acentoClase: 'bg-indigo-700',
    preguntas: [
      {
        id: 'clave2_1',
        texto: 'En los trabajos de grupo de la universidad: ¿Qué rol sueles ocupar dentro del grupo?',
        obligatoria: false,
        palabrasClave: ['actúa', 'coordina', 'espera'],
      },
      {
        id: 'clave2_2a',
        texto: 'Imagina que en tu grupo de amigos se disponen a organizar una reunión: a) ¿Qué tipo de reunión te gustaría que sea?',
        obligatoria: true,
        palabrasClave: ['ruidosa', 'activa', 'entretenida', 'tranquila', 'relajada', 'que no haya'],
      },
      {
        id: 'clave2_2b',
        texto: 'b) ¿De qué manera contribuirías para la realización de la reunión?',
        obligatoria: true,
        palabrasClave: ['propone actividades', 'sigue al grupo', 'no hace nada'],
      },
    ],
  },
  {
    numero: 4,
    titulo: 'Preguntas clave III: Autonomía y movilidad',
    acentoClase: 'bg-emerald-700',
    preguntas: [
      {
        id: 'clave3_1',
        texto: '¿Cómo te transportas a la Universidad?',
        obligatoria: false,
        palabrasClave: ['¿por sí solo?', '¿depende de otros?', '¿se responsabiliza?'],
      },
      {
        id: 'clave3_2',
        texto:
          'Imagina que tuvieras que subir desde tu casa hasta Alto Obrajes* (o Alto Irpavi según dónde viva el postulante), de 7 a.m. a 9 a.m., tres veces durante la próxima semana: ¿Cómo te organizarías para ir y regresar?',
        obligatoria: true,
        palabrasClave: ['¿planifica?', '¿calcula?', '¿conoce rutas?', '¿produce alternativas?'],
      },
      {
        id: 'clave3_3',
        texto:
          'Imagina que en una materia troncal de tu carrera ha habido un error en el sistema y se ha perdido una nota, por lo que repruebas la materia: ¿Qué pasos seguirías para solucionar esa situación?',
        obligatoria: true,
        palabrasClave: [
          '¿Conoce oficinas y autoridades de su carrera?',
          '¿Conoce reglamentos y procedimientos?',
          '¿Actuaría solo?',
          '¿Pediría ayuda?',
          '¿Dependería de alguien?',
        ],
      },
    ],
  },
  {
    numero: 5,
    titulo: 'Preguntas clave IV: Expectativas vs. realidad',
    acentoClase: 'bg-amber-700',
    preguntas: [
      {
        id: 'clave4_1',
        texto: '¿Con qué dificultades consideras que podrías encontrarte durante el voluntariado?',
        obligatoria: true,
        palabrasClave: ['realidad', 'ideal', 'problema', 'solución'],
      },
      {
        id: 'clave4_2',
        texto: '¿Cómo crees que podrías adaptarte a esas dificultades que mencionas?',
        obligatoria: true,
        palabrasClave: ['oportunidad', 'acción', 'adaptar', 'supervisión', 'solución'],
      },
      {
        id: 'clave4_3',
        texto: '¿Qué tipo de situaciones crees que podrían hacerte desistir del voluntariado?',
        obligatoria: false,
        palabrasClave: ['tragedia', 'imprevisto', 'fuerza mayor', 'salud'],
      },
    ],
  },
  {
    numero: 6,
    titulo: 'Preguntas clave V: Disponibilidad de tiempo',
    acentoClase: 'bg-teal-700',
    preguntas: [
      {
        id: 'clave5_1',
        texto: '¿Cuánto tiempo estarías dispuesto a dedicarle al voluntariado semanalmente?',
        obligatoria: true,
        palabrasClave: ['horas', 'tiempo libre', 'regularidad', 'cronograma', 'calendario'],
      },
      {
        id: 'clave5_2',
        texto: '¿Tienes actividades extracurriculares? ¿Cuáles? ¿En cuántas materias estás inscrito?',
        obligatoria: true,
        palabrasClave: ['¿más de 1?', '¿más de 6 materias?', 'inglés, danza...'],
      },
    ],
  },
  {
    numero: 7,
    titulo: 'Preguntas de conclusión',
    acentoClase: 'bg-purple-700',
    preguntas: [
      {
        id: 'conclusion_1',
        texto: '¿Hay algo sobre ti que quisieras resaltar?',
        obligatoria: true,
        palabrasClave: ['cualidades', 'defectos'],
      },
      {
        id: 'conclusion_2',
        texto: '¿Tienes alguna duda?',
        obligatoria: true,
        palabrasClave: ['normas', 'horarios', 'cronograma'],
      },
    ],
  },
];

export const TODAS_PREGUNTAS_GUIA = BLOQUES_GUIA_ENTREVISTA.flatMap((b) => b.preguntas);

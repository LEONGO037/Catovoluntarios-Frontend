// Tipos de M03 (P-07, P-08, P-09). Reflejan las respuestas del backend /api/entrevistas y /api/psicologia.

export type EstadoCita = 'PROGRAMADA' | 'ASISTIO' | 'NO_ASISTIO' | 'REPROGRAMADA';
export type EstadoMarcadoRapido = 'ASISTIO' | 'NO_ASISTIO' | 'REPROGRAMADA';
export type DictamenEntrevista = 'RECOMENDADO' | 'RECOMENDADO_CON_OBSERVACION' | 'NO_RECOMENDADO';
export type DictamenPsicologico = 'APROBADO' | 'OBSERVADO' | 'NO_HABILITADO';
export type PoblacionSugerida =
  | 'NINEZ_PRIMERA_INFANCIA'
  | 'ADULTOS_MAYORES'
  | 'SITUACION_CALLE_ADICCIONES'
  | 'DISCAPACIDAD'
  | 'SALUD_HOSPITALES'
  | 'CUIDADO_ANIMAL_MEDIO_AMBIENTE';
export type DiaSemana =
  | 'LUNES'
  | 'MARTES'
  | 'MIERCOLES'
  | 'JUEVES'
  | 'VIERNES'
  | 'SABADO'
  | 'DOMINGO';

// ---------- P-07 ----------
export interface EntrevistadorOcupado {
  catoliderId: number;
  nombreCompleto: string;
  estado: EstadoCita;
}

export interface FranjaDisponible {
  inicio: string;
  hora: string;
  capacidad: number;
  ocupadas: number;
  libres: number;
  pasada: boolean;
  disponible: boolean;
  /** Vacío para el Postulante. */
  entrevistadoresOcupados: EntrevistadorOcupado[];
}

export interface DiaAgenda {
  fecha: string;
  diaIso: number;
  franjas: FranjaDisponible[];
}

export interface DisponibilidadSemanal {
  gestion: string;
  catolideres: CatoliderActivo[];
  semanaInicio: string;
  horaInicio: string;
  horaFin: string;
  duracionMinutos: number;
  zonaHoraria: string;
  dias: DiaAgenda[];
}

export interface PostulanteCita {
  postulacionId: number;
  codigoPostulacion: string;
  nombreCompleto: string;
  ci: string;
  carrera: string;
  edad: number;
  gestion: string;
}

/** Postulante al que se le puede dar turno desde el modal de asignación (P-07). */
export interface PostulanteAsignable extends PostulanteCita {
  estadoCitaPrevia: 'NO_ASISTIO' | 'REPROGRAMADA' | null;
  entrevistaId: number | null;
}

export interface CitaVista {
  id: number;
  fechaHora: string;
  fecha: string;
  hora: string;
  estado: EstadoCita;
  catoliderId: number | null;
  catoliderNombre: string | null;
  postulante: PostulanteCita;
  /** La ficha tiene veredicto registrado. */
  fichaRegistrada: boolean;
  /** "Finalizar Entrevista" ya se pulsó: la ficha es de solo lectura. */
  fichaFinalizada: boolean;
  /** Veredicto: RECOMENDADO = Apto, RECOMENDADO_CON_OBSERVACION = Observado, NO_RECOMENDADO = No Apto. */
  dictamen: DictamenEntrevista | null;
  proyectoSugeridoId: number | null;
  proyectoSugeridoNombre: string | null;
  proyectosSugeridos?: { id: number; nombre: string }[];
  /** Agendar, reprogramar y marcar estado (Administración Pastoral y cualquier Catolíder). */
  puedeGestionar: boolean;
  /** Botón "Entrevistar": la cita está libre o ya es del usuario. */
  puedeEntrevistar: boolean;
  /** Llenar la ficha: Administración Pastoral o el entrevistador asignado, sin finalizar. */
  puedeEditarFicha: boolean;
}

export interface CatoliderActivo {
  userId: number;
  nombreCompleto: string;
}

export interface CitasDelDia {
  fecha: string;
  gestion: string;
  catolideres: CatoliderActivo[];
  citas: CitaVista[];
}

export interface MiEntrevista {
  postulacion: {
    codigoPostulacion: string;
    estadoPostulacion: string;
    nombreCompleto: string;
  } | null;
  entrevista: CitaVista | null;
}

// ---------- P-08 ----------
export interface HorarioDisponible {
  dia: DiaSemana;
  horaInicio: string;
  horaFin: string;
}

export interface FichaEntrevista {
  observacionesMotivacion: string | null;
  manejoTransporte: string | null;
  tiempoSemanal: string | null;
  horariosDisponibles: HorarioDisponible[];
  observacionesCompromiso: string | null;
  observacionesTrabajoEquipo: string | null;
  aperturaReligiosaEscala: number | null;
  observacionesRecomendaciones: string | null;
  proyectoReceptorSugeridoId: number | null;
  proyectoReceptorSugeridoNombre: string | null;
  proyectosSugeridosIds?: number[];
  proyectosSugeridos?: { id: number; nombre: string }[];
  respuestasGuia?: Record<string, string>;
  religion?: string | null;
  dictamen: DictamenEntrevista | null;
  /** ISO 8601 o null (borrador). */
  finalizadaEn: string | null;
}

export interface DetalleEntrevista {
  cita: CitaVista;
  ficha: FichaEntrevista;
}

/** "Guardar borrador": todo opcional. */
export interface RegistrarFichaPayload {
  observacionesMotivacion?: string;
  manejoTransporte?: string;
  tiempoSemanal?: string;
  horariosDisponibles: HorarioDisponible[];
  observacionesCompromiso?: string;
  observacionesTrabajoEquipo?: string;
  aperturaReligiosaEscala?: number;
  observacionesRecomendaciones?: string;
  proyectoReceptorSugeridoId?: number;
  proyectosSugeridosIds?: number[];
  respuestasGuia?: Record<string, string>;
  religion?: string;
  dictamen?: DictamenEntrevista;
}

/** "Finalizar Entrevista": exige apertura, proyecto sugerido, preguntas amarillas y veredicto. */
export interface FinalizarFichaPayload extends RegistrarFichaPayload {
  aperturaReligiosaEscala: number;
  proyectoReceptorSugeridoId: number;
  proyectosSugeridosIds: number[];
  dictamen: DictamenEntrevista;
}

export interface ProyectoReceptorOpcion {
  id: number;
  nombreProyecto: string;
}

// ---------- P-09: días psicológicos ----------
export interface CitadoPsicologia extends PostulanteCita {
  contacto: string | null;
}

export interface DiaPsicologia {
  id: number;
  numero: number;
  gestion: string;
  fecha: string; // YYYY-MM-DD
  horaInicio: string; // HH:mm
  horaFin: string; // HH:mm
  citados: CitadoPsicologia[];
}

export interface DiasPsicologia {
  gestion: string;
  dias: DiaPsicologia[];
}

export interface GuardarDiaPayload {
  fecha: string;
  horaInicio: string;
  horaFin: string;
}

// ---------- P-09: informes y dictamen ----------
export interface EvaluacionVista {
  id: number;
  postulacionId: number;
  /** APROBADO = Aprobado, OBSERVADO = Observado, NO_HABILITADO = Rechazado. */
  dictamen: DictamenPsicologico;
  informeNombre: string;
  informeMime: string;
  dictaminadoEn: string | null;
  registradoPorId: number | null;
  registradoPorNombre: string | null;
  altaNotificada: boolean;
}

/** Postulante con veredicto de entrevista Apto (etapa psicológica). */
export interface PostulantePsicologia extends PostulanteCita {
  entrevistaId: number;
  dictamenEntrevista?: DictamenEntrevista | null;
  fechaEntrevista: string;
  diaPsicologia: { id: number; numero: number; fecha: string } | null;
  evaluacion: EvaluacionVista | null;
}

export type EstadoAlta = 'NO_APLICA' | 'NOTIFICADA' | 'YA_NOTIFICADA' | 'PENDIENTE_NOTIFICACION';

export interface ResultadoDictamen {
  evaluacion: EvaluacionVista;
  alta: EstadoAlta;
}

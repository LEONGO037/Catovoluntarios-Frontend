export type ColorSemaforo = 'Verde' | 'Amarillo' | 'Rojo' | 'Morado';
export type NivelVoluntario = 'JUNIOR' | 'PRO' | 'SUPER_PRO';

export interface VoluntarioSemaforo {
  idAsignacion: number;
  idUsuario: number;
  ci: string;
  nombreCompleto: string;
  carrera: string;
  telefono: string;
  horarioComprometido: string;
  horasMesEstimadas: number;
  colorSemaforo: ColorSemaforo;
  observacionesDesempeno: string;
  notificarAbandono: boolean;
  reportado: boolean;
}

export interface ProyectoResumen {
  id: number;
  nombre: string;
  cupoMaximo: number;
  cupoOcupado: number;
  supervisor?: string;
}

export interface ReporteProyectoResponse {
  proyecto: ProyectoResumen;
  periodo: {
    mes: string;
    anio: number;
  };
  resumen: {
    total: number;
    verdes: number;
    amarillos: number;
    rojos: number;
    morados: number;
  };
  voluntarios: VoluntarioSemaforo[];
}

export interface PremioHistorico {
  id: number;
  idUsuario: number;
  semestre: string;
  proyectoId?: number;
  nombreProyecto?: string;
  nombrePremio: string;
  categoria?: string;
  descripcion: string;
  puesto?: number | null;
  insigniaCodigo?: string;
  insigniaVersion?: number;
  createdAt?: string;
}

export interface VoluntarioBaseMadre {
  id: number;
  ci: string;
  nombres: string;
  primerApellido: string;
  segundoApellido?: string;
  nombreCompleto: string;
  carrera: string;
  email: string;
  telefono?: string;
  semestresActivos: string;
  proyectoReciente: string;
  horasTotalesHistoricas: number;
  nivelCalculado: NivelVoluntario;
  estado: string;
  totalPremios: number;
  premios: PremioHistorico[];
}

export interface BaseMadreResponse {
  kpis: {
    totalHistoricos: number;
    horasSocialesCertificadas: number;
    totalSuperPro: number;
    activosSemestreActual: number;
    /** Gestión activa según el backend, p. ej. '2/2026'. */
    gestionActiva: string;
    /** De la primera a la última gestión con asignaciones; null si no hay. */
    periodo: string | null;
    proyectosEnConvenio: number;
  };
  totalRegistros: number;
  voluntarios: VoluntarioBaseMadre[];
}

export interface VoluntarioRanking {
  posicion: number;
  idUsuario: number;
  nombreCompleto: string;
  ci: string;
  carrera: string;
  proyecto: string;
  horasSemestre: number;
  semaforosMorados: number;
  /** Promedio 1–5 de la institución receptora; null si no calificó. */
  evaluacionInstitucion: number | null;
  nivel: NivelVoluntario;
  score: number;
  merito: string;
  aprobadoRetiro: boolean;
  historial: { mes: string; anio: number; color: string; justificacion: string }[];
  premios?: string[];
}

export interface RankingResponse {
  formula: string;
  podio: VoluntarioRanking[];
  rankingCompleto: VoluntarioRanking[];
}

export interface FeedbackInstitucion {
  id?: number;
  proyectoId: number;
  nombreProyecto: string;
  semestre: string;
  voluntariosRecibidos: number;
  voluntariosCulminados: number;
  bajasAbandonos: number;
  calificacionGrupo: number;
  calificacionCatolider: number;
  solicitaContinuidadConvenio: boolean;
  cuposSolicitadosProximoSemestre: number;
  bloque4ObservacionesSugerenciasLibres: string;
  nombreResponsableLlenado: string;
  cargoResponsable?: string;
  documentoRespaldoUrl?: string;
  fechaEvaluacion?: string;
  esBorrador?: boolean;
}

export interface PlantillaCertificado {
  usuarioId: number;
  nombreCompleto: string;
  ci: string;
  carrera: string;
  proyectoReceptor: string;
  semestre: string;
  horasCumplidas: number;
  nivelTexto?: string;
  periodoTexto?: string;
  ambitos?: { proyecto: string; gestiones: string[]; actividades?: string }[];
  gestionesCatolider?: string[];
  fechaEmision: string;
  firmanteNombre?: string;
  firmanteCargo?: string;
  distincionPremio?: string;
  premios?: PremioHistorico[];
  certificadosFundacion?: {
    id: number;
    nombreArchivo: string;
    urlPdf: string;
    fechaSubida?: string;
    observaciones?: string;
  }[];
  actividadesRealizadas: string;
  textoPreformateadoCopiar: string;
}

export interface CertificadoFundacionItem {
  id: number;
  idProyecto: number;
  idUsuario: number;
  semestre: string;
  urlPdf: string;
  nombreArchivo: string;
  subidoPor?: number;
  observaciones?: string;
  createdAt: string;
  updatedAt: string;
  usuario?: {
    id: number;
    nombres: string;
    primerApellido: string;
    segundoApellido?: string;
    ci: string;
    carrera?: string;
  };
  proyecto?: {
    id: number;
    nombreProyecto: string;
  };
}

export interface CertificadoLote {
  idUsuario: number;
  proyectoId: number;
  nombreCompleto: string;
  ci: string;
  carrera: string;
  proyectoReceptor: string;
  horasCumplidas: number;
}

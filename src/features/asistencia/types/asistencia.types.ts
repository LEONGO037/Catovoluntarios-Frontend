/** Tipos del módulo M06 — Asistencia, Pasajes y Portal del Catovoluntario (P-16, P-17, P-18). */

export type EstadoAsistencia =
  | 'REGISTRADO'
  | 'APROBADO_CATOLIDER'
  | 'OBSERVADO_CATOLIDER'
  | 'CONCILIADO_PASTORAL';

export type TipoActividad = 'PRESENCIAL' | 'NO_PRESENCIAL' | 'EMERGENTE';

export type EstadoPago = 'PENDIENTE_FIRMA' | 'FIRMADO_RECIBI_CONFORME' | 'DESEMBOLSADO';

export interface RegistroAsistencia {
  id: number;
  asignacionId: number;
  proyecto: string | null;
  fecha: string;
  horaIngreso: string;
  horaSalida: string;
  horas: number;
  tareas: string;
  tipoActividad: TipoActividad;
  generaPasaje: boolean;
  actividadEmergente: { id: number; nombre: string } | null;
  estado: EstadoAsistencia;
  observaciones: string | null;
  fechaAprobacion: string | null;
}

export interface RegistroConVoluntario extends RegistroAsistencia {
  voluntario: { id: number; nombre: string; ci?: string; carrera: string };
}

export interface ProyectoAsistencia {
  id: number;
  nombre: string;
  zona: string;
  tarifaPasaje: number;
  pendientesAprobacion: number;
}

export interface VoluntarioAsistencia {
  asignacionId: number;
  usuarioId: number;
  nombre: string;
  ci?: string;
  celular?: string;
  carrera: string;
  habilitadoCampo: boolean;
  horasMes: number;
  diasPresencialesMes: number;
  horasSemestre: number;
  pendientes: number;
}

export interface AsistenciaProyectoResponse {
  proyecto: { id: number; nombre: string; tarifaPasaje: number; supervisor: string };
  mes: number;
  anio: number;
  conciliado: boolean;
  conciliacion: { fecha: string; reporteUrl: string | null; totalDias: number; montoTotal: number } | null;
  kpis: {
    totalRegistros: number;
    pendientes: number;
    aprobados: number;
    observados: number;
    horasPresenciales: number;
    horasNoPresenciales: number;
  };
  voluntarios: VoluntarioAsistencia[];
  registros: RegistroConVoluntario[];
  soloLectura?: boolean;
}

export interface FilaPlanillaMacro {
  asignacionId: number;
  voluntarioId: number;
  nombre: string;
  ci: string;
  carrera: string;
  celular: string;
  condicion: string;
  dias: number;
  fechas: string[];
  horasPresenciales: number;
  horasNoPresenciales: number;
  tarifa: number;
  monto: number;
  estadoPago: EstadoPago | null;
}

export interface PlanillaMacroResponse {
  proyecto: {
    id: number;
    nombre: string;
    zona: string;
    direccion: string;
    supervisor: string;
    catolider: string | null;
    tarifaPasaje: number;
  };
  mes: number;
  anio: number;
  mesNombre: string;
  estado: 'CONCILIADO' | 'PRELIMINAR';
  conciliacion: { id: number; fecha: string; reporteUrl: string | null } | null;
  pendientesRevision: number;
  filas: FilaPlanillaMacro[];
  totales: { voluntarios: number; dias: number; horasPresenciales: number; monto: number; montoEnLetras: string };
}

export interface ResumenPasajesProyecto {
  proyectoId: number;
  nombre: string;
  tarifaPasaje: number;
  voluntarios: number;
  dias: number;
  monto: number;
  pendientesRevision: number;
  conciliado: boolean;
}

export interface ResumenPasajesResponse {
  mes: number;
  anio: number;
  mesNombre: string;
  proyectos: ResumenPasajesProyecto[];
  totales: { dias: number; monto: number; proyectosConciliados: number };
}

export interface MiPasajeFila {
  asignacionId: number;
  proyectoId: number | null;
  proyecto: string;
  semestre: string;
  mes: number;
  anio: number;
  mesNombre: string;
  dias: number;
  tarifa: number;
  monto: number;
  estado: EstadoPago | 'EN_REVISION';
}

export interface MisPasajesResponse {
  filas: MiPasajeFila[];
  totales: { dias: number; monto: number };
}

export interface ActividadEmergente {
  id: number;
  nombre: string;
  descripcion: string | null;
  lugar: string | null;
  fecha: string;
  horaInicio: string;
  horaFin: string;
  horasOtorgadas: number;
  generaPasaje: boolean;
  cupoMaximo: number | null;
  activa: boolean;
  semestre: string;
  participantes: number;
  miParticipacion: EstadoAsistencia | null;
}

export interface MensajeResponse {
  message: string;
}

export const MESES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];

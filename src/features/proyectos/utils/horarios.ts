import type {
  DiaSemanaProyecto,
  HorarioProyecto,
  ModalidadAsistencia,
} from '../types/proyectos.types';

export const DIAS_SEMANA_PROYECTO: { valor: DiaSemanaProyecto; etiqueta: string; corto: string }[] = [
  { valor: 'LUNES', etiqueta: 'Lunes', corto: 'Lun' },
  { valor: 'MARTES', etiqueta: 'Martes', corto: 'Mar' },
  { valor: 'MIERCOLES', etiqueta: 'Miércoles', corto: 'Mié' },
  { valor: 'JUEVES', etiqueta: 'Jueves', corto: 'Jue' },
  { valor: 'VIERNES', etiqueta: 'Viernes', corto: 'Vie' },
  { valor: 'SABADO', etiqueta: 'Sábado', corto: 'Sáb' },
  { valor: 'DOMINGO', etiqueta: 'Domingo', corto: 'Dom' },
];

export const MODALIDAD_ASISTENCIA_INFO: Record<
  ModalidadAsistencia,
  { etiqueta: string; descripcion: string; badgeClass: string }
> = {
  DIGITAL: {
    etiqueta: 'Digital',
    descripcion: 'Registro digital en plataforma web',
    badgeClass: 'bg-sky-50 text-sky-800 border-sky-200',
  },
  MANUAL: {
    etiqueta: 'En papel',
    descripcion: 'Registro manual en planilla física',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
  },
};

export function getDiaEtiqueta(dia: DiaSemanaProyecto, corto = false): string {
  const found = DIAS_SEMANA_PROYECTO.find((d) => d.valor === dia);
  if (!found) return dia;
  return corto ? found.corto : found.etiqueta;
}

export function formatHorarioProyecto(h: HorarioProyecto, corto = false): string {
  return `${getDiaEtiqueta(h.dia, corto)} ${h.horaInicio}-${h.horaFin}`;
}

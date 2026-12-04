/** Datos de prueba de M03 (respuestas simuladas de la API; no se usa el backend real). */
import type {
  CatoliderActivo,
  CitaVista,
  DisponibilidadSemanal,
  FranjaDisponible,
  PostulanteAsignable,
} from '../../../src/features/entrevistas/types/entrevistas.types';

export const CATOLIDERES: CatoliderActivo[] = [
  { userId: 2, nombreCompleto: 'Ana Quispe' },
  { userId: 3, nombreCompleto: 'Bruno Mamani' },
];

export function crearFranja(parcial: Partial<FranjaDisponible> = {}): FranjaDisponible {
  return {
    inicio: '2026-11-23T16:00:00.000Z',
    hora: '12:00',
    capacidad: 2,
    ocupadas: 0,
    libres: 2,
    pasada: false,
    disponible: true,
    entrevistadoresOcupados: [],
    ...parcial,
  };
}

/** Lunes 23/11 con cuatro bloques: libre, parcial (Ana ocupada), lleno y pasado. */
export function crearDisponibilidad(parcial: Partial<DisponibilidadSemanal> = {}): DisponibilidadSemanal {
  return {
    gestion: '2/2026',
    catolideres: CATOLIDERES,
    semanaInicio: '2026-11-23',
    horaInicio: '12:00',
    horaFin: '14:00',
    duracionMinutos: 30,
    zonaHoraria: '-04:00',
    dias: [
      {
        fecha: '2026-11-23',
        diaIso: 1,
        franjas: [
          crearFranja({ inicio: '2026-11-23T16:00:00.000Z', hora: '12:00' }),
          crearFranja({
            inicio: '2026-11-23T16:30:00.000Z',
            hora: '12:30',
            ocupadas: 1,
            libres: 1,
            entrevistadoresOcupados: [{ catoliderId: 2, nombreCompleto: 'Ana Quispe', estado: 'PROGRAMADA' }],
          }),
          crearFranja({
            inicio: '2026-11-23T17:00:00.000Z',
            hora: '13:00',
            ocupadas: 2,
            libres: 0,
            disponible: false,
            entrevistadoresOcupados: [
              { catoliderId: 2, nombreCompleto: 'Ana Quispe', estado: 'PROGRAMADA' },
              { catoliderId: 3, nombreCompleto: 'Bruno Mamani', estado: 'ASISTIO' },
            ],
          }),
          crearFranja({ inicio: '2026-11-23T17:30:00.000Z', hora: '13:30', pasada: true, disponible: false }),
        ],
      },
    ],
    ...parcial,
  };
}

export function crearCita(parcial: Partial<CitaVista> = {}): CitaVista {
  return {
    id: 7,
    fechaHora: '2026-11-23T16:00:00.000Z',
    fecha: '2026-11-23',
    hora: '12:00',
    estado: 'PROGRAMADA',
    catoliderId: 2,
    catoliderNombre: 'Ana Quispe',
    postulante: {
      postulacionId: 10,
      codigoPostulacion: 'POST-0010',
      nombreCompleto: 'Carla Flores',
      ci: '1000004',
      carrera: 'Medicina',
      edad: 21,
      gestion: '2/2026',
    },
    fichaRegistrada: false,
    fichaFinalizada: false,
    dictamen: null,
    proyectoSugeridoId: null,
    proyectoSugeridoNombre: null,
    puedeGestionar: true,
    puedeEntrevistar: false,
    puedeEditarFicha: true,
    ...parcial,
  };
}

export function crearAsignable(parcial: Partial<PostulanteAsignable> = {}): PostulanteAsignable {
  return {
    postulacionId: 10,
    codigoPostulacion: 'POST-0010',
    nombreCompleto: 'Carla Flores',
    ci: '1000004',
    carrera: 'Medicina',
    edad: 21,
    gestion: '2/2026',
    estadoCitaPrevia: null,
    entrevistaId: null,
    ...parcial,
  };
}

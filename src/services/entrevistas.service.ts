import { apiClient } from './api.client';
import type {
  CitaVista,
  CitasDelDia,
  DetalleEntrevista,
  DisponibilidadSemanal,
  EstadoMarcadoRapido,
  FinalizarFichaPayload,
  MiEntrevista,
  PostulanteAsignable,
  ProyectoReceptorOpcion,
  RegistrarFichaPayload,
} from '../features/entrevistas/types/entrevistas.types';

/** Arma `?a=1&b=2` omitiendo los valores vacíos. `semestre` es la gestión del Sidebar. */
function consulta(params: Record<string, string | undefined>): string {
  const definidos = Object.entries(params).filter((p): p is [string, string] => Boolean(p[1]?.trim()));
  return definidos.length > 0 ? `?${new URLSearchParams(definidos)}` : '';
}

/** M03 — P-07 y P-08. */
export const entrevistasApi = {
  disponibilidad(semana?: string, semestre?: string): Promise<DisponibilidadSemanal> {
    return apiClient.get(`/entrevistas/disponibilidad${consulta({ semana, semestre })}`);
  },

  postulantesAsignables(semestre?: string): Promise<PostulanteAsignable[]> {
    return apiClient.get(`/entrevistas/postulantes-asignables${consulta({ semestre })}`);
  },

  /**
   * Agenda una cita: solo fecha, hora y postulante. El entrevistador se asigna
   * después, cuando alguien pulsa "Entrevistar". El Postulante solo envía `fechaHora`.
   */
  agendar(fechaHora: string, opciones: { postulacionId?: number; semestre?: string } = {}): Promise<CitaVista> {
    const { postulacionId, semestre } = opciones;
    return apiClient.post(`/entrevistas/agendar${consulta({ semestre })}`, { fechaHora, postulacionId });
  },

  miEntrevista(): Promise<MiEntrevista> {
    return apiClient.get('/entrevistas/mi-entrevista');
  },

  citasDelDia(fecha: string, semestre?: string): Promise<CitasDelDia> {
    return apiClient.get(`/entrevistas${consulta({ fecha, semestre })}`);
  },

  cambiarEstado(id: number, estado: EstadoMarcadoRapido): Promise<CitaVista> {
    return apiClient.patch(`/entrevistas/${id}/estado`, { estado });
  },

  reprogramar(id: number, fechaHora: string): Promise<CitaVista> {
    return apiClient.patch(`/entrevistas/${id}/reprogramar`, { fechaHora });
  },

  /** Citas por entrevistar y entrevistadas de la gestión. También lo usa Ubicación (P-14). */
  listarFichas(semestre?: string, buscar?: string): Promise<CitaVista[]> {
    return apiClient.get(`/entrevistas/fichas${consulta({ semestre, buscar })}`);
  },

  detalle(id: number): Promise<DetalleEntrevista> {
    return apiClient.get(`/entrevistas/${id}`);
  },

  /** Botón "Entrevistar": asigna al usuario actual como entrevistador. */
  entrevistar(id: number): Promise<DetalleEntrevista> {
    return apiClient.post(`/entrevistas/${id}/entrevistar`);
  },

  /** "Guardar borrador" de la ficha. */
  registrarFicha(id: number, datos: RegistrarFichaPayload): Promise<DetalleEntrevista> {
    return apiClient.post(`/entrevistas/${id}/ficha`, datos);
  },

  /** "Finalizar Entrevista": la ficha queda bloqueada. */
  finalizarFicha(id: number, datos: FinalizarFichaPayload): Promise<DetalleEntrevista> {
    return apiClient.post(`/entrevistas/${id}/finalizar`, datos);
  },

  /** Proyectos Receptores activos de la gestión (selector "Proyecto Sugerido"). */
  proyectosReceptores(semestre?: string): Promise<ProyectoReceptorOpcion[]> {
    return apiClient.get(`/entrevistas/proyectos-receptores${consulta({ semestre })}`);
  },
};

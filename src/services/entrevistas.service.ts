import { apiClient } from './api.client';
import type {
  CitaVista,
  CitasDelDia,
  DetalleEntrevista,
  DisponibilidadSemanal,
  EstadoMarcadoRapido,
  MiEntrevista,
  PostulanteAsignable,
  ProyectoReceptorOpcion,
  RegistrarFichaPayload,
} from '../features/entrevistas/types/entrevistas.types';

/** Arma `?a=1&b=2` omitiendo los valores vacíos. `semestre` es la gestión del Sidebar. */
function consulta(params: Record<string, string | undefined>): string {
  const definidos = Object.entries(params).filter((p): p is [string, string] => Boolean(p[1]));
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

  /** Postulante: solo `fechaHora`. Personal: además `postulacionId` y, opcionalmente, `catoliderId`. */
  agendar(
    fechaHora: string,
    opciones: { postulacionId?: number; catoliderId?: number; semestre?: string } = {},
  ): Promise<CitaVista> {
    const { postulacionId, catoliderId, semestre } = opciones;
    return apiClient.post(`/entrevistas/agendar${consulta({ semestre })}`, { fechaHora, postulacionId, catoliderId });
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

  listarFichas(semestre?: string): Promise<CitaVista[]> {
    return apiClient.get(`/entrevistas/fichas${consulta({ semestre })}`);
  },

  detalle(id: number): Promise<DetalleEntrevista> {
    return apiClient.get(`/entrevistas/${id}`);
  },

  registrarFicha(id: number, datos: RegistrarFichaPayload): Promise<DetalleEntrevista> {
    return apiClient.post(`/entrevistas/${id}/ficha`, datos);
  },

  /** ⚠ TEMPORAL: reemplazar por GET /api/proyectos de M05 (Kael Lopez) al integrar. */
  proyectosReceptores(): Promise<ProyectoReceptorOpcion[]> {
    return apiClient.get('/simulados-m03/proyectos-receptores');
  },
};

import { apiClient } from './api.client';

export interface GestionSemestre {
  id: number;
  codigo: string;
  nombre: string;
  fechaInicio: string;
  fechaFin: string;
  fechaInicioConvocatoria: string | null;
  fechaFinConvocatoria: string | null;
  convocatoriaActiva: boolean;
  activo: boolean;
  ubicacionFinalizada: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface GestionesOpcionesResponse {
  opciones: string[];
  activa: string;
  ubicacionFinalizada?: boolean;
  ubicacionFinalizadaPorCodigo?: Record<string, boolean>;
}

export interface ConvocatoriaActual {
  abierta: boolean;
  codigo: string | null;
  nombre: string | null;
  fechaInicioConvocatoria: string | null;
  fechaFinConvocatoria: string | null;
  mensaje: string;
}

export interface CreateGestionPayload {
  codigo: string;
  nombre: string;
  fechaInicio: string;
  fechaFin: string;
  fechaInicioConvocatoria?: string | null;
  fechaFinConvocatoria?: string | null;
  convocatoriaActiva?: boolean;
  activo?: boolean;
}

export interface UpdateGestionPayload {
  nombre?: string;
  fechaInicio?: string;
  fechaFin?: string;
  fechaInicioConvocatoria?: string | null;
  fechaFinConvocatoria?: string | null;
  convocatoriaActiva?: boolean;
  activo?: boolean;
  ubicacionFinalizada?: boolean;
}

export const gestionesService = {
  listar(): Promise<GestionSemestre[]> {
    return apiClient.get('/gestiones');
  },

  obtenerOpciones(): Promise<GestionesOpcionesResponse> {
    return apiClient.get('/gestiones/opciones');
  },

  obtenerActiva(): Promise<GestionSemestre | null> {
    return apiClient.get('/gestiones/activa');
  },

  obtenerConvocatoriaActual(): Promise<ConvocatoriaActual> {
    return apiClient.get('/gestiones/convocatoria-actual');
  },

  crear(payload: CreateGestionPayload): Promise<GestionSemestre> {
    return apiClient.post('/gestiones', payload);
  },

  actualizar(id: number, payload: UpdateGestionPayload): Promise<GestionSemestre> {
    return apiClient.patch(`/gestiones/${id}`, payload);
  },

  activar(id: number): Promise<GestionSemestre> {
    return apiClient.patch(`/gestiones/${id}/activar`);
  },

  finalizarUbicacion(id: number): Promise<GestionSemestre> {
    return apiClient.post(`/gestiones/${id}/finalizar-ubicacion`);
  },

  reabrirUbicacion(id: number): Promise<GestionSemestre> {
    return apiClient.post(`/gestiones/${id}/reabrir-ubicacion`);
  },

  cerrarConvocatoria(id: number): Promise<GestionSemestre> {
    return apiClient.post(`/gestiones/${id}/cerrar-convocatoria`);
  },

  reabrirConvocatoria(id: number): Promise<GestionSemestre> {
    return apiClient.post(`/gestiones/${id}/reabrir-convocatoria`);
  },
};

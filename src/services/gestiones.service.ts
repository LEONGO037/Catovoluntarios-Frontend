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
  createdAt?: string;
  updatedAt?: string;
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
}

export const gestionesService = {
  listar(): Promise<GestionSemestre[]> {
    return apiClient.get('/gestiones');
  },

  obtenerOpciones(): Promise<{ opciones: string[]; activa: string }> {
    return apiClient.get('/gestiones/opciones');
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
};

import { apiClient } from '../../../services/api.client';

/** Tarjeta pública de un proyecto receptor (sin datos de contacto). */
export interface ProyectoPublico {
  id: number;
  nombre: string;
  institucion: string | null;
  zona: string | null;
  poblacion: string | null;
  actividades: string | null;
  pasajePorDia: number;
  cuposDisponibles: number;
  convenioVigente: boolean;
}

export interface ProyectosPublicosResponse {
  semestre: string;
  proyectos: ProyectoPublico[];
}

export const proyectosPublicosService = {
  /** Endpoint público: proyectos activos de la gestión activa. */
  async listar(): Promise<ProyectosPublicosResponse> {
    return await apiClient.get<ProyectosPublicosResponse>('/proyectos/publicos');
  },
};

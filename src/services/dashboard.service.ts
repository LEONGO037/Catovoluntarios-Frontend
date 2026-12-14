import { apiClient } from './api.client';

export interface DashboardKpiItem {
  value: number;
  label: string;
  tendencia: string;
  descripcion: string;
}

export interface DashboardMetricsResponse {
  semestre: string;
  /** Mes de las horas, p. ej. "Diciembre 2026". */
  periodo?: string;
  kpis: {
    totalPostulantes: DashboardKpiItem;
    voluntariosActivos: DashboardKpiItem;
    polizasValidadas: DashboardKpiItem;
    horasTotalesMes: DashboardKpiItem;
  };
}

export interface ProyectoCupoItem {
  id: number;
  nombre: string;
  cupoMaximo: number;
  cupoOcupado: number;
  porcentaje: number;
  poblacion: string;
  montoPasajeFijo: number;
  color: string;
}

export interface CuposProyectosResponse {
  semestre: string;
  totalCupos: number;
  totalOcupados: number;
  porcentajeGlobal: number;
  proyectos: ProyectoCupoItem[];
}

export interface SemaforoDistribucionItem {
  count: number;
  porcentaje: number;
  label: string;
}

export interface SemaforoOperativoResponse {
  mes: string;
  totalEvaluados: number;
  distribucion: {
    morado: SemaforoDistribucionItem;
    verde: SemaforoDistribucionItem;
    amarillo: SemaforoDistribucionItem;
    rojo: SemaforoDistribucionItem;
  };
}

export interface NotificacionUrgente {
  id: string;
  tipo: string;
  prioridad: 'ALTA' | 'MEDIA' | 'INFORMATIVA';
  titulo: string;
  descripcion: string;
  accion: string;
  /** Ruta donde se resuelve la alerta (la define el backend). */
  enlace?: string;
  tiempo: string;
}

/** Arma "?a=1&b=2" omitiendo los valores vacíos; el backend usa la gestión activa y el mes en curso por defecto. */
function query(params: Record<string, string | number | undefined>): string {
  const q = new URLSearchParams();
  for (const [clave, valor] of Object.entries(params)) {
    if (valor !== undefined && valor !== '') q.set(clave, String(valor));
  }
  const texto = q.toString();
  return texto ? `?${texto}` : '';
}

export const dashboardService = {
  async getMetrics(semestre?: string, mes?: number, anio?: number): Promise<DashboardMetricsResponse> {
    return await apiClient.get<DashboardMetricsResponse>(`/dashboard/metrics${query({ semestre, mes, anio })}`);
  },

  async getCuposProyectos(semestre?: string): Promise<CuposProyectosResponse> {
    return await apiClient.get<CuposProyectosResponse>(`/dashboard/cupos-proyectos${query({ semestre })}`);
  },

  /** mes: 1–12. */
  async getSemaforoOperativo(mes?: number, anio?: number): Promise<SemaforoOperativoResponse> {
    return await apiClient.get<SemaforoOperativoResponse>(`/dashboard/semaforo-operativo${query({ mes, anio })}`);
  },

  async getNotificaciones(): Promise<NotificacionUrgente[]> {
    return await apiClient.get<NotificacionUrgente[]>('/dashboard/notificaciones-urgentes');
  },
};

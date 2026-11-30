import { apiClient } from './api.client';
import type {
  ActividadEmergente,
  AsistenciaProyectoResponse,
  EstadoPago,
  MensajeResponse,
  MisPasajesResponse,
  PlanillaMacroResponse,
  ProyectoAsistencia,
  RegistroAsistencia,
  ResumenPasajesResponse,
} from '../features/asistencia/types/asistencia.types';

/** Filtro de mes y gestión (semestre) que comparten las vistas del módulo M06. */
export interface FiltroMes {
  mes: number;
  anio: number;
  semestre?: string;
}

function query(params: Record<string, string | number | undefined>): string {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== '') qs.append(k, String(v));
  });
  const s = qs.toString();
  return s ? `?${s}` : '';
}

/**
 * Descarga un archivo binario (Excel) del backend con el token de sesión y lo guarda en el equipo.
 * api.client solo maneja JSON, por eso se usa fetch directamente con la misma URL base.
 */
async function descargar(ruta: string, nombrePorDefecto: string): Promise<void> {
  const token = localStorage.getItem('catovoluntarios_token');
  const resp = await fetch(`${apiClient.baseUrl}${ruta}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!resp.ok) {
    let mensaje = `No se pudo descargar el archivo (${resp.status})`;
    try {
      const json = (await resp.json()) as { message?: string | string[] };
      if (json.message) mensaje = Array.isArray(json.message) ? json.message.join(', ') : json.message;
    } catch {
      // cuerpo no JSON
    }
    throw new Error(mensaje);
  }
  const disposition = resp.headers.get('Content-Disposition') ?? '';
  const nombre = /filename="([^"]+)"/.exec(disposition)?.[1] ?? nombrePorDefecto;
  const blob = await resp.blob();
  const url = URL.createObjectURL(blob);
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = nombre;
  document.body.appendChild(enlace);
  enlace.click();
  enlace.remove();
  URL.revokeObjectURL(url);
}

export const asistenciaApi = {
  // P-16 · Catolíder / Admin
  proyectos(): Promise<ProyectoAsistencia[]> {
    return apiClient.get<ProyectoAsistencia[]>('/asistencia/proyectos');
  },
  registrosProyecto(proyectoId: number, f: FiltroMes): Promise<AsistenciaProyectoResponse> {
    return apiClient.get<AsistenciaProyectoResponse>(
      `/asistencia/proyecto${query({ proyectoId, mes: f.mes, anio: f.anio, semestre: f.semestre })}`,
    );
  },
  aprobar(id: number, aprobado: boolean, observaciones?: string): Promise<MensajeResponse> {
    return apiClient.patch<MensajeResponse>(`/asistencia/${id}/aprobar`, { aprobado, observaciones });
  },

  // P-16 · Encargado del Proyecto Receptor (solo lectura)
  receptor(f: FiltroMes): Promise<AsistenciaProyectoResponse> {
    return apiClient.get<AsistenciaProyectoResponse>(
      `/asistencia/receptor${query({ mes: f.mes, anio: f.anio, semestre: f.semestre })}`,
    );
  },

  // P-16 · Conciliación mensual (Admin)
  conciliar(proyectoId: number, mes: number, anio: number, reporte: File | null, observaciones?: string): Promise<MensajeResponse> {
    const datos = new FormData();
    datos.append('proyectoId', String(proyectoId));
    datos.append('mes', String(mes));
    datos.append('anio', String(anio));
    if (observaciones) datos.append('observaciones', observaciones);
    if (reporte) datos.append('reporte', reporte);
    return apiClient.upload<MensajeResponse>('/asistencia/conciliar', datos);
  },

  // P-17 · Planillas de pasajes (Admin)
  resumenPasajes(f: FiltroMes): Promise<ResumenPasajesResponse> {
    return apiClient.get<ResumenPasajesResponse>(`/pasajes/resumen${query({ mes: f.mes, anio: f.anio, semestre: f.semestre })}`);
  },
  planillaMacro(proyectoId: number, f: FiltroMes): Promise<PlanillaMacroResponse> {
    return apiClient.get<PlanillaMacroResponse>(
      `/pasajes/planilla-macro${query({ proyectoId, mes: f.mes, anio: f.anio, semestre: f.semestre })}`,
    );
  },
  estadoPago(proyectoId: number, mes: number, anio: number, estado: EstadoPago, asignacionIds?: number[]): Promise<MensajeResponse> {
    return apiClient.patch<MensajeResponse>('/pasajes/estado-pago', { proyectoId, mes, anio, estado, asignacionIds });
  },
  descargarPlanillaMacro(proyectoId: number, f: FiltroMes): Promise<void> {
    return descargar(
      `/pasajes/planilla-macro/excel${query({ proyectoId, mes: f.mes, anio: f.anio, semestre: f.semestre })}`,
      'Planilla_Pasajes.xlsx',
    );
  },
  descargarPlanillaIndividual(voluntarioId: number, proyectoId: number, f: FiltroMes): Promise<void> {
    return descargar(
      `/pasajes/planilla-individual/${voluntarioId}/excel${query({ proyectoId, mes: f.mes, anio: f.anio, semestre: f.semestre })}`,
      'Recibi_Conforme.xlsx',
    );
  },

  // P-18 · Portal del Catovoluntario (solo datos propios)
  misRegistros(f: Partial<FiltroMes>): Promise<RegistroAsistencia[]> {
    return apiClient.get<RegistroAsistencia[]>(`/asistencia/mis-registros${query({ mes: f.mes, anio: f.anio, semestre: f.semestre })}`);
  },
  misPasajes(semestre?: string): Promise<MisPasajesResponse> {
    return apiClient.get<MisPasajesResponse>(`/portal-voluntario/mis-pasajes${query({ semestre })}`);
  },
  descargarMiPlanilla(mes: number, anio: number, semestre?: string): Promise<void> {
    return descargar(`/portal-voluntario/mi-planilla/excel${query({ mes, anio, semestre })}`, 'Mi_Planilla_Pasajes.xlsx');
  },
  actividadesEmergentes(): Promise<ActividadEmergente[]> {
    return apiClient.get<ActividadEmergente[]>('/portal-voluntario/actividades-emergentes');
  },
  participarEmergente(actividadId: number): Promise<MensajeResponse> {
    return apiClient.post<MensajeResponse>('/portal-voluntario/actividades-emergentes', { actividadId });
  },
};

/** Convierte cualquier error capturado en un mensaje legible para la interfaz. */
export function mensajeDeError(err: unknown, porDefecto: string): string {
  return err instanceof Error && err.message ? err.message : porDefecto;
}

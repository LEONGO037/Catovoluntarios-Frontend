import { apiClient } from '../../../services/api.client';
import type {
  ReporteProyectoResponse,
  BaseMadreResponse,
  RankingResponse,
  FeedbackInstitucion,
  PlantillaCertificado,
  ColorSemaforo,
  VoluntarioBaseMadre,
  CertificadoFundacionItem,
  CertificadoLote,
} from '../types/semaforo.types';

export interface GuardarReporteDTO {
  idAsignacion: number;
  mes: string;
  anio?: number;
  colorSemaforo: ColorSemaforo;
  observacionesDesempeno: string;
  notificarAbandono?: boolean;
}

export interface GuardarPremioDTO {
  idUsuario: number;
  semestre: string;
  proyectoId?: number;
  nombrePremio: string;
  categoria?: string;
  descripcion: string;
  puesto?: number;
}

class SemaforosService {
  private mesActual(): string {
    const nombre = new Date().toLocaleDateString('es-BO', { month: 'long' });
    return nombre.charAt(0).toUpperCase() + nombre.slice(1);
  }

  async obtenerReportesProyecto(
    proyectoId: number = 1,
    mes: string = this.mesActual(),
    anio: number = new Date().getFullYear(),
    semestre?: string,
  ): Promise<ReporteProyectoResponse> {
    return await apiClient.get<ReporteProyectoResponse>(
      `/semaforos/proyecto/${proyectoId}?mes=${encodeURIComponent(mes)}&anio=${anio}` + (semestre ? '&semestre=' + encodeURIComponent(semestre) : ''),
    );
  }

  async guardarReporteSemaforo(dto: GuardarReporteDTO) {
    return await apiClient.post('/semaforos/reporte-mensual', dto);
  }

  async obtenerBaseMadre(filtros: {
    busqueda?: string;
    nivel?: string;
    carrera?: string;
    semestre?: string;
    estado?: string;
  }): Promise<BaseMadreResponse> {
    const params = new URLSearchParams();
    if (filtros.busqueda) params.append('busqueda', filtros.busqueda);
    if (filtros.nivel) params.append('nivel', filtros.nivel);
    if (filtros.carrera) params.append('carrera', filtros.carrera);
    if (filtros.semestre) params.append('semestre', filtros.semestre);
    if (filtros.estado) params.append('estado', filtros.estado);

    const qs = params.toString();
    const endpoint = qs ? `/base-madre?${qs}` : '/base-madre';
    return await apiClient.get<BaseMadreResponse>(endpoint);
  }

  /** RF-21: guarda horas validadas y nivel de cada voluntario (solo Administración Pastoral). */
  async recalcularNiveles(): Promise<ResultadoRecalculoNiveles> {
    return await apiClient.post<ResultadoRecalculoNiveles>('/base-madre/recalcular-niveles', {});
  }

  async crearPremio(dto: GuardarPremioDTO) {
    return await apiClient.post('/base-madre/premios', dto);
  }

  async obtenerRankingDestacados(semestre?: string): Promise<RankingResponse> {
    const qs = semestre ? `?semestre=${encodeURIComponent(semestre)}` : '';
    return await apiClient.get<RankingResponse>(`/base-madre/ranking${qs}`);
  }

  async obtenerFeedbackProyecto(
    proyectoId: number,
    semestre?: string,
  ): Promise<FeedbackInstitucion> {
    const qs = semestre ? `?semestre=${encodeURIComponent(semestre)}` : '';
    return await apiClient.get<FeedbackInstitucion>(
      `/proyectos/${proyectoId}/feedback-semestral${qs}`,
    );
  }

  async guardarFeedbackProyecto(feedback: FeedbackInstitucion) {
    return await apiClient.post('/proyectos/feedback-semestral', feedback);
  }

  async generarPlantillaCertificado(
    usuarioId: number,
    semestre?: string,
    proyectoId?: number,
  ): Promise<PlantillaCertificado> {
    const qs = new URLSearchParams();
    if (semestre) qs.set('semestre', semestre);
    if (proyectoId) qs.set('proyectoId', String(proyectoId));
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return await apiClient.get<PlantillaCertificado>(
      `/certificados/plantilla-datos/${usuarioId}${suffix}`,
    );
  }

  async obtenerCertificadosLote(
    proyectoId?: number,
    semestre?: string,
  ): Promise<CertificadoLote[]> {
    const qs = new URLSearchParams();
    if (proyectoId) qs.append('proyectoId', String(proyectoId));
    if (semestre) qs.append('semestre', semestre);
    const query = qs.toString() ? `?${qs.toString()}` : '';
    return await apiClient.get<CertificadoLote[]>(`/certificados/lote${query}`);
  }

  // ==========================================
  // Certificados de Fundación (Instituciones)
  // ==========================================

  async subirCertificadoFundacion(formData: FormData): Promise<CertificadoFundacionItem> {
    return await apiClient.upload<CertificadoFundacionItem>('/certificados/fundacion/upload', formData);
  }

  async obtenerMiProyectoCertificadosFundacion(
    semestre?: string,
    proyectoId?: number,
  ): Promise<{
    semestre: string;
    proyecto: { id: number; nombreProyecto: string; institucionMatriz: string; semestre: string } | null;
    proyectosDisponibles: Array<{ id: number; nombreProyecto: string; institucionMatriz: string; semestre: string }>;
    voluntarios: Array<{
      asignacionId: number;
      usuarioId: number;
      nombreCompleto: string;
      ci: string;
      carrera: string;
      horasCumplidas: number;
      certificado: CertificadoFundacionItem | null;
    }>;
  }> {
    const params = new URLSearchParams();
    if (semestre) params.append('semestre', semestre);
    if (proyectoId) params.append('proyectoId', String(proyectoId));
    const qs = params.toString() ? `?${params.toString()}` : '';
    return await apiClient.get(`/certificados/fundacion/mi-proyecto${qs}`);
  }

  async obtenerCertificadosFundacionPorProyecto(
    proyectoId: number,
    semestre?: string,
  ): Promise<CertificadoFundacionItem[]> {
    const qs = semestre ? `?semestre=${encodeURIComponent(semestre)}` : '';
    return await apiClient.get<CertificadoFundacionItem[]>(
      `/certificados/fundacion/proyecto/${proyectoId}${qs}`,
    );
  }

  async obtenerCertificadosFundacionPorUsuario(
    usuarioId: number,
    semestre?: string,
  ): Promise<CertificadoFundacionItem[]> {
    const qs = semestre ? `?semestre=${encodeURIComponent(semestre)}` : '';
    return await apiClient.get<CertificadoFundacionItem[]>(
      `/certificados/fundacion/usuario/${usuarioId}${qs}`,
    );
  }

  async listarTodosCertificadosFundacion(
    semestre?: string,
    proyectoId?: number,
  ): Promise<CertificadoFundacionItem[]> {
    const params = new URLSearchParams();
    if (semestre) params.append('semestre', semestre);
    if (proyectoId) params.append('proyectoId', String(proyectoId));
    const qs = params.toString() ? `?${params.toString()}` : '';
    return await apiClient.get<CertificadoFundacionItem[]>(`/certificados/fundacion${qs}`);
  }

  async eliminarCertificadoFundacion(id: number): Promise<{ success: boolean; message: string }> {
    return await apiClient.delete<{ success: boolean; message: string }>(`/certificados/fundacion/${id}`);
  }

  exportarBaseMadreCSV(voluntarios: VoluntarioBaseMadre[]) {
    const headers = [
      'Carnet CI',
      'Nombres',
      'Primer Apellido',
      'Segundo Apellido',
      'Carrera',
      'Email',
      'Teléfono',
      'Semestres Activos',
      'Proyecto Reciente',
      'Horas Históricas',
      'Nivel Calculado',
      'Total Premios',
      'Estado',
    ];

    const rows = voluntarios.map((v) => [
      `"${v.ci}"`,
      `"${v.nombres}"`,
      `"${v.primerApellido}"`,
      `"${v.segundoApellido || ''}"`,
      `"${v.carrera}"`,
      `"${v.email}"`,
      `"${v.telefono || ''}"`,
      `"${v.semestresActivos}"`,
      `"${v.proyectoReciente}"`,
      v.horasTotalesHistoricas,
      `"${v.nivelCalculado}"`,
      v.totalPremios,
      `"${v.estado}"`,
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Base_Madre_Catovoluntarios_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}

export const semaforosService = new SemaforosService();

export interface ResultadoRecalculoNiveles {
  voluntarios: number;
  actualizados: number;
  nuevos: number;
  cambiosNivel: number;
  omitidosSinFechaNacimiento: number;
}

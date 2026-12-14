import { apiClient } from '../../../services/api.client';
import type { GuardarPremioDTO, GuardarReporteDTO } from './semaforos.service';

export interface Solicitud {
  id: number;
  usuarioId: number;
  semestre: string;
  proyectoId: number;
  proyectoNombre: string;
  estado: 'SOLICITADO' | 'EMITIDO';
  nombreCompleto?: string;
}
interface CertificadoCentro {
  id: number;
  semestre: string;
  proyectoNombre: string;
  nombreArchivo: string;
  urlPdf: string;
}
interface Certificados {
  semestreActivo: string;
  proyectoSolicitud: string | null;
  oficiales: Solicitud[];
  centros: CertificadoCentro[];
}
export interface DatosInforme {
  proyectoId: number;
  semestre: string;
  estado?: 'BORRADOR' | 'ENVIADO';
  voluntariosRecibidos: number;
  voluntariosCulminados: number;
  calificacionGrupo?: number | null;
  calificacionCatolider?: number | null;
  solicitaContinuidadConvenio: boolean;
  cuposSolicitadosProximoSemestre?: number | null;
  justificacionContinuidad?: string | null;
  bloque4ObservacionesSugerenciasLibres: string;
  nombreResponsableLlenado?: string;
  cargoResponsable?: string | null;
  documentoRespaldoUrl?: string | null;
}
export interface CandidatoPostulacionPremio {
  posicion: number;
  idUsuario: number;
  nombreCompleto: string;
  ci: string;
  carrera: string;
  proyectoId: number;
  proyecto: string;
  horasSemestre: number;
  score: number;
  elegiblePremio?: boolean;
  evaluacionesCount: number;
  postulado: boolean;
  estadoPostulacion: 'POSTULADO' | 'OTORGADO' | 'NO_OTORGADO' | null;
  observacionDecision: string | null;
  postuladoPorNombre: string | null;
  premios: string[];
  historial: Array<{
    mes: string;
    anio: number;
    color: string;
    puntos: number;
    justificacion: string;
  }>;
}

export interface PostulacionesPremioResponse {
  semestre: string;
  formula: string;
  candidatos: CandidatoPostulacionPremio[];
}

export interface InformeProyecto {
  proyectoId: number;
  nombreProyecto: string;
  semestre: string;
  estado: 'SIN_ENVIAR' | 'BORRADOR' | 'ENVIADO' | 'PENDIENTE';
  informe: (DatosInforme & { fechaEvaluacion: string }) | null;
}
const gestion = (semestre: string) => '?semestre=' + encodeURIComponent(semestre);

async function descargar(ruta: string, nombre: string, preparado?: Promise<Blob>) {
  const blob = await (preparado ?? apiClient.getBlob(ruta));
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = nombre;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export function enlaceCentro(url: string) {
  if (url.startsWith('/uploads/')) return apiClient.baseUrl.replace(/\/api\/?$/, '') + url;
  return /^https?:\/\//i.test(url) ? url : undefined;
}
const rutaWord = (id: number, semestre: string, proyectoId?: number) =>
  '/semaforos/certificados/' + id + '/word' + gestion(semestre) + (proyectoId ? '&proyectoId=' + proyectoId : '');
export const cierre = {
  misCertificados: () => apiClient.get<Certificados>('/semaforos/mis-certificados'),
  solicitar: (semestre: string) => apiClient.post<Solicitud>('/semaforos/mis-certificados/solicitar', { semestre }),
  solicitudes: (semestre: string) => apiClient.get<Solicitud[]>('/semaforos/certificados/solicitudes' + gestion(semestre)),
  subirPdf: (id: number, archivo: File) => {
    const form = new FormData();
    form.append('file', archivo);
    return apiClient.upload('/semaforos/certificados/' + id + '/subir-pdf', form);
  },
  descargarPdf: (id: number) => descargar('/semaforos/certificados/' + id + '/pdf', 'certificado-ucb-' + id + '.pdf'),
  prepararWord: (id: number, semestre: string, proyectoId?: number) => apiClient.getBlob(rutaWord(id, semestre, proyectoId)),
  descargarWord: (id: number, semestre: string, proyectoId?: number, preparado?: Promise<Blob>) => descargar(
    rutaWord(id, semestre, proyectoId),
    'certificado-ucb-' + id + '.docx',
    preparado,
  ),
  informes: (semestre: string, admin: boolean) => apiClient.get<InformeProyecto[]>(
    '/semaforos/' + (admin ? 'feedback-proyectos' : 'feedback-proyecto') + gestion(semestre),
  ),
  enviarInforme: (dto: DatosInforme) => apiClient.post('/semaforos/feedback-proyecto', dto),
  obtenerPostulacionesPremio: (semestre: string) =>
    apiClient.get<PostulacionesPremioResponse>('/semaforos/podio/postulaciones' + gestion(semestre)),
  postularVoluntarioPremio: (payload: {
    idUsuario: number;
    proyectoId: number;
    semestre: string;
    postulado: boolean;
  }) => apiClient.post('/semaforos/podio/postular', payload),
  descartarPostulacionPremio: (payload: {
    idUsuario: number;
    semestre: string;
    observacion?: string;
  }) => apiClient.post('/semaforos/podio/descartar', payload),
  premiar: (dto: GuardarPremioDTO) => apiClient.post('/semaforos/podio/premiar', dto),
  guardarPlanilla: (proyectoId: number, semestre: string, reportes: GuardarReporteDTO[]) =>
    apiClient.post('/semaforos/planilla-mensual', { proyectoId, semestre, reportes }),
};

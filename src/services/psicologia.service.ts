import { apiClient } from './api.client';
import type {
  DiaPsicologia,
  DiasPsicologia,
  DictamenPsicologico,
  GuardarDiaPayload,
  PostulantePsicologia,
  ResultadoDictamen,
} from '../features/entrevistas/types/entrevistas.types';

function consulta(params: Record<string, string | undefined>): string {
  const definidos = Object.entries(params).filter((p): p is [string, string] => Boolean(p[1]?.trim()));
  return definidos.length > 0 ? `?${new URLSearchParams(definidos)}` : '';
}

/** Nombre del archivo desde Content-Disposition (prefiere el nombre UTF-8). */
function nombreDeDisposicion(disposicion: string, porDefecto: string): string {
  const utf8 = /filename\*=UTF-8''([^;]+)/i.exec(disposicion)?.[1];
  if (utf8) return decodeURIComponent(utf8);
  return /filename="([^"]+)"/i.exec(disposicion)?.[1] ?? porDefecto;
}

/**
 * Descarga un archivo protegido con el token de sesión y lo guarda en el equipo.
 * api.client solo interpreta JSON, por eso aquí se usa fetch con la misma URL base.
 */
async function descargarArchivo(ruta: string, nombrePorDefecto: string): Promise<void> {
  const token = localStorage.getItem('catovoluntarios_token');
  const respuesta = await fetch(`${apiClient.baseUrl}${ruta}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!respuesta.ok) {
    let mensaje = `No se pudo descargar el archivo (${respuesta.status})`;
    try {
      const cuerpo = (await respuesta.json()) as { message?: string | string[] };
      if (cuerpo.message) mensaje = Array.isArray(cuerpo.message) ? cuerpo.message.join(', ') : cuerpo.message;
    } catch {
      // cuerpo no JSON
    }
    throw new Error(mensaje);
  }
  const nombre = nombreDeDisposicion(respuesta.headers.get('Content-Disposition') ?? '', nombrePorDefecto);
  const url = URL.createObjectURL(await respuesta.blob());
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = nombre;
  document.body.appendChild(enlace);
  enlace.click();
  enlace.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** M03 — P-09: días psicológicos e informes con dictamen (Administración Pastoral y Catolíderes). */
export const psicologiaApi = {
  // ---------- Días psicológicos ----------
  listarDias(semestre?: string): Promise<DiasPsicologia> {
    return apiClient.get(`/psicologia/dias${consulta({ semestre })}`);
  },

  /** Crea o edita el día 1 o 2. Solo Administración Pastoral. */
  guardarDia(numero: number, datos: GuardarDiaPayload, semestre?: string): Promise<DiaPsicologia> {
    return apiClient.put(`/psicologia/dias/${numero}${consulta({ semestre })}`, datos);
  },

  /** Cita a un postulante Apto en un día (si ya estaba en el otro, lo mueve). */
  citar(diaId: number, postulacionId: number): Promise<DiaPsicologia> {
    return apiClient.post(`/psicologia/dias/${diaId}/citas`, { postulacionId });
  },

  quitarCita(postulacionId: number): Promise<void> {
    return apiClient.delete(`/psicologia/citas/${postulacionId}`);
  },

  descargarCitadosPdf(diaId: number, numero: number): Promise<void> {
    return descargarArchivo(`/psicologia/dias/${diaId}/citados.pdf`, `citados-psicologia-dia${numero}.pdf`);
  },

  // ---------- Informes y dictamen ----------
  listarPostulantes(semestre?: string, buscar?: string): Promise<PostulantePsicologia[]> {
    return apiClient.get(`/psicologia/postulantes${consulta({ semestre, buscar })}`);
  },

  /** Sube o reemplaza el informe (Word o PDF) y guarda el dictamen. */
  guardarInforme(
    postulacionId: number,
    dictamen: DictamenPsicologico,
    informe: File | null,
  ): Promise<ResultadoDictamen> {
    const formulario = new FormData();
    formulario.append('dictamen', dictamen);
    if (informe) formulario.append('informe', informe);
    return apiClient.put(`/psicologia/evaluacion/${postulacionId}`, formulario);
  },

  descargarInforme(evaluacionId: number, nombre: string): Promise<void> {
    return descargarArchivo(`/psicologia/evaluacion/${evaluacionId}/informe`, nombre);
  },
};

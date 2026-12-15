import { apiClient } from './api.client';

export interface ParametroSistemaItem {
  clave: string;
  etiqueta: string;
  categoria: 'CERTIFICADOS' | 'PASAJES' | 'DOCUMENTOS' | 'PORTAL' | 'ASISTENCIA';
  descripcion: string;
  valor: string;
  valorPorDefecto: string;
  publico: boolean;
  updatedAt: string | null;
}

export const parametrosService = {
  obtenerPublicos: (): Promise<Record<string, string>> =>
    apiClient.get<Record<string, string>>('/parametros/publicos'),

  listar: (): Promise<ParametroSistemaItem[]> =>
    apiClient.get<ParametroSistemaItem[]>('/parametros'),

  guardarLote: (items: { clave: string; valor: string }[]): Promise<ParametroSistemaItem[]> =>
    apiClient.put<ParametroSistemaItem[]>('/parametros', { items }),
};

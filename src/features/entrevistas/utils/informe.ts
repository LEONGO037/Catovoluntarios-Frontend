import { EXTENSIONES_INFORME, TAMANO_MAXIMO_INFORME } from '../constants/entrevistas.constants';

/**
 * Validación previa del informe psicológico (Word o PDF, máx. 10 MB).
 * El backend vuelve a validar extensión, tipo y firma del archivo.
 * Devuelve el mensaje de error o null si el archivo es aceptable.
 */
export function validarInforme(archivo: File): string | null {
  const extension = archivo.name.includes('.') ? (archivo.name.split('.').pop() ?? '').toLowerCase() : '';
  if (!(EXTENSIONES_INFORME as readonly string[]).includes(extension)) {
    return 'El informe debe ser un archivo Word (.doc, .docx) o PDF.';
  }
  if (archivo.size > TAMANO_MAXIMO_INFORME) {
    return 'El informe no puede superar los 10 MB.';
  }
  return null;
}

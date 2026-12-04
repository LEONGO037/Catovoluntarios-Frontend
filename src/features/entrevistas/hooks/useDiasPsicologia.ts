import { useState } from 'react';
import { psicologiaApi } from '../../../services/psicologia.service';
import type { GuardarDiaPayload } from '../types/entrevistas.types';
import { useGestionM03 } from './useAgendaEntrevistas';
import { useConsulta } from './useConsulta';

export type AvisoP09 = { tipo: 'success' | 'danger'; texto: string } | null;

/**
 * Pestaña "Agenda de Días Psicológicos": los 2 días de la gestión, sus citados y las
 * acciones (definir día, citar, quitar, descargar PDF). Recarga después de cada cambio.
 */
export function useDiasPsicologia() {
  const semestre = useGestionM03();
  const dias = useConsulta(() => psicologiaApi.listarDias(semestre), [semestre]);
  const [procesando, setProcesando] = useState<string | null>(null);
  const [aviso, setAviso] = useState<AvisoP09>(null);

  const ejecutar = async (clave: string, accion: () => Promise<unknown>, exito: string): Promise<boolean> => {
    setProcesando(clave);
    setAviso(null);
    try {
      await accion();
      setAviso({ tipo: 'success', texto: exito });
      await dias.recargar();
      return true;
    } catch (e) {
      setAviso({ tipo: 'danger', texto: e instanceof Error ? e.message : 'No se pudo completar la acción' });
      return false;
    } finally {
      setProcesando(null);
    }
  };

  return {
    ...dias,
    semestre,
    procesando,
    aviso,
    limpiarAviso: () => setAviso(null),
    guardarDia: (numero: number, datos: GuardarDiaPayload) =>
      ejecutar(`dia-${numero}`, () => psicologiaApi.guardarDia(numero, datos, semestre), `Día ${numero} guardado.`),
    citar: (diaId: number, postulacionId: number, nombre: string) =>
      ejecutar(`citar-${postulacionId}`, () => psicologiaApi.citar(diaId, postulacionId), `${nombre} quedó citado.`),
    quitar: (postulacionId: number, nombre: string) =>
      ejecutar(`quitar-${postulacionId}`, () => psicologiaApi.quitarCita(postulacionId), `${nombre} ya no está citado.`),
    descargarPdf: (diaId: number, numero: number) =>
      ejecutar(`pdf-${diaId}`, () => psicologiaApi.descargarCitadosPdf(diaId, numero), `Lista del día ${numero} descargada.`),
  };
}

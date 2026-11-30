import { useCallback, useEffect, useState } from 'react';
import { asistenciaApi, mensajeDeError } from '../../../services/asistencia.service';
import type { AsistenciaProyectoResponse, ProyectoAsistencia } from '../types/asistencia.types';

/**
 * Estado de la vista P-16 del Catolíder: proyectos que lidera, registros del mes seleccionado
 * (filtrados por la gestión activa) y acciones de aprobación u observación.
 */
export function useAsistenciaProyecto(semestre: string, mes: number, anio: number) {
  const [proyectos, setProyectos] = useState<ProyectoAsistencia[]>([]);
  const [proyectoId, setProyectoId] = useState<number | null>(null);
  const [datos, setDatos] = useState<AsistenciaProyectoResponse | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let activo = true;
    asistenciaApi
      .proyectos()
      .then((lista) => {
        if (!activo) return;
        setProyectos(lista);
        setProyectoId((actual) => actual ?? lista[0]?.id ?? null);
        if (lista.length === 0) setCargando(false);
      })
      .catch((err: unknown) => {
        if (!activo) return;
        setError(mensajeDeError(err, 'No se pudieron cargar tus proyectos.'));
        setCargando(false);
      });
    return () => {
      activo = false;
    };
  }, []);

  const recargar = useCallback(async () => {
    if (!proyectoId) return;
    setCargando(true);
    setError(null);
    try {
      setDatos(await asistenciaApi.registrosProyecto(proyectoId, { mes, anio, semestre }));
    } catch (err: unknown) {
      setDatos(null);
      setError(mensajeDeError(err, 'No se pudo cargar la asistencia del proyecto.'));
    } finally {
      setCargando(false);
    }
  }, [proyectoId, mes, anio, semestre]);

  useEffect(() => {
    void recargar();
  }, [recargar]);

  const validar = useCallback(
    async (id: number, aprobado: boolean, observaciones?: string) => {
      const resp = await asistenciaApi.aprobar(id, aprobado, observaciones);
      await recargar();
      return resp.message;
    },
    [recargar],
  );

  return { proyectos, proyectoId, setProyectoId, datos, cargando, error, recargar, validar };
}

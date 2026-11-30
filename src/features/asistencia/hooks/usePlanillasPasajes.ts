import { useCallback, useEffect, useState } from 'react';
import { asistenciaApi, mensajeDeError } from '../../../services/asistencia.service';
import type { PlanillaMacroResponse, ResumenPasajesResponse } from '../types/asistencia.types';

/** Estado de la vista P-17 (Admin): resumen del mes por proyecto y planilla macro del proyecto elegido. */
export function usePlanillasPasajes(semestre: string, mes: number, anio: number) {
  const [resumen, setResumen] = useState<ResumenPasajesResponse | null>(null);
  const [proyectoId, setProyectoId] = useState<number | null>(null);
  const [planilla, setPlanilla] = useState<PlanillaMacroResponse | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const cargarResumen = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      const r = await asistenciaApi.resumenPasajes({ mes, anio, semestre });
      setResumen(r);
      setProyectoId((actual) => {
        if (actual && r.proyectos.some((p) => p.proyectoId === actual)) return actual;
        return (r.proyectos.find((p) => p.dias > 0 || p.pendientesRevision > 0) ?? r.proyectos[0])?.proyectoId ?? null;
      });
    } catch (err: unknown) {
      setError(mensajeDeError(err, 'No se pudo cargar el resumen de pasajes.'));
    } finally {
      setCargando(false);
    }
  }, [mes, anio, semestre]);

  const cargarPlanilla = useCallback(async () => {
    if (!proyectoId) {
      setPlanilla(null);
      return;
    }
    try {
      setPlanilla(await asistenciaApi.planillaMacro(proyectoId, { mes, anio, semestre }));
    } catch (err: unknown) {
      setPlanilla(null);
      setError(mensajeDeError(err, 'No se pudo cargar la planilla del proyecto.'));
    }
  }, [proyectoId, mes, anio, semestre]);

  useEffect(() => {
    void cargarResumen();
  }, [cargarResumen]);

  useEffect(() => {
    void cargarPlanilla();
  }, [cargarPlanilla]);

  const recargar = useCallback(async () => {
    await cargarResumen();
    await cargarPlanilla();
  }, [cargarResumen, cargarPlanilla]);

  return { resumen, proyectoId, setProyectoId, planilla, cargando, error, setError, recargar };
}

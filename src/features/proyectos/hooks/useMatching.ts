import { useState, useMemo, useCallback, useEffect } from 'react';
import type {
  VoluntarioAdmitido,
  ProyectoReceptor,
  BalanceDemografico,
  FiltrosUbicacion,
} from '../types/proyectos.types';
import { proyectosService } from '../services/proyectos.service';

function normalizeText(value?: string | null): string {
  return (value ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/_/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const POBLACION_KEYWORDS: Record<string, string[]> = {
  'Adultos mayores': ['adulto mayor', 'adultos mayores', 'anciano', 'tercera edad', 'geriatric'],
  'Niños y niñas en situación de vulnerabilidad': ['nino', 'ninos', 'nina', 'ninas', 'primera infancia', 'infantil', 'vulnerab', 'aldea'],
  'Personas con discapacidad mental o psiquiátrico': ['discapacidad', 'psiquiatr', 'salud mental', 'mental', 'cuidados paliativos'],
  'Comedores populares y personas en situación de calle': ['comedor', 'comedores', 'situacion de calle', 'calle', 'alimenta', 'logistica'],
  'Apoyo escolar y primera infancia': ['apoyo escolar', 'primera infancia', 'ludico', 'refuerzo escolar', 'guarderia'],
  'Adolescentes en centros de acogida': ['adolescent', 'acogida', 'conflicto', 'joven'],
};

export function matchesPoblacionFilter(volunteerPop: string, filterPop: string): boolean {
  const normFilter = normalizeText(filterPop);
  const normVol = normalizeText(volunteerPop);
  if (!normFilter || normFilter === 'todas') return true;
  if (!normVol) return false;
  if (normVol.includes(normFilter) || normFilter.includes(normVol)) return true;
  const keywords = POBLACION_KEYWORDS[filterPop] ?? [];
  return keywords.some((kw) => normVol.includes(normalizeText(kw)));
}

function matchesCarreraFilter(volunteerCareer: string, filterCareer: string): boolean {
  const normFilter = normalizeText(filterCareer);
  const normVol = normalizeText(volunteerCareer);
  if (!normFilter || normFilter === 'todas') return true;
  if (!normVol) return false;
  if (normVol === normFilter || normVol.includes(normFilter) || normFilter.includes(normVol)) {
    return true;
  }
  return false;
}

export function useMatching(
  proyectos: ProyectoReceptor[],
  selectedProyectoId: string,
  semestre: string
) {
  const [voluntarios, setVoluntarios] = useState<VoluntarioAdmitido[]>(() =>
    proyectosService.getVoluntariosSync()
  );
  const [error, setError] = useState('');
  const [reloadTick, setReloadTick] = useState(0);

  const [filtros, setFiltros] = useState<FiltrosUbicacion>({
    carrera: 'Todas',
    condicion: 'Todos',
    rangoEdad: 'Todos',
    poblacionSugerida: 'Todas',
    searchTerm: '',
  });

  const refreshVoluntarios = useCallback(() => {
    setReloadTick((prev) => prev + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    proyectosService
      .fetchVoluntarios(proyectos, semestre, controller.signal)
      .then((data) => {
        if (!active || controller.signal.aborted) return;
        setVoluntarios(data);
        setError('');
      })
      .catch((err: unknown) => {
        if (!active || controller.signal.aborted) return;
        setError(
          err instanceof Error
            ? err.message
            : 'No se pudo cargar la nómina de voluntarios.'
        );
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [proyectos, semestre, reloadTick]);

  const currentProyecto = useMemo(
    () => proyectos.find((p) => p.id === selectedProyectoId) || proyectos[0],
    [proyectos, selectedProyectoId]
  );

  const assignedVolunteers = useMemo(() => {
    if (!currentProyecto) return [];
    return voluntarios.filter((v) => v.proyecto_id === currentProyecto.id);
  }, [voluntarios, currentProyecto]);

  const balanceDemografico = useMemo<BalanceDemografico>(() => {
    const total = assignedVolunteers.length;
    const cupoMax = currentProyecto ? currentProyecto.cupo_maximo_voluntarios : 0;
    const ocupacion = cupoMax > 0 ? Math.round((total / cupoMax) * 100) : 0;

    const nuevos = assignedVolunteers.filter((v) => v.condicion === 'Nuevo').length;
    const antiguos = assignedVolunteers.filter((v) => v.condicion === 'Antiguo').length;

    const pctNuevos = total > 0 ? Math.round((nuevos / total) * 100) : 0;
    const pctAntiguos = total > 0 ? Math.round((antiguos / total) * 100) : 0;

    const edadSum = assignedVolunteers.reduce((acc, v) => acc + v.edad, 0);
    const promedioEdad = total > 0 ? Number((edadSum / total).toFixed(1)) : 0;

    const careerCounts = assignedVolunteers.reduce<Record<string, number>>((acc, v) => {
      acc[v.carrera] = (acc[v.carrera] || 0) + 1;
      return acc;
    }, {});

    const distribucionCarreras = Object.entries(careerCounts)
      .map(([carrera, cantidad]) => ({ carrera, cantidad }))
      .sort((a, b) => b.cantidad - a.cantidad);

    return {
      totalAsignados: total,
      cupoMaximo: cupoMax,
      porcentajeOcupacion: ocupacion,
      nuevos,
      antiguos,
      porcentajeNuevos: pctNuevos,
      porcentajeAntiguos: pctAntiguos,
      promedioEdad,
      distribucionCarreras,
    };
  }, [assignedVolunteers, currentProyecto]);

  const unassignedVolunteers = useMemo(() => {
    return voluntarios
      .filter((v) => !v.proyecto_id)
      .filter((v) => {
        if (filtros.carrera !== 'Todas' && !matchesCarreraFilter(v.carrera, filtros.carrera)) {
          return false;
        }
        if (
          filtros.condicion !== 'Todos' &&
          normalizeText(v.condicion) !== normalizeText(filtros.condicion)
        ) {
          return false;
        }
        if (filtros.rangoEdad !== 'Todos') {
          if (filtros.rangoEdad === '18-20' && (v.edad < 18 || v.edad > 20)) {
            return false;
          }
          if (filtros.rangoEdad === '21-23' && (v.edad < 21 || v.edad > 23)) {
            return false;
          }
          if (filtros.rangoEdad === '24+' && v.edad < 24) {
            return false;
          }
        }
        if (
          filtros.poblacionSugerida !== 'Todas' &&
          !matchesPoblacionFilter(v.poblacion_sugerida, filtros.poblacionSugerida)
        ) {
          return false;
        }
        if (filtros.searchTerm) {
          const term = normalizeText(filtros.searchTerm);
          const matchName = normalizeText(v.nombre_completo).includes(term);
          const matchCi = normalizeText(v.ci).includes(term);
          const matchCareer = normalizeText(v.carrera).includes(term);
          const matchPob = normalizeText(v.poblacion_sugerida).includes(term);
          if (!matchName && !matchCi && !matchCareer && !matchPob) return false;
        }
        return true;
      });
  }, [voluntarios, filtros]);

  const asignar = useCallback(
    async (voluntarioId: string, proyectoId: string) => {
      await proyectosService.asignarVoluntario(voluntarioId, proyectoId, semestre);
      refreshVoluntarios();
    },
    [refreshVoluntarios, semestre]
  );

  const desasignar = useCallback(
    async (voluntarioId: string) => {
      await proyectosService.desasignarVoluntario(voluntarioId, semestre);
      refreshVoluntarios();
    },
    [refreshVoluntarios, semestre]
  );

  return {
    voluntarios,
    currentProyecto,
    assignedVolunteers,
    unassignedVolunteers,
    balanceDemografico,
    filtros,
    error,
    setFiltros,
    asignar,
    desasignar,
    refreshVoluntarios,
  };
}

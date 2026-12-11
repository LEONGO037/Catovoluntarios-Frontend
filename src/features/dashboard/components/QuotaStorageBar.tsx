import React, { useState } from 'react';
import type { CuposProyectosResponse, ProyectoCupoItem } from '../../../services/dashboard.service';
import { ArrowUpRight, Bus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { DashboardSectionState } from './DashboardSectionState';

interface QuotaStorageBarProps {
  data: CuposProyectosResponse | null;
  isLoading?: boolean;
  hasError?: boolean;
}

export const QuotaStorageBar: React.FC<QuotaStorageBarProps> = ({ data, isLoading, hasError }) => {
  const [hoveredProject, setHoveredProject] = useState<ProyectoCupoItem | null>(null);

  if (isLoading && !data) return <DashboardSectionState title="Cargando ocupación de cupos" message="Estamos actualizando los proyectos receptores." isLoading />;
  if (!data) return (
    <DashboardSectionState
      title={hasError ? 'No se pudo cargar la ocupación de cupos' : 'Ocupación de cupos no disponible'}
      message={hasError ? 'Selecciona Actualizar para volver a intentarlo.' : 'Todavía no hay información para mostrar en esta gestión.'}
    />
  );

  const { totalCupos, totalOcupados, porcentajeGlobal, proyectos } = data;

  return (
    <div className="bg-white rounded-2xl border border-cato-border p-6 shadow-card text-left space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-cato-navy">
            Ocupación de Cupos por Proyecto Receptor
          </h3>
          <p className="text-xs text-cato-muted mt-0.5">
            Distribución de {totalOcupados} voluntarios asignados sobre una capacidad total de {totalCupos} cupos institucionales.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-2xl font-black text-cato-navy">{porcentajeGlobal}%</span>
          <div className="text-left text-xs leading-tight text-cato-muted">
            <p className="font-bold text-cato-slate">{totalOcupados} / {totalCupos} cupos</p>
            <p>cubiertos en {data.semestre}</p>
          </div>
          <Link
            to="/ubicacion"
            className="ml-2 inline-flex items-center gap-1 text-xs font-bold text-cato-navy hover:text-cato-navy-dark hover:underline p-1.5 rounded-lg bg-cato-canvas"
            title="Ir a Ubicación"
          >
            <span>Asignar</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {proyectos.length === 0 ? (
        <div className="p-8 text-center bg-cato-canvas rounded-xl border border-dashed border-cato-border text-xs text-cato-muted">
          No hay proyectos receptores registrados en este semestre.
        </div>
      ) : (
        <>
          {/* 1. Barra Segmentada Interactiva */}
          <div className="space-y-2">
            <div className="w-full h-8 bg-gray-100 rounded-xl overflow-hidden flex p-1 gap-1 border border-cato-border shadow-inner">
              {proyectos.map((p) => {
                const segmentWidth = totalCupos > 0 ? ((p.cupoOcupado / totalCupos) * 100).toFixed(1) : '0';
                return (
                  <div
                    key={p.id}
                    onMouseEnter={() => setHoveredProject(p)}
                    onMouseLeave={() => setHoveredProject(null)}
                    style={{
                      width: `${segmentWidth}%`,
                      backgroundColor: p.color,
                    }}
                    className="h-full rounded-lg transition-all duration-200 cursor-pointer hover:opacity-90 hover:scale-y-105 relative group shrink-0"
                    title={`${p.nombre}: ${p.cupoOcupado}/${p.cupoMaximo} (${p.porcentaje}%)`}
                  />
                );
              })}
              {/* Espacio Disponible Restante */}
              {totalCupos > totalOcupados && totalCupos > 0 && (
                <div
                  style={{
                    width: `${(((totalCupos - totalOcupados) / totalCupos) * 100).toFixed(1)}%`,
                  }}
                  className="h-full bg-gray-200/80 rounded-lg"
                  title={`Cupos Libres Disponibles: ${totalCupos - totalOcupados}`}
                />
              )}
            </div>

            {/* Tooltip Dinámico / Estado Seleccionado */}
            {hoveredProject && (
              <div className="p-3 bg-cato-navy text-white rounded-xl text-xs flex items-center justify-between gap-3 animate-in fade-in duration-150">
                <div className="flex items-center gap-2">
                  <span
                    className="w-3 h-3 rounded-full shrink-0"
                    style={{ backgroundColor: hoveredProject.color }}
                  />
                  <span className="font-bold">{hoveredProject.nombre}</span>
                  <span className="text-blue-200 text-xs">({hoveredProject.poblacion})</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="bg-white/20 px-2 py-0.5 rounded font-mono font-bold">
                    {hoveredProject.cupoOcupado} / {hoveredProject.cupoMaximo} cupos ({hoveredProject.porcentaje}%)
                  </span>
                  <span className="text-cato-gold font-bold flex items-center gap-1">
                    <Bus className="w-3 h-3" />
                    {hoveredProject.montoPasajeFijo} Bs/día
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* 2. Lista Desglosada con Barras Individuales */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 pt-2">
            {proyectos.map((p) => {
              const isFull = p.cupoOcupado >= p.cupoMaximo && p.cupoMaximo > 0;
              const isWarning = p.porcentaje >= 85 && !isFull;

              return (
                <div
                  key={p.id}
                  className="p-3.5 rounded-xl border border-cato-border bg-cato-canvas hover:bg-white hover:border-cato-slate transition-all duration-150 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-3 h-3 rounded-full shrink-0"
                        style={{ backgroundColor: p.color }}
                      />
                      <h4 className="font-bold text-xs text-cato-navy truncate">{p.nombre}</h4>
                    </div>
                    <span
                      className={`text-xs font-bold px-2 py-0.5 rounded-full shrink-0 ${
                        isFull
                          ? 'bg-purple-100 text-purple-800 border border-purple-200'
                          : isWarning
                          ? 'bg-amber-100 text-amber-800 border border-amber-200'
                          : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                      }`}
                    >
                      {isFull ? 'Lleno' : isWarning ? 'Alerta Cupo' : 'Disponible'}
                    </span>
                  </div>

                  {/* Barra pequeña de progreso individual */}
                  <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${Math.min(p.porcentaje, 100)}%`,
                        backgroundColor: p.color,
                      }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-xs text-cato-muted font-medium pt-0.5">
                    <span>{p.cupoOcupado} de {p.cupoMaximo} cubiertos</span>
                    <span className="font-bold text-cato-slate">{p.porcentaje}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};

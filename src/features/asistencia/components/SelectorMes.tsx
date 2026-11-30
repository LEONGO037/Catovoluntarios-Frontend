import React from 'react';
import { CalendarDays } from 'lucide-react';
import { MESES } from '../types/asistencia.types';

interface SelectorMesProps {
  mes: number;
  anio: number;
  onChange: (mes: number, anio: number) => void;
}

/** Selector de mes y año para las vistas de asistencia y pasajes (M06). */
export const SelectorMes: React.FC<SelectorMesProps> = ({ mes, anio, onChange }) => {
  const anioActual = new Date().getFullYear();
  const anios = [anioActual - 1, anioActual, anioActual + 1];

  return (
    <div className="inline-flex items-center gap-2 bg-white border border-cato-border rounded-xl px-3 py-1.5 shadow-sm">
      <CalendarDays className="w-4 h-4 text-cato-muted" />
      <select
        aria-label="Mes"
        value={mes}
        onChange={(e) => onChange(Number(e.target.value), anio)}
        className="text-sm font-semibold text-cato-navy bg-transparent focus:outline-none"
      >
        {MESES.map((nombre, i) => (
          <option key={nombre} value={i + 1}>
            {nombre}
          </option>
        ))}
      </select>
      <select
        aria-label="Año"
        value={anio}
        onChange={(e) => onChange(mes, Number(e.target.value))}
        className="text-sm font-semibold text-cato-navy bg-transparent focus:outline-none"
      >
        {anios.map((a) => (
          <option key={a} value={a}>
            {a}
          </option>
        ))}
      </select>
    </div>
  );
};

/** Mes y año actuales como estado inicial de las vistas. */
export function mesActual(): { mes: number; anio: number } {
  const hoy = new Date();
  return { mes: hoy.getMonth() + 1, anio: hoy.getFullYear() };
}

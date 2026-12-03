import { createContext, useContext } from 'react';

export const ActiveSemesterContext = createContext('2/2026');

export const UbicacionFinalizadaContext = createContext<boolean>(false);

export const UbicacionFinalizadaMapContext = createContext<Record<string, boolean>>({});

export function useActiveSemester(): string {
  return useContext(ActiveSemesterContext);
}

export function useUbicacionFinalizada(): boolean {
  return useContext(UbicacionFinalizadaContext);
}

export function useUbicacionFinalizadaMap(): Record<string, boolean> {
  return useContext(UbicacionFinalizadaMapContext);
}

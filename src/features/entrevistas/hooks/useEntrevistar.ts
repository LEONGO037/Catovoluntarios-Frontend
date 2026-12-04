import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { entrevistasApi } from '../../../services/entrevistas.service';

export interface EntrevistarEstado {
  /** Asigna al usuario como entrevistador y abre la ficha (/ficha-entrevista/:id). */
  entrevistar: (entrevistaId: number) => Promise<void>;
  procesandoId: number | null;
  error: string | null;
  limpiarError: () => void;
}

/** Botón "Entrevistar": llama al backend y navega directo a la ficha, sin pasos intermedios. */
export function useEntrevistar(): EntrevistarEstado {
  const navigate = useNavigate();
  const [procesandoId, setProcesandoId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const entrevistar = async (entrevistaId: number) => {
    setProcesandoId(entrevistaId);
    setError(null);
    try {
      await entrevistasApi.entrevistar(entrevistaId);
      navigate(`/ficha-entrevista/${entrevistaId}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo iniciar la entrevista');
    } finally {
      setProcesandoId(null);
    }
  };

  return { entrevistar, procesandoId, error, limpiarError: () => setError(null) };
}

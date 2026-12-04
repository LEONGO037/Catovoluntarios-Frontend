import { useEffect, useState } from 'react';

export interface Busqueda {
  /** Texto que escribe el usuario. */
  texto: string;
  setTexto: (valor: string) => void;
  /** Texto ya aplicado a la consulta (tras el retardo). */
  aplicada: string;
}

/** Buscador con retardo: evita una consulta a la API por cada tecla. */
export function useBusqueda(retardoMs = 350): Busqueda {
  const [texto, setTexto] = useState('');
  const [aplicada, setAplicada] = useState('');

  useEffect(() => {
    const id = setTimeout(() => setAplicada(texto.trim()), retardoMs);
    return () => clearTimeout(id);
  }, [texto, retardoMs]);

  return { texto, setTexto, aplicada };
}

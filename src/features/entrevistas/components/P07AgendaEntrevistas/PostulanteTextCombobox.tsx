import { useId, useState } from 'react';
import type { PostulanteAsignable } from '../../types/entrevistas.types';

export function PostulanteTextCombobox({ postulantes, onSeleccionar, disabled = false }: {
  postulantes: PostulanteAsignable[];
  onSeleccionar: (id: number | null) => void;
  disabled?: boolean;
}) {
  const id = useId();
  const [texto, setTexto] = useState('');
  const etiqueta = (p: PostulanteAsignable) => `${p.nombreCompleto} · CI ${p.ci} · ${p.codigoPostulacion}`;
  return <label className="block text-sm font-semibold text-cato-navy">
    Buscar postulante por nombre, CI o código
    <input className="cato-input w-full mt-2" role="combobox" aria-autocomplete="list" aria-expanded="false"
      list={id} value={texto} disabled={disabled} placeholder="Escribe y selecciona un postulante…"
      onChange={(e) => {
        setTexto(e.target.value);
        onSeleccionar(postulantes.find((p) => etiqueta(p) === e.target.value)?.postulacionId ?? null);
      }} />
    <datalist id={id}>{postulantes.map((p) => <option key={p.postulacionId} value={etiqueta(p)} />)}</datalist>
  </label>;
}

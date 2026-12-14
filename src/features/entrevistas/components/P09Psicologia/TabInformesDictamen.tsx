import type { FC } from 'react';
import { Search } from 'lucide-react';
import { usePostulantesPsicologia } from '../../hooks/useInformesPsicologicos';
import { EstadoCarga } from '../EstadoCarga';
import { FilaInforme } from './FilaInforme';

/** Pestaña 2 de P-09: informe (Word o PDF) y dictamen de cada postulante Apto. */
export const TabInformesDictamen: FC = () => {
  const { datos, cargando, error, recargar, busqueda } = usePostulantesPsicologia();

  return (
    <section className="cato-card space-y-4">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-lg">Informes y Dictamen</h2>
          <p className="text-xs text-cato-muted">
            Postulantes con entrevista finalizada (Apto u Observado). Aprobado u Observado activan la cuenta de Catovoluntario.
          </p>
        </div>
        <label className="relative w-full sm:w-72">
          <span className="sr-only">Buscar por nombre o CI</span>
          <Search className="w-4 h-4 text-cato-muted absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="search"
            value={busqueda.texto}
            onChange={(e) => busqueda.setTexto(e.target.value)}
            placeholder="Buscar por nombre o CI"
            className="cato-input pl-9 w-full"
          />
        </label>
      </header>

      <EstadoCarga cargando={cargando && !datos} error={error} onReintentar={recargar} />

      {datos &&
        (datos.length === 0 ? (
          <p className="text-sm text-cato-muted">
            {busqueda.aplicada
              ? `No hay postulantes Aptos que coincidan con «${busqueda.aplicada}».`
              : 'Todavía no hay postulantes con veredicto de entrevista Apto en esta gestión.'}
          </p>
        ) : (
          <ul className="divide-y divide-cato-border">
            {datos.map((p) => (
              <FilaInforme
                key={`${p.postulacionId}-${p.evaluacion?.id ?? 0}-${p.evaluacion?.dictamen ?? ''}`}
                postulante={p}
                onGuardado={recargar}
              />
            ))}
          </ul>
        ))}
    </section>
  );
};

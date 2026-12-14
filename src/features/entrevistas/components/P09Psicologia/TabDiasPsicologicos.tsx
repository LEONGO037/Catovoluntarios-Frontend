import { useState, type FC } from 'react';
import { CalendarDays, Download, Pencil, UserMinus, UserPlus } from 'lucide-react';
import { AlertBanner } from '../../../../components/feedback/AlertBanner';
import { Button } from '../../../../components/ui/Button';
import { DICTAMEN_ENTREVISTA, NUMEROS_DIA_PSICOLOGICO } from '../../constants/entrevistas.constants';
import { useDiasPsicologia } from '../../hooks/useDiasPsicologia';
import { usePostulantesPsicologia } from '../../hooks/useInformesPsicologicos';
import type { DiaPsicologia, PostulantePsicologia } from '../../types/entrevistas.types';
import { formatearDia } from '../../utils/fechas';
import { EstadoCarga } from '../EstadoCarga';
import { ModalDiaPsicologico } from './ModalDiaPsicologico';

interface TabDiasPsicologicosProps {
  /** Solo Administración Pastoral define o edita los días. */
  puedeDefinirDias: boolean;
}

const SELECT =
  'text-xs font-semibold p-2 rounded-lg border border-cato-border bg-white text-cato-text focus:ring-2 focus:ring-cato-navy focus:outline-none';

/** Pestaña 1 de P-09: los 2 días psicológicos de la gestión y la citación de postulantes Aptos. */
export const TabDiasPsicologicos: FC<TabDiasPsicologicosProps> = ({ puedeDefinirDias }) => {
  const dias = useDiasPsicologia();
  const aptos = usePostulantesPsicologia();
  const [editando, setEditando] = useState<number | null>(null);
  const [diaElegido, setDiaElegido] = useState<Record<number, string>>({});

  const lista = dias.datos?.dias ?? [];
  const porNumero = new Map(lista.map((d) => [d.numero, d]));
  const sinDia = (aptos.datos ?? []).filter((p) => p.diaPsicologia === null);

  const recargarTodo = async () => {
    await aptos.recargar();
  };

  const citar = async (p: PostulantePsicologia) => {
    const diaId = Number(diaElegido[p.postulacionId] ?? lista[0]?.id);
    if (!diaId) return;
    if (await dias.citar(diaId, p.postulacionId, p.nombreCompleto)) await recargarTodo();
  };

  const quitar = async (postulacionId: number, nombre: string) => {
    if (await dias.quitar(postulacionId, nombre)) await recargarTodo();
  };

  return (
    <div className="space-y-6">
      {dias.aviso && (
        <AlertBanner type={dias.aviso.tipo} onClose={dias.limpiarAviso}>
          {dias.aviso.texto}
        </AlertBanner>
      )}

      <EstadoCarga cargando={dias.cargando && !dias.datos} error={dias.error} onReintentar={dias.recargar} />

      {dias.datos && (
        <div className="grid md:grid-cols-2 gap-4">
          {NUMEROS_DIA_PSICOLOGICO.map((numero) => (
            <TarjetaDia
              key={numero}
              numero={numero}
              dia={porNumero.get(numero) ?? null}
              puedeDefinir={puedeDefinirDias}
              procesando={dias.procesando}
              onEditar={() => setEditando(numero)}
              onDescargar={(dia) => void dias.descargarPdf(dia.id, dia.numero)}
              onQuitar={(postulacionId, nombre) => void quitar(postulacionId, nombre)}
            />
          ))}
        </div>
      )}

      <section className="cato-card space-y-4">
        <header>
          <h2 className="text-lg">Postulantes elegibles sin día asignado</h2>
          <p className="text-xs text-cato-muted">
            Incluye postulantes con entrevista finalizada en estado Apto u Observado.
          </p>
        </header>
        <EstadoCarga cargando={aptos.cargando && !aptos.datos} error={aptos.error} onReintentar={aptos.recargar} />
        {lista.length === 0 ? (
          <AlertBanner type="info">
            {puedeDefinirDias
              ? 'Define primero los días psicológicos para poder citar postulantes.'
              : 'Administración Pastoral todavía no definió los días psicológicos de esta gestión.'}
          </AlertBanner>
        ) : sinDia.length === 0 ? (
          <p className="text-sm text-cato-muted">Todos los postulantes elegibles ya tienen un día asignado.</p>
        ) : (
          <ul className="divide-y divide-cato-border">
            {sinDia.map((p) => (
              <li key={p.postulacionId} className="py-3 flex flex-col sm:flex-row sm:items-center gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium text-cato-text">{p.nombreCompleto}</p>
                    {p.dictamenEntrevista === 'RECOMENDADO_CON_OBSERVACION' && (
                      <span className={DICTAMEN_ENTREVISTA.RECOMENDADO_CON_OBSERVACION.clase}>
                        Entrevista: {DICTAMEN_ENTREVISTA.RECOMENDADO_CON_OBSERVACION.etiqueta}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-cato-muted">
                    CI {p.ci} · {p.carrera}
                  </p>
                </div>
                <label className="sr-only" htmlFor={`dia-${p.postulacionId}`}>
                  Día psicológico para {p.nombreCompleto}
                </label>
                <select
                  id={`dia-${p.postulacionId}`}
                  className={SELECT}
                  value={diaElegido[p.postulacionId] ?? String(lista[0].id)}
                  onChange={(e) => setDiaElegido((prev) => ({ ...prev, [p.postulacionId]: e.target.value }))}
                >
                  {lista.map((d) => (
                    <option key={d.id} value={d.id}>
                      Día {d.numero} · {formatearDia(d.fecha)}
                    </option>
                  ))}
                </select>
                <Button
                  size="sm"
                  variant="primary"
                  leftIcon={<UserPlus className="w-4 h-4" />}
                  isLoading={dias.procesando === `citar-${p.postulacionId}`}
                  disabled={dias.procesando !== null}
                  onClick={() => void citar(p)}
                >
                  Asignar
                </Button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {editando !== null && (
        <ModalDiaPsicologico
          numero={editando}
          dia={porNumero.get(editando) ?? null}
          guardando={dias.procesando === `dia-${editando}`}
          onCerrar={() => setEditando(null)}
          onGuardar={async (datos) => {
            if (await dias.guardarDia(editando, datos)) setEditando(null);
          }}
        />
      )}
    </div>
  );
};

interface TarjetaDiaProps {
  numero: number;
  dia: DiaPsicologia | null;
  puedeDefinir: boolean;
  procesando: string | null;
  onEditar: () => void;
  onDescargar: (dia: DiaPsicologia) => void;
  onQuitar: (postulacionId: number, nombre: string) => void;
}

const TarjetaDia: FC<TarjetaDiaProps> = ({ numero, dia, puedeDefinir, procesando, onEditar, onDescargar, onQuitar }) => (
  <section className="cato-card space-y-3" data-testid={`dia-psicologico-${numero}`}>
    <header className="flex items-start justify-between gap-2">
      <div>
        <h3 className="text-base font-bold text-cato-navy flex items-center gap-2">
          <CalendarDays className="w-4 h-4 text-cato-gold-dark" /> Día psicológico {numero}
        </h3>
        {dia ? (
          <p className="text-sm text-cato-text capitalize">
            {formatearDia(dia.fecha)} · {dia.horaInicio} a {dia.horaFin}
          </p>
        ) : (
          <p className="text-sm text-cato-muted">Sin definir</p>
        )}
      </div>
      {puedeDefinir && (
        <Button size="sm" variant="outline" leftIcon={<Pencil className="w-3.5 h-3.5" />} onClick={onEditar}>
          {dia ? 'Editar' : 'Definir'}
        </Button>
      )}
    </header>

    {dia && (
      <>
        <p className="text-xs font-semibold text-cato-slate uppercase tracking-wider">
          Citados ({dia.citados.length})
        </p>
        {dia.citados.length === 0 ? (
          <p className="text-sm text-cato-muted">Nadie citado todavía.</p>
        ) : (
          <ul className="divide-y divide-cato-border text-sm">
            {dia.citados.map((c) => (
              <li key={c.postulacionId} className="py-2 flex items-center justify-between gap-2">
                <span>
                  <span className="font-medium text-cato-text">{c.nombreCompleto}</span>
                  <span className="block text-xs text-cato-muted">CI {c.ci}</span>
                </span>
                <button
                  type="button"
                  className="text-xs text-semaforo-red-text inline-flex items-center gap-1 hover:underline disabled:opacity-40"
                  disabled={procesando !== null}
                  onClick={() => onQuitar(c.postulacionId, c.nombreCompleto)}
                >
                  <UserMinus className="w-3.5 h-3.5" /> Quitar
                </button>
              </li>
            ))}
          </ul>
        )}
        <Button
          size="sm"
          variant="secondary"
          leftIcon={<Download className="w-4 h-4" />}
          isLoading={procesando === `pdf-${dia.id}`}
          disabled={procesando !== null}
          onClick={() => onDescargar(dia)}
        >
          Descargar lista (PDF)
        </Button>
      </>
    )}
  </section>
);

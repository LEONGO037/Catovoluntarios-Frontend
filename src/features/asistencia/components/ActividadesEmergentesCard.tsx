import React, { useCallback, useEffect, useState } from 'react';
import { Sparkles, MapPin, CheckCircle2, AlertCircle } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { asistenciaApi, mensajeDeError } from '../../../services/asistencia.service';
import type { ActividadEmergente } from '../types/asistencia.types';
import { formatoFecha } from './EstadoAsistenciaBadge';

interface Props {
  puedeRegistrar: (fecha: string) => boolean;
  /** Se llama cuando el voluntario registra su participación, para refrescar sus horas. */
  onRegistrada?: () => void;
}

/**
 * P-18 · Actividades emergentes habilitadas por Pastoral (conciertos, ferias, ceremonias).
 * Suman horas al semestre; solo generan pasaje si Pastoral activa la excepción.
 */
export const ActividadesEmergentesCard: React.FC<Props> = ({ puedeRegistrar, onRegistrada }) => {
  const [actividades, setActividades] = useState<ActividadEmergente[]>([]);
  const [mensaje, setMensaje] = useState<{ ok: boolean; texto: string } | null>(null);
  const [enviando, setEnviando] = useState<number | null>(null);

  const cargar = useCallback(async () => {
    try {
      setActividades(await asistenciaApi.actividadesEmergentes());
    } catch {
      setActividades([]);
    }
  }, []);

  useEffect(() => {
    void cargar();
  }, [cargar]);

  const participar = async (a: ActividadEmergente) => {
    if (!puedeRegistrar(a.fecha) || enviando !== null) return;
    setEnviando(a.id);
    setMensaje(null);
    try {
      const r = await asistenciaApi.participarEmergente(a.id);
      setMensaje({ ok: true, texto: r.message });
      await cargar();
      onRegistrada?.();
    } catch (err: unknown) {
      setMensaje({ ok: false, texto: mensajeDeError(err, 'No se pudo registrar tu participación.') });
    } finally {
      setEnviando(null);
    }
  };

  if (actividades.length === 0) return null;

  return (
    <div className="bg-white rounded-2xl border border-cato-border shadow-card overflow-hidden">
      <div className="p-4 border-b border-cato-border">
        <h2 className="font-bold text-base text-cato-navy flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-cato-gold" />
          Actividades Emergentes de Pastoral
        </h2>
        <p className="text-xs text-cato-muted mt-0.5">
          Suman horas a tu semestre. No generan pasaje, salvo que Pastoral lo indique.
        </p>
      </div>
      {mensaje && (
        <div
          className={`mx-4 mt-3 px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 border ${
            mensaje.ok ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          {mensaje.ok ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          {mensaje.texto}
        </div>
      )}
      <ul className="divide-y divide-cato-border">
        {actividades.map((a) => (
          <li key={a.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="font-bold text-sm text-cato-navy">{a.nombre}</p>
              <p className="text-xs text-cato-muted">
                {formatoFecha(a.fecha)} · {a.horaInicio} – {a.horaFin} · {a.horasOtorgadas} h
                {a.generaPasaje ? ' · con pasaje' : ''}
              </p>
              {a.lugar && (
                <p className="text-xs text-cato-slate inline-flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3 h-3" />
                  {a.lugar}
                </p>
              )}
            </div>
            {a.miParticipacion ? (
              <span className="text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-0.5 rounded-full self-start sm:self-center">
                Participación registrada
              </span>
            ) : (
              <Button size="sm" variant="cta" disabled={!puedeRegistrar(a.fecha) || enviando !== null} isLoading={enviando === a.id} onClick={() => void participar(a)}>
                Registrar mi participación
              </Button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
};

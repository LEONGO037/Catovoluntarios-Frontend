import { useState, type FC } from 'react';
import { Calendar, User, Users } from 'lucide-react';
import { AlertBanner } from '../../../../components/feedback/AlertBanner';
import { Button } from '../../../../components/ui/Button';
import { Modal } from '../../../../components/ui/Modal';
import { entrevistasApi } from '../../../../services/entrevistas.service';
import { ESTADO_CITA } from '../../constants/entrevistas.constants';
import { useDisponibilidad, useGestionM03, usePostulantesAsignables } from '../../hooks/useAgendaEntrevistas';
import type { FranjaDisponible, PostulanteAsignable } from '../../types/entrevistas.types';
import { formatearFechaHora, hoyEnLaPaz, sumarDias } from '../../utils/fechas';
import { EstadoCarga } from '../EstadoCarga';
import { CalendarioSemanal } from './CalendarioSemanal';

interface ModalAsignarEntrevistaProps {
  franjaInicial?: FranjaDisponible | null;
  onCerrar: () => void;
  onAsignada: () => void;
}

const SELECT =
  'w-full text-xs font-semibold p-2.5 rounded-lg border border-cato-border bg-white text-cato-text focus:ring-2 focus:ring-cato-navy focus:outline-none';

function etiquetaPostulante(p: PostulanteAsignable): string {
  const previa = p.estadoCitaPrevia ? ` · ${ESTADO_CITA[p.estadoCitaPrevia].etiqueta}: nuevo turno` : '';
  return `${p.codigoPostulacion} - ${p.nombreCompleto} (${p.carrera || 'Carrera N/A'})${previa}`;
}

/**
 * P-07 (Administración Pastoral y Catolíderes): agenda un turno a un postulante.
 * Solo se define fecha, hora y postulante: el entrevistador se asigna cuando alguien
 * pulsa "Entrevistar". Lista a quien no tiene cita vigente, o a quien quedó en
 * «No asistió» / «Por reprogramar» (se reutiliza su fila).
 */
export const ModalAsignarEntrevista: FC<ModalAsignarEntrevistaProps> = ({ franjaInicial, onCerrar, onAsignada }) => {
  const semestre = useGestionM03();
  const [semana, setSemana] = useState(() => (franjaInicial ? franjaInicial.inicio.slice(0, 10) : hoyEnLaPaz()));
  const [franja, setFranja] = useState<FranjaDisponible | null>(franjaInicial ?? null);
  const [postulacionId, setPostulacionId] = useState<number | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const disponibilidad = useDisponibilidad(semana);
  const asignables = usePostulantesAsignables();
  const postulantes = asignables.datos ?? [];
  const seleccionado = postulantes.find((p) => p.postulacionId === postulacionId) ?? null;

  const confirmar = async () => {
    if (!franja || postulacionId === null) return;
    setEnviando(true);
    setError(null);
    try {
      await entrevistasApi.agendar(franja.inicio, { postulacionId, semestre });
      onAsignada();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo agendar la entrevista');
      await Promise.all([disponibilidad.recargar(), asignables.recargar()]);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Modal
      isOpen
      onClose={onCerrar}
      maxWidth="4xl"
      title="Agendar entrevista a postulante"
      subtitle="Elige al postulante y el bloque horario. El entrevistador se asigna al pulsar «Entrevistar»."
      footer={
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="outline" onClick={onCerrar} disabled={enviando}>
            Cancelar
          </Button>
          <Button
            variant="primary"
            disabled={!franja || postulacionId === null || enviando}
            isLoading={enviando}
            onClick={confirmar}
          >
            Confirmar y agendar
          </Button>
        </div>
      }
    >
      <div className="space-y-5">
        {error && <AlertBanner type="danger">{error}</AlertBanner>}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-cato-canvas p-4 rounded-xl border border-cato-border">
          <div>
            <label
              htmlFor="postulante-asignable"
              className="mb-1 flex items-center gap-1.5 text-xs font-bold text-cato-navy uppercase tracking-wider"
            >
              <User className="w-3.5 h-3.5 text-cato-gold" /> Postulante (entrevistado)
            </label>
            {asignables.cargando ? (
              <p className="text-xs text-cato-muted">Cargando postulantes…</p>
            ) : asignables.error ? (
              <p className="text-xs text-semaforo-red-text">{asignables.error}</p>
            ) : postulantes.length === 0 ? (
              <AlertBanner type="info">No hay postulantes aptos sin turno en la gestión {semestre}.</AlertBanner>
            ) : (
              <select
                id="postulante-asignable"
                value={postulacionId ?? ''}
                onChange={(e) => setPostulacionId(e.target.value ? Number(e.target.value) : null)}
                className={SELECT}
              >
                <option value="">Selecciona un postulante</option>
                {postulantes.map((p) => (
                  <option key={p.postulacionId} value={p.postulacionId}>
                    {etiquetaPostulante(p)}
                  </option>
                ))}
              </select>
            )}
            {seleccionado && (
              <p className="text-[11px] text-cato-muted mt-1">
                CI: {seleccionado.ci}
                {seleccionado.estadoCitaPrevia &&
                  ` · Cita anterior: ${ESTADO_CITA[seleccionado.estadoCitaPrevia].etiqueta}. Se registrará el nuevo turno sobre la misma cita.`}
              </p>
            )}
          </div>

          <div>
            <span className="mb-1 flex items-center gap-1.5 text-xs font-bold text-cato-navy uppercase tracking-wider">
              <Users className="w-3.5 h-3.5 text-cato-gold" /> Capacidad del bloque
            </span>
            {franja ? (
              <p className="text-sm font-semibold text-cato-text" data-testid="cupos-bloque">
                Cupos libres: {franja.libres} de {franja.capacidad}
              </p>
            ) : (
              <p className="text-xs text-cato-muted">Elige un bloque en el calendario para ver sus cupos.</p>
            )}
            <p className="text-[11px] text-cato-muted mt-1">
              Cada bloque admite tantas entrevistas como entrevistadores activos haya en la gestión (máximo 4).
            </p>
          </div>
        </div>

        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <span className="text-xs font-bold text-cato-navy uppercase tracking-wider flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-cato-gold" /> Fecha y bloque
            </span>
            {franja && (
              <span className="text-xs font-bold text-semaforo-green-text bg-semaforo-green-bg px-2.5 py-1 rounded-md border border-semaforo-green-border capitalize">
                {formatearFechaHora(franja.inicio)}
              </span>
            )}
          </div>

          <EstadoCarga
            cargando={disponibilidad.cargando && !disponibilidad.datos}
            error={disponibilidad.error}
            onReintentar={disponibilidad.recargar}
          />
          {disponibilidad.datos && (
            <CalendarioSemanal
              disponibilidad={disponibilidad.datos}
              onCambiarSemana={(d) => setSemana(sumarDias(disponibilidad.datos?.semanaInicio ?? semana, d))}
              mostrarEntrevistadores
              franjaSeleccionada={franja?.inicio ?? null}
              onSeleccionarFranja={setFranja}
            />
          )}
        </div>
      </div>
    </Modal>
  );
};

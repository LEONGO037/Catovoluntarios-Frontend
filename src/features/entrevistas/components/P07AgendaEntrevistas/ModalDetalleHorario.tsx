import { useEffect, useState } from 'react';
import { Modal } from '../../../../components/ui/Modal';
import { Button } from '../../../../components/ui/Button';
import { entrevistasApi } from '../../../../services/entrevistas.service';
import { ESTADO_CITA } from '../../constants/entrevistas.constants';
import { useGestionM03, usePostulantesAsignables } from '../../hooks/useAgendaEntrevistas';
import type { CitaVista, FranjaDisponible } from '../../types/entrevistas.types';
import { formatearFechaHora } from '../../utils/fechas';
import { PostulanteTextCombobox } from './PostulanteTextCombobox';

export function ModalDetalleHorario({ franja, onCerrar, onActualizada }: {
  franja: FranjaDisponible; onCerrar: () => void; onActualizada: () => Promise<void>;
}) {
  const semestre = useGestionM03();
  const asignables = usePostulantesAsignables();
  const [citas, setCitas] = useState<CitaVista[]>([]);
  const [cargando, setCargando] = useState(true);
  const [agregando, setAgregando] = useState(false);
  const [seleccion, setSeleccion] = useState<number | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [revision, setRevision] = useState(0);
  const fecha = new Date(new Date(franja.inicio).getTime() - 4 * 60 * 60 * 1000).toISOString().slice(0, 10);
  useEffect(() => {
    let vigente = true;
    setCargando(true);
    entrevistasApi.citasDelDia(fecha, semestre).then(
      (res) => { if (vigente) setCitas(res.citas.filter((c) => c.hora === franja.hora)); },
      (e: Error) => { if (vigente) setError(e.message); },
    ).finally(() => { if (vigente) setCargando(false); });
    return () => { vigente = false; };
  }, [fecha, franja.hora, semestre, revision]);
  const puedeAgregar = !franja.pasada && new Date(franja.inicio).getTime() > Date.now() && franja.libres > 0;
  async function agendar() {
    if (!puedeAgregar || seleccion === null || guardando) return;
    setGuardando(true);
    setError('');
    try {
      await entrevistasApi.agendar(franja.inicio, { postulacionId: seleccion, semestre });
      setMensaje('Entrevista agendada correctamente.');
      setAgregando(false);
      setSeleccion(null);
      setRevision((r) => r + 1);
      await Promise.all([onActualizada(), asignables.recargar()]);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo agendar la entrevista.');
      await Promise.all([onActualizada(), asignables.recargar()]);
    } finally { setGuardando(false); }
  }
  return <Modal isOpen onClose={() => { if (!guardando) onCerrar(); }}
    title="Citas del horario" subtitle={formatearFechaHora(franja.inicio)} maxWidth="xl">
    <div className="space-y-4">
      <p className="text-sm text-cato-muted">{franja.libres} cupos disponibles de {franja.capacidad}</p>
      {error && <p role="alert" className="text-semaforo-red-text">{error}</p>}
      {mensaje && <p role="status" className="badge-semaforo-green">{mensaje}</p>}
      {cargando ? <p role="status">Cargando citas…</p> : citas.length === 0 ? <p className="text-cato-muted">No hay entrevistas agendadas en este horario.</p> :
        <ul className="divide-y divide-cato-border">{citas.map((c) => <li key={c.id} className="py-3">
          <p className="font-bold text-cato-navy">{c.postulante.nombreCompleto}</p>
          <p className="text-xs text-cato-muted">CI {c.postulante.ci}</p>
          <span className={ESTADO_CITA[c.estado].clase}>{ESTADO_CITA[c.estado].etiqueta}</span>
        </li>)}</ul>}
      {puedeAgregar && !agregando && <Button variant="cta" onClick={() => { setAgregando(true); setMensaje(''); }}>Agregar postulante a este horario</Button>}
      {puedeAgregar && agregando && <section className="rounded-xl border border-cato-border bg-cato-canvas p-4 space-y-3">
        {asignables.cargando ? <p>Cargando postulantes…</p> : asignables.error ? <p role="alert">{asignables.error}</p> :
          !asignables.datos?.length ? <p>No hay postulantes disponibles para asignar.</p> :
          <PostulanteTextCombobox postulantes={asignables.datos} onSeleccionar={setSeleccion} disabled={guardando} />}
        <div className="flex justify-end gap-2">
          <Button variant="outline" disabled={guardando} onClick={() => { setAgregando(false); setSeleccion(null); }}>Cancelar</Button>
          <Button disabled={seleccion === null || guardando} isLoading={guardando} onClick={() => void agendar()}>Confirmar cita</Button>
        </div>
      </section>}
      {!puedeAgregar && <p className="text-sm text-cato-muted">{franja.pasada ? 'Este horario ya pasó.' : 'No hay cupos disponibles en este horario.'}</p>}
    </div>
  </Modal>;
}

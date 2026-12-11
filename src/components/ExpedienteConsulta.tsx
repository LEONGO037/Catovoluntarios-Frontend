import { useEffect, useState } from 'react';
import { ExpedientePostulanteDrawer } from '../features/admision/components/ExpedientePostulanteDrawer';
import type { Postulacion } from '../features/admision/types/postulacion.types';
import type { DetalleEntrevista } from '../features/entrevistas/types/entrevistas.types';
import { DICTAMEN_ENTREVISTA } from '../features/entrevistas/constants/entrevistas.constants';
import { postulacionesApi } from '../services/postulaciones.service';
import { entrevistasApi } from '../services/entrevistas.service';
import { useAuth } from '../features/auth/hooks/useAuth';
import { Modal } from './ui/Modal';

export function ExpedienteConsulta({ postulacionId, entrevistaId, onCerrar }: {
  postulacionId?: number; entrevistaId?: number; onCerrar: () => void;
}) {
  const { user } = useAuth();
  const rol = user?.rol === 'ADMIN_PASTORAL' ? 'ADMIN_PASTORAL' : 'CATOLIDER';
  const [postulacion, setPostulacion] = useState<Postulacion>();
  const [entrevista, setEntrevista] = useState<DetalleEntrevista>();
  const [error, setError] = useState('');
  const [errorEntrevista, setErrorEntrevista] = useState('');
  useEffect(() => {
    let vigente = true;
    async function cargar() {
      let detalle: DetalleEntrevista | undefined;
      if (entrevistaId) {
        try {
          detalle = await entrevistasApi.detalle(entrevistaId);
          if (vigente) setEntrevista(detalle);
        } catch (e) { if (vigente) setErrorEntrevista(e instanceof Error ? e.message : 'No se pudo cargar la entrevista.'); }
      }
      const id = postulacionId ?? detalle?.cita.postulante.postulacionId;
      if (!id) { if (vigente) setError('No hay una postulación vinculada a este expediente.'); return; }
      try {
        const datos = await postulacionesApi.obtenerPorId(id, rol);
        if (vigente) setPostulacion(datos);
      } catch (e) { if (vigente) setError(e instanceof Error ? e.message : 'No se pudo cargar la postulación.'); }
    }
    void cargar();
    return () => { vigente = false; };
  }, [postulacionId, entrevistaId, rol]);

  if (!postulacion) return <Modal isOpen onClose={onCerrar} title="Expediente del postulante">
    <p role={error ? 'alert' : 'status'} className="text-sm text-cato-muted">{error || 'Cargando expediente…'}</p>
  </Modal>;
  const f = entrevista?.ficha;
  const campos = f ? [
    ['Entrevistador', entrevista?.cita.catoliderNombre],
    ['Estado de la ficha', f.finalizadaEn ? 'Finalizada' : 'Borrador'],
    ['Motivación', f.observacionesMotivacion], ['Transporte', f.manejoTransporte],
    ['Disponibilidad semanal', f.tiempoSemanal], ['Compromiso', f.observacionesCompromiso],
    ['Trabajo en equipo', f.observacionesTrabajoEquipo], ['Apertura religiosa (1–10)', f.aperturaReligiosaEscala],
    ['Recomendaciones', f.observacionesRecomendaciones], ['Proyecto sugerido', f.proyectoReceptorSugeridoNombre],
    ['Veredicto', f.dictamen ? DICTAMEN_ENTREVISTA[f.dictamen].etiqueta : null],
    ['Horarios disponibles', f.horariosDisponibles.map((h) => h.dia + ': ' + h.horaInicio + ' – ' + h.horaFin).join('\n')],
  ] : [];
  return <ExpedientePostulanteDrawer postulacion={postulacion} abierto onCerrar={onCerrar} userRol={rol}
    soloLectura onActualizarEstado={async () => {}} contenidoEntrevista={
      errorEntrevista ? <p role="alert">{errorEntrevista}</p> : !f ? <p>No hay una entrevista registrada para esta postulación.</p> :
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {campos.map(([titulo, valor]) => <section key={titulo} className="rounded-2xl border border-cato-border bg-cato-canvas p-5">
          <h3 className="font-bold uppercase text-xs text-cato-slate mb-2">{titulo}</h3>
          <p className="text-sm text-cato-navy whitespace-pre-wrap break-words">{valor ?? 'No registrado'}</p>
        </section>)}
      </div>
    } />;
}

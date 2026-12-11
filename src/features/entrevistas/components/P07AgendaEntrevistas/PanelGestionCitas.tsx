import { useState } from 'react';
import { useDisponibilidad } from '../../hooks/useAgendaEntrevistas';
import type { FranjaDisponible } from '../../types/entrevistas.types';
import { hoyEnLaPaz, sumarDias } from '../../utils/fechas';
import { EstadoCarga } from '../EstadoCarga';
import { CalendarioSemanal } from './CalendarioSemanal';
import { ModalDetalleHorario } from './ModalDetalleHorario';

export function PanelGestionCitas() {
  const [dia, setDia] = useState(hoyEnLaPaz);
  const disponibilidad = useDisponibilidad(dia);
  const [seleccion, setSeleccion] = useState<FranjaDisponible | null>(null);
  const franja = disponibilidad.datos?.dias.flatMap((d) => d.franjas).find((f) => f.inicio === seleccion?.inicio) ?? seleccion;
  return <div className="space-y-6">
    <p className="text-sm text-cato-muted">Selecciona un horario para consultar sus citas y agregar un postulante. La asistencia y la reasignación se gestionan en Ficha de entrevista.</p>
    <EstadoCarga cargando={disponibilidad.cargando && !disponibilidad.datos} error={disponibilidad.error} onReintentar={disponibilidad.recargar} />
    {disponibilidad.datos && <CalendarioSemanal
      disponibilidad={disponibilidad.datos}
      onCambiarSemana={(d) => setDia(sumarDias(disponibilidad.datos?.semanaInicio ?? dia, d))}
      mostrarEntrevistadores permitirInspeccion onSeleccionarFranja={setSeleccion}
    />}
    {franja && <ModalDetalleHorario key={franja.inicio} franja={franja}
      onCerrar={() => setSeleccion(null)} onActualizada={disponibilidad.recargar} />}
  </div>;
}

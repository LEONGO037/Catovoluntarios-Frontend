import { useState, type FC } from 'react';
import { Button } from '../../../../components/ui/Button';
import { Input } from '../../../../components/ui/Input';
import { Modal } from '../../../../components/ui/Modal';
import type { DiaPsicologia, GuardarDiaPayload } from '../../types/entrevistas.types';

interface ModalDiaPsicologicoProps {
  numero: number;
  dia: DiaPsicologia | null;
  guardando: boolean;
  onCerrar: () => void;
  onGuardar: (datos: GuardarDiaPayload) => void;
}

/** Define la fecha y el rango horario del día psicológico 1 o 2 (solo Administración Pastoral). */
export const ModalDiaPsicologico: FC<ModalDiaPsicologicoProps> = ({ numero, dia, guardando, onCerrar, onGuardar }) => {
  const [fecha, setFecha] = useState(dia?.fecha ?? '');
  const [horaInicio, setHoraInicio] = useState(dia?.horaInicio ?? '08:30');
  const [horaFin, setHoraFin] = useState(dia?.horaFin ?? '12:30');
  const error =
    fecha && horaInicio && horaFin && horaFin <= horaInicio ? 'La hora de fin debe ser posterior a la de inicio.' : null;
  const valido = Boolean(fecha && horaInicio && horaFin) && !error;

  return (
    <Modal
      isOpen
      onClose={onCerrar}
      maxWidth="md"
      title={`Día psicológico ${numero}`}
      subtitle="Fecha y rango horario en que se atiende a los postulantes citados"
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onCerrar} disabled={guardando}>
            Cancelar
          </Button>
          <Button
            variant="primary"
            disabled={!valido || guardando}
            isLoading={guardando}
            onClick={() => onGuardar({ fecha, horaInicio, horaFin })}
          >
            Guardar día
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        <Input label="Fecha" type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} required />
        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Hora de inicio"
            type="time"
            value={horaInicio}
            onChange={(e) => setHoraInicio(e.target.value)}
            required
          />
          <Input label="Hora de fin" type="time" value={horaFin} onChange={(e) => setHoraFin(e.target.value)} required />
        </div>
        {error && <p className="text-xs text-semaforo-red-text">{error}</p>}
      </div>
    </Modal>
  );
};

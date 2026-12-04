import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MatrizCitasCatolider } from '../../../src/features/entrevistas/components/P07AgendaEntrevistas/MatrizCitasCatolider';
import { CATOLIDERES, crearCita } from '../dobles/fixtures';

const HORAS = ['12:00', '12:30', '13:00'];
const CAPACIDAD = { '12:00': 2, '12:30': 2, '13:00': 2 };

const CITAS = [
  crearCita({ id: 1, hora: '12:00', catoliderId: null, catoliderNombre: null, estado: 'PROGRAMADA' }),
  crearCita({ id: 2, hora: '12:00', catoliderId: 3, estado: 'ASISTIO' }),
  crearCita({ id: 3, hora: '12:30', catoliderId: 2, estado: 'NO_ASISTIO' }),
  crearCita({ id: 4, hora: '13:00', catoliderId: null, catoliderNombre: null, estado: 'REPROGRAMADA' }),
];

function renderizar(citas = CITAS, capacidad: Record<string, number> = CAPACIDAD) {
  return render(
    <MatrizCitasCatolider horas={HORAS} catolideres={CATOLIDERES} citas={citas} capacidadPorHora={capacidad} />,
  );
}

describe('MatrizCitasCatolider — citas sin entrevistador fijo (componente)', () => {
  it('las citas sin entrevistador aparecen en «Pendiente de entrevistador»', () => {
    renderizar();
    expect(screen.getByRole('columnheader', { name: 'Pendiente de entrevistador' })).toBeInTheDocument();
    expect(within(screen.getByTestId('pendientes-12:00')).getByText('Programada')).toBeInTheDocument();
    expect(within(screen.getByTestId('pendientes-12:30')).getByText('—')).toBeInTheDocument();
  });

  it('marca la celda del entrevistador con el estado de su cita', () => {
    const { container } = renderizar();
    const estados = [...container.querySelectorAll('td[data-estado]')].map((c) => c.getAttribute('data-estado'));
    // Por hora: [Ana, Bruno]
    expect(estados).toEqual(['LIBRE', 'ASISTIO', 'NO_ASISTIO', 'LIBRE', 'LIBRE', 'LIBRE']);
  });

  it('usa la capacidad de cada bloque que envía el backend; la cita por reprogramar libera su cupo', () => {
    renderizar(CITAS, { '12:00': 2, '12:30': 3, '13:00': 1 });
    expect(screen.getByTestId('cupos-12:00')).toHaveTextContent('2/2');
    expect(screen.getByTestId('cupos-12:30')).toHaveTextContent('1/3');
    expect(screen.getByTestId('cupos-13:00')).toHaveTextContent('0/1');
  });

  it('totaliza las citas del día por entrevistador y las pendientes', () => {
    renderizar();
    expect(screen.getByTestId('total-catolider-2')).toHaveTextContent('1');
    expect(screen.getByTestId('total-catolider-3')).toHaveTextContent('1');
    expect(screen.getByTestId('total-pendientes')).toHaveTextContent('1');
  });

  it('avisa si no hay Catolíderes activos en la gestión', () => {
    render(<MatrizCitasCatolider horas={['12:00']} catolideres={[]} citas={[]} capacidadPorHora={{ '12:00': 0 }} />);
    expect(screen.getByText(/No hay Catolíderes activos/)).toBeInTheDocument();
  });
});

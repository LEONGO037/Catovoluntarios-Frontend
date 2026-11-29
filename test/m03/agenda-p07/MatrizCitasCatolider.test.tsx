import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MatrizCitasCatolider } from '../../../src/features/entrevistas/components/P07AgendaEntrevistas/MatrizCitasCatolider';
import { CATOLIDERES, crearCita } from '../dobles/fixtures';

const CITAS = [
  crearCita({ id: 1, hora: '12:00', catoliderId: 2, estado: 'PROGRAMADA' }),
  crearCita({ id: 2, hora: '12:00', catoliderId: 3, estado: 'ASISTIO' }),
  crearCita({ id: 3, hora: '12:30', catoliderId: 2, estado: 'NO_ASISTIO' }),
  crearCita({ id: 4, hora: '13:00', catoliderId: 3, estado: 'REPROGRAMADA' }),
];

describe('MatrizCitasCatolider — bloques por entrevistador (componente)', () => {
  it('marca cada celda con el estado de su cita', () => {
    const { container } = render(
      <MatrizCitasCatolider horas={['12:00', '12:30', '13:00']} catolideres={CATOLIDERES} citas={CITAS} />,
    );
    const estados = [...container.querySelectorAll('td[data-estado]')].map((c) => c.getAttribute('data-estado'));
    expect(estados).toEqual(['PROGRAMADA', 'ASISTIO', 'NO_ASISTIO', 'LIBRE', 'LIBRE', 'REPROGRAMADA']);
  });

  it('suma los cupos usados por bloque; la cita por reprogramar libera su bloque', () => {
    render(<MatrizCitasCatolider horas={['12:00', '12:30', '13:00']} catolideres={CATOLIDERES} citas={CITAS} />);
    expect(screen.getByTestId('cupos-12:00')).toHaveTextContent('2/2');
    expect(screen.getByTestId('cupos-12:30')).toHaveTextContent('1/2');
    expect(screen.getByTestId('cupos-13:00')).toHaveTextContent('0/2');
  });

  it('totaliza las citas del día por Catolíder', () => {
    render(<MatrizCitasCatolider horas={['12:00', '12:30', '13:00']} catolideres={CATOLIDERES} citas={CITAS} />);
    expect(screen.getByTestId('total-catolider-2')).toHaveTextContent('2');
    expect(screen.getByTestId('total-catolider-3')).toHaveTextContent('1');
  });

  it('avisa si no hay Catolíderes activos en la gestión', () => {
    render(<MatrizCitasCatolider horas={['12:00']} catolideres={[]} citas={[]} />);
    expect(screen.getByText(/No hay Catolíderes activos/)).toBeInTheDocument();
  });
});

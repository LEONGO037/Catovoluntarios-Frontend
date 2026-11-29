import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import {
  CalendarioSemanal,
  estadoFranja,
} from '../../../src/features/entrevistas/components/P07AgendaEntrevistas/CalendarioSemanal';
import { crearDisponibilidad, crearFranja } from '../dobles/fixtures';

function bloque(hora: string): HTMLButtonElement {
  return screen.getByRole('button', { name: new RegExp(`2026-11-23 ${hora}`) }) as HTMLButtonElement;
}

describe('CalendarioSemanal — ocupación de bloques de 30 min (componente)', () => {
  it('clasifica cada bloque como libre, parcial, lleno o pasado', () => {
    expect(estadoFranja(crearFranja())).toBe('libre');
    expect(estadoFranja(crearFranja({ ocupadas: 1, libres: 1 }))).toBe('parcial');
    expect(estadoFranja(crearFranja({ ocupadas: 2, libres: 0 }))).toBe('lleno');
    expect(estadoFranja(crearFranja({ pasada: true }))).toBe('pasada');
  });

  it('pinta cada bloque con su estado y sus cupos usados', () => {
    render(<CalendarioSemanal disponibilidad={crearDisponibilidad()} onCambiarSemana={vi.fn()} />);
    expect(bloque('12:00')).toHaveAttribute('data-estado', 'libre');
    expect(bloque('12:30')).toHaveAttribute('data-estado', 'parcial');
    expect(bloque('13:00')).toHaveAttribute('data-estado', 'lleno');
    expect(bloque('13:30')).toHaveAttribute('data-estado', 'pasada');
    expect(bloque('12:30')).toHaveTextContent('1/2');
    expect(bloque('12:30')).toHaveTextContent('1 libre');
    expect(screen.getByText(/2 entrevistador\(es\) por bloque/)).toBeInTheDocument();
  });

  it('muestra las iniciales de los entrevistadores ocupados solo en modo personal', () => {
    const { rerender } = render(
      <CalendarioSemanal disponibilidad={crearDisponibilidad()} onCambiarSemana={vi.fn()} mostrarEntrevistadores />,
    );
    expect(screen.getAllByTitle('Ana Quispe')).toHaveLength(2);
    expect(screen.getByTitle('Bruno Mamani')).toHaveTextContent('BM');

    rerender(<CalendarioSemanal disponibilidad={crearDisponibilidad()} onCambiarSemana={vi.fn()} />);
    expect(screen.queryByTitle('Ana Quispe')).not.toBeInTheDocument();
  });

  it('solo permite elegir bloques con cupo y futuros', () => {
    const onSeleccionarFranja = vi.fn();
    render(
      <CalendarioSemanal
        disponibilidad={crearDisponibilidad()}
        onCambiarSemana={vi.fn()}
        onSeleccionarFranja={onSeleccionarFranja}
      />,
    );
    fireEvent.click(bloque('12:30'));
    expect(onSeleccionarFranja).toHaveBeenCalledWith(expect.objectContaining({ hora: '12:30' }));
    expect(bloque('13:00')).toBeDisabled();
    expect(bloque('13:30')).toBeDisabled();
  });

  it('resume los cupos libres del día en la cabecera', () => {
    render(<CalendarioSemanal disponibilidad={crearDisponibilidad()} onCambiarSemana={vi.fn()} />);
    // 2 (12:00) + 1 (12:30) + 0 (13:00) y el bloque pasado no cuenta
    expect(screen.getByText('3 cupos libres')).toBeInTheDocument();
  });
});

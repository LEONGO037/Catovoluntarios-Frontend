import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import {
  PoblacionesMultiSelect,
  TAMANO_MAXIMO_PDF,
  validarInforme,
} from '../../../src/features/entrevistas/components/P09EvaluacionEsre/ComponentesEsre';

const NOMBRE = 'Informe_Psicologico_1000004.pdf';

describe('Componentes de la evaluación E-SRE (unitarias y de componente)', () => {
  describe('validarInforme', () => {
    it('acepta el PDF con el nombre exigido', () => {
      expect(validarInforme(new File(['%PDF-1.4'], NOMBRE, { type: 'application/pdf' }), NOMBRE)).toBeNull();
    });

    it('rechaza un nombre distinto', () => {
      expect(validarInforme(new File(['%PDF-1.4'], 'informe.pdf', { type: 'application/pdf' }), NOMBRE)).toMatch(
        /debe llamarse exactamente/,
      );
    });

    it('rechaza un archivo que no es PDF', () => {
      expect(validarInforme(new File(['x'], NOMBRE, { type: 'image/png' }), NOMBRE)).toBe('El archivo debe ser un PDF');
    });

    it('rechaza un PDF de más de 10 MB', () => {
      const archivo = new File(['%PDF'], NOMBRE, { type: 'application/pdf' });
      Object.defineProperty(archivo, 'size', { value: TAMANO_MAXIMO_PDF + 1 });
      expect(validarInforme(archivo, NOMBRE)).toMatch(/10 MB/);
    });
  });

  describe('PoblacionesMultiSelect', () => {
    it('agrega y quita poblaciones al marcarlas', () => {
      const onCambiar = vi.fn();
      const { rerender } = render(<PoblacionesMultiSelect valor={[]} onCambiar={onCambiar} />);
      fireEvent.click(screen.getByLabelText('Adultos mayores'));
      expect(onCambiar).toHaveBeenLastCalledWith(['ADULTOS_MAYORES']);

      rerender(<PoblacionesMultiSelect valor={['ADULTOS_MAYORES', 'DISCAPACIDAD']} onCambiar={onCambiar} />);
      fireEvent.click(screen.getByLabelText('Adultos mayores'));
      expect(onCambiar).toHaveBeenLastCalledWith(['DISCAPACIDAD']);
    });

    it('muestra las 6 poblaciones del catálogo y el error de obligatoriedad', () => {
      render(<PoblacionesMultiSelect valor={[]} onCambiar={vi.fn()} error="Selecciona al menos una población sugerida" />);
      expect(screen.getAllByRole('checkbox')).toHaveLength(6);
      expect(screen.getByText('Selecciona al menos una población sugerida')).toBeInTheDocument();
    });
  });
});

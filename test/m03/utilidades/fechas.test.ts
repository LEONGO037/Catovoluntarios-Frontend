import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  formatearDia,
  formatearDiaCorto,
  formatearFechaHora,
  hoyEnLaPaz,
  sumarDias,
} from '../../../src/features/entrevistas/utils/fechas';

describe('fechas — utilidades de fecha de M03 (unitarias)', () => {
  afterEach(() => vi.useRealTimers());

  it('hoyEnLaPaz usa la zona horaria de La Paz y no la del navegador', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-11-24T02:30:00.000Z')); // 23/11 22:30 en La Paz
    expect(hoyEnLaPaz()).toBe('2026-11-23');
  });

  it('sumarDias cruza meses y años', () => {
    expect(sumarDias('2026-11-30', 1)).toBe('2026-12-01');
    expect(sumarDias('2026-12-31', 1)).toBe('2027-01-01');
    expect(sumarDias('2026-11-23', -7)).toBe('2026-11-16');
  });

  it('formatea el día en español', () => {
    expect(formatearDia('2026-11-23')).toMatch(/lunes/i);
    expect(formatearDia('2026-11-23')).toMatch(/23 de noviembre/i);
    expect(formatearDiaCorto('2026-11-23')).toEqual({ nombre: expect.stringMatching(/lun/i), numero: '23' });
  });

  it('muestra la fecha y hora de un instante en hora de La Paz', () => {
    const texto = formatearFechaHora('2026-11-23T16:00:00.000Z');
    expect(texto).toMatch(/23 de noviembre de 2026/i);
    expect(texto).toContain('12:00');
  });
});

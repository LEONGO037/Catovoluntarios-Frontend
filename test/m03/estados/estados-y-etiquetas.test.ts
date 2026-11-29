import { describe, expect, it } from 'vitest';
import { BAREMO_PENDIENTE, interpretarPuntaje } from '../../../src/features/entrevistas/constants/baremos-esre';
import { DICTAMEN_PSICOLOGICO, ESTADO_CITA } from '../../../src/features/entrevistas/constants/entrevistas.constants';
import { esTransicionValida, puedeReprogramarse } from '../../../src/features/entrevistas/utils/transiciones-cita';

describe('Estados de cita y etiquetas del documento (unitarias)', () => {
  it('los estados de cita son los del documento, sin FALTO ni CANCELADA', () => {
    expect(Object.keys(ESTADO_CITA)).toEqual(['PROGRAMADA', 'ASISTIO', 'NO_ASISTIO', 'REPROGRAMADA']);
    expect(ESTADO_CITA.NO_ASISTIO.etiqueta).toBe('No asistió');
  });

  it('el dictamen psicológico se muestra como Apto / Observado / No apto', () => {
    expect(DICTAMEN_PSICOLOGICO.APROBADO.etiqueta).toBe('Apto');
    expect(DICTAMEN_PSICOLOGICO.OBSERVADO.etiqueta).toBe('Observado');
    expect(DICTAMEN_PSICOLOGICO.NO_HABILITADO.etiqueta).toBe('No apto');
  });

  it('las transiciones del frontend coinciden con las del backend', () => {
    expect(esTransicionValida('PROGRAMADA', 'NO_ASISTIO', false)).toBe(true);
    expect(esTransicionValida('NO_ASISTIO', 'ASISTIO', false)).toBe(true);
    expect(esTransicionValida('REPROGRAMADA', 'ASISTIO', false)).toBe(false);
    expect(esTransicionValida('ASISTIO', 'REPROGRAMADA', false)).toBe(false);
    expect(esTransicionValida('PROGRAMADA', 'ASISTIO', true)).toBe(false);
  });

  it('solo se reprograman citas sin ficha a las que no se asistió', () => {
    expect(puedeReprogramarse('NO_ASISTIO', false)).toBe(true);
    expect(puedeReprogramarse('REPROGRAMADA', false)).toBe(true);
    expect(puedeReprogramarse('ASISTIO', false)).toBe(false);
    expect(puedeReprogramarse('PROGRAMADA', true)).toBe(false);
  });

  it('mientras no haya baremos oficiales se informa «Baremo pendiente» sin inventar niveles', () => {
    expect(interpretarPuntaje('global', 82)).toBe(BAREMO_PENDIENTE);
    expect(interpretarPuntaje('eficacia', null)).toBeNull();
  });
});

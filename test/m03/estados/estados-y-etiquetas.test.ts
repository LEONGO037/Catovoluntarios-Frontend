import { describe, expect, it } from 'vitest';
import {
  DICTAMEN_ENTREVISTA,
  DICTAMEN_PSICOLOGICO,
  ESTADO_CITA,
} from '../../../src/features/entrevistas/constants/entrevistas.constants';
import { validarInforme } from '../../../src/features/entrevistas/utils/informe';
import { esTransicionValida, puedeReprogramarse } from '../../../src/features/entrevistas/utils/transiciones-cita';

describe('Estados de cita y etiquetas del documento (unitarias)', () => {
  it('los estados de cita son los del documento, sin FALTO ni CANCELADA', () => {
    expect(Object.keys(ESTADO_CITA)).toEqual(['PROGRAMADA', 'ASISTIO', 'NO_ASISTIO', 'REPROGRAMADA']);
    expect(ESTADO_CITA.NO_ASISTIO.etiqueta).toBe('No asistió');
  });

  it('el veredicto de entrevista se muestra como Apto / Observado / No Apto sin renombrar los valores', () => {
    expect(DICTAMEN_ENTREVISTA.RECOMENDADO.etiqueta).toBe('Apto');
    expect(DICTAMEN_ENTREVISTA.RECOMENDADO_CON_OBSERVACION.etiqueta).toBe('Observado');
    expect(DICTAMEN_ENTREVISTA.NO_RECOMENDADO.etiqueta).toBe('No Apto');
  });

  it('el dictamen psicológico se muestra como Aprobado / Observado / Rechazado sin renombrar los valores', () => {
    expect(DICTAMEN_PSICOLOGICO.APROBADO.etiqueta).toBe('Aprobado');
    expect(DICTAMEN_PSICOLOGICO.OBSERVADO.etiqueta).toBe('Observado');
    expect(DICTAMEN_PSICOLOGICO.NO_HABILITADO.etiqueta).toBe('Rechazado');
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

  it('el informe psicológico acepta Word o PDF de hasta 10 MB', () => {
    const archivo = (nombre: string, tamano = 10) => new File([new Uint8Array(tamano)], nombre);
    expect(validarInforme(archivo('Informe Ana.pdf'))).toBeNull();
    expect(validarInforme(archivo('informe.DOCX'))).toBeNull();
    expect(validarInforme(archivo('informe.doc'))).toBeNull();
    expect(validarInforme(archivo('foto.png'))).toMatch(/Word .* o PDF/);
    expect(validarInforme(archivo('sin-extension'))).toMatch(/Word .* o PDF/);
    expect(validarInforme(archivo('grande.pdf', 10 * 1024 * 1024 + 1))).toMatch(/10 MB/);
  });
});

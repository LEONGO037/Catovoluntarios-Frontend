import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { apiClient } from '../../src/services/api.client';
import { cierre } from '../../src/features/semaforos/services/cierre-semestral.service';

vi.mock('../../src/services/api.client', () => ({ apiClient: { getBlob: vi.fn() } }));

describe('Descarga del certificado Word', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
    vi.stubGlobal('URL', { createObjectURL: vi.fn(() => 'blob:certificado'), revokeObjectURL: vi.fn() });
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    vi.mocked(apiClient.getBlob).mockResolvedValue(new Blob(['docx']));
  });
  afterEach(() => {
    vi.runAllTimers();
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('reutiliza el Word preparado sin una segunda petición al descargar', async () => {
    const preparado = cierre.prepararWord(7, '2/2026', 3);
    await cierre.descargarWord(7, '2/2026', 3, preparado);
    expect(apiClient.getBlob).toHaveBeenCalledTimes(1);
    expect(apiClient.getBlob).toHaveBeenCalledWith('/semaforos/certificados/7/word?semestre=2%2F2026&proyectoId=3');
    expect(HTMLAnchorElement.prototype.click).toHaveBeenCalledTimes(1);
  });

  it('permite descargar sin precarga y libera la URL temporal', async () => {
    await cierre.descargarWord(8, '1/2027', 4);
    expect(apiClient.getBlob).toHaveBeenCalledWith('/semaforos/certificados/8/word?semestre=1%2F2027&proyectoId=4');
    vi.runAllTimers();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:certificado');
  });
});

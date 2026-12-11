import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { P21FeedbackCertificados } from '../../src/features/semaforos/components/P21FeedbackCertificados/P21FeedbackCertificados';
import { cierre } from '../../src/features/semaforos/services/cierre-semestral.service';
import { semaforosService } from '../../src/features/semaforos/services/semaforos.service';

vi.mock('../../src/components/layout/active-semester', () => ({ useActiveSemester: () => '2/2026' }));
vi.mock('../../src/features/semaforos/services/cierre-semestral.service', () => ({
  cierre: { solicitudes: vi.fn(), prepararWord: vi.fn(), descargarWord: vi.fn(), subirPdf: vi.fn() },
}));
vi.mock('../../src/features/semaforos/services/semaforos.service', () => ({
  semaforosService: { generarPlantillaCertificado: vi.fn() },
}));

describe('Solicitudes de certificados del administrador', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(cierre.solicitudes).mockResolvedValue([]);
    vi.mocked(cierre.prepararWord).mockResolvedValue(new Blob(['docx']));
    vi.mocked(cierre.subirPdf).mockResolvedValue({});
    vi.mocked(semaforosService.generarPlantillaCertificado).mockResolvedValue({
      usuarioId: 42, nombreCompleto: 'Ana Pérez', ci: '123', carrera: 'Ingeniería',
      proyectoReceptor: 'Centro', semestre: '2/2026', horasCumplidas: 40,
      fechaEmision: 'diciembre de 2026', actividadesRealizadas: '', textoPreformateadoCopiar: '',
    });
  });
  afterEach(cleanup);

  it('no muestra personas ni permite generar certificados cuando no existen solicitudes', async () => {
    render(<P21FeedbackCertificados />);
    await screen.findByText('Todavía no hay solicitudes de certificados en esta gestión.');
    expect(cierre.prepararWord).not.toHaveBeenCalled();
    expect(screen.queryByText('Certificados de Fundaciones')).toBeNull();
    expect(screen.queryByRole('button', { name: /Descargar Word/ })).toBeNull();
  });

  it('prepara el Word y entrega el PDF a la solicitud seleccionada', async () => {
    vi.mocked(cierre.solicitudes).mockResolvedValue([
      { id: 9, usuarioId: 42, semestre: '2/2026', proyectoId: 3, proyectoNombre: 'Centro', estado: 'SOLICITADO', nombreCompleto: 'Ana Pérez' },
    ]);
    render(<P21FeedbackCertificados />);
    await screen.findByRole('button', { name: 'Subir certificado firmado' });
    await waitFor(() => expect(cierre.prepararWord).toHaveBeenCalledWith(42, '2/2026', 3));
    const archivo = new File(['%PDF-1.4'], 'firmado.pdf', { type: 'application/pdf' });
    fireEvent.change(screen.getByLabelText('Certificado firmado'), { target: { files: [archivo] } });
    await waitFor(() => expect(cierre.subirPdf).toHaveBeenCalledWith(9, archivo));
    await screen.findByText('Certificado entregado a Ana Pérez.');
    expect(screen.getByRole('button', { name: 'Reemplazar certificado firmado' })).toBeDefined();
  });
});

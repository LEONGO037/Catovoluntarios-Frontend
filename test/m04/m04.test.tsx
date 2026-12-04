import '@testing-library/jest-dom/vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthContext } from '../../src/features/auth/context/auth-context-def';
import type { AuthContextType } from '../../src/features/auth/context/auth-context-def';
import { ActiveSemesterContext } from '../../src/components/layout/active-semester';
import { PortalCargaDocumental } from '../../src/features/documentos/components/PortalCargaDocumental';
import { BandejaValidacionDocumental } from '../../src/features/documentos/components/BandejaValidacionDocumental';
import { ControlInduccion } from '../../src/features/documentos/components/ControlInduccion';
import { documentosService } from '../../src/services/documentos.service';
import type { UserRole } from '../../src/types/auth.types';

function renderWithProviders(rol: UserRole, ui: React.ReactElement) {
  const authValue: AuthContextType = {
    user: {
      id: 10,
      ci: '1234567',
      email: 'catolider@ucb.edu.bo',
      nombres: 'Christian',
      primerApellido: 'Coronel',
      rol,
      activo: true,
    },
    token: 'test-token',
    isAuthenticated: true,
    isLoading: false,
    login: vi.fn(),
    logout: vi.fn(),
    updateUser: vi.fn(),
  };

  return render(
    <AuthContext.Provider value={authValue}>
      <ActiveSemesterContext.Provider value="2/2026">{ui}</ActiveSemesterContext.Provider>
    </AuthContext.Provider>,
  );
}

describe('M04 - Validación Documental, Póliza e Inducción Pop-up', () => {
  afterEach(() => {
    cleanup();
  });

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('PortalCargaDocumental muestra "Póliza de Seguro contra Accidentes" y el aviso de pago por cuenta propia', async () => {
    vi.spyOn(documentosService, 'getMisDocumentos').mockResolvedValue({
      id: 42,
      ci: '998877',
      nombreCompleto: 'Lucía Méndez',
      esMenor: false,
      proyectoAsignado: 'Hogar San Ramón',
      induccionCompletada: false,
      habilitadoCampo: false,
      estadoGeneral: 'PENDIENTE',
      documentos: [],
    });

    renderWithProviders('VOLUNTARIO', <PortalCargaDocumental />);

    expect(await screen.findByRole('heading', { name: 'Póliza de Seguro contra Accidentes' })).toBeInTheDocument();
    expect(screen.getByText(/El pago y la presentación de la póliza de seguro contra accidentes corren por cuenta propia del catovoluntario/i)).toBeInTheDocument();
  });

  it('BandejaValidacionDocumental permite al Catolíder revisar expedientes de su proyecto', async () => {
    const user = userEvent.setup();
    vi.spyOn(documentosService, 'getBandejaValidacion').mockResolvedValue({
      kpis: {
        pendientesRevision: 1,
        observados: 0,
        habilitadosEsteSemestre: 0,
        polizasProximasVencer: 0,
      },
      voluntarios: [
        {
          id: 42,
          ci: '998877',
          nombreCompleto: 'Lucía Méndez',
          esMenor: false,
          proyectoAsignado: 'Hogar San Ramón',
          induccionCompletada: false,
          habilitadoCampo: false,
          estadoGeneral: 'PENDIENTE',
          documentos: [
            {
              id: 77,
              tipoDocumento: 'POLIZA_ACCIDENTES_APC7083',
              archivoUrl: '/documentos/77/archivo',
              nombreArchivoOriginal: 'poliza.pdf',
              enviadoRevisionEn: '2026-11-20T12:00:00Z',
              estado: 'PENDIENTE',
            },
          ],
        },
      ],
    });
    vi.spyOn(documentosService, 'obtenerArchivo').mockResolvedValue(new Blob(['%PDF-'], { type: 'application/pdf' }));
    const validarSpy = vi.spyOn(documentosService, 'validarDocumento').mockResolvedValue({
      id: 77,
      tipoDocumento: 'POLIZA_ACCIDENTES_APC7083',
      archivoUrl: '/documentos/77/archivo',
      nombreArchivoOriginal: 'poliza.pdf',
      enviadoRevisionEn: '2026-11-20T12:00:00Z',
      estado: 'OBSERVADO',
      observacionesValidacion: 'Falta sello vigente',
    });

    renderWithProviders('CATOLIDER', <BandejaValidacionDocumental />);

    expect(await screen.findByText('Voluntarios de tu proyecto', { exact: false })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Observar documento' }));
    expect(screen.getByRole('alert')).toHaveTextContent(/motivo/i);
    expect(validarSpy).not.toHaveBeenCalled();

    await user.type(screen.getByPlaceholderText('Indica qué debe corregir el voluntario.'), 'Falta sello vigente');
    await user.click(screen.getByRole('button', { name: 'Observar documento' }));

    expect(validarSpy).toHaveBeenCalledWith('2/2026', 77, 'OBSERVADO', '2026-11-20T12:00:00Z', 'Falta sello vigente');
  });

  it('ControlInduccion habilita crear sesión para Catolíder y usa Pop-up de checkboxes para 5 sesiones', async () => {
    const user = userEvent.setup();
    const sesiones5 = Array.from({ length: 5 }, (_, idx) => ({
      sesionId: idx + 1,
      asistenciaId: idx < 2 ? idx + 1 : null,
      titulo: `Sesión ${idx + 1}`,
      fechaHora: `2026-11-1${idx}T14:00:00Z`,
      modalidad: (idx % 2 === 0 ? 'PRESENCIAL' : 'VIRTUAL') as 'PRESENCIAL' | 'VIRTUAL',
      proyectoId: idx === 0 ? null : 100,
      proyectoNombre: idx === 0 ? null : 'Hogar San Ramón',
      asistio: idx < 2,
      estadoInduccion: (idx < 2 ? 'COMPLETADA' : 'PENDIENTE') as 'COMPLETADA' | 'PENDIENTE',
      observaciones: null,
    }));

    vi.spyOn(documentosService, 'getParticipantesInduccion').mockResolvedValue({
      kpis: {
        voluntariosHabilitados: 0,
        induccionCompletada: 0,
        pendientesInduccion: 1,
        reprogramarAsistencia: 0,
      },
      participantes: [
        {
          id: 1,
          sesionId: 1,
          userId: 42,
          nombreCompleto: 'Lucía Méndez',
          ci: '998877',
          rol: 'VOLUNTARIO',
          documentosHabilitados: true,
          asistio: false,
          estadoInduccion: 'EN_PROCESO',
          proyectoId: 100,
          proyectoAsignado: 'Hogar San Ramón',
          totalSesiones: 5,
          sesionesAsistidas: 2,
          sesiones: sesiones5,
        },
      ],
    });
    vi.spyOn(documentosService, 'getProyectosInduccion').mockResolvedValue([{ id: 100, nombre: 'Hogar San Ramón' }]);
    vi.spyOn(documentosService, 'getSesionesInduccion').mockResolvedValue(
      sesiones5.map((s) => ({
        id: s.sesionId,
        titulo: s.titulo,
        fechaHora: s.fechaHora,
        modalidad: s.modalidad,
        proyectoId: s.proyectoId,
        proyectoNombre: s.proyectoNombre,
      })),
    );
    const guardarMasivaSpy = vi
      .spyOn(documentosService, 'registrarAsistenciaMasivaInduccion')
      .mockResolvedValue({ userId: 42, induccionCompletada: false });

    renderWithProviders('CATOLIDER', <ControlInduccion />);

    expect(await screen.findByRole('button', { name: 'Crear Nueva Sesión de Inducción' })).toBeInTheDocument();
    expect(screen.getByText('2 de 5 sesiones')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Registrar Asistencia' }));

    const modal = await screen.findByRole('dialog');
    const checkboxes = within(modal).getAllByRole('checkbox');
    // 5 session checkboxes + 1 reprogramar checkbox
    expect(checkboxes).toHaveLength(6);
    expect(checkboxes[0]).toBeChecked();
    expect(checkboxes[2]).not.toBeChecked();

    await user.click(checkboxes[2]);
    expect(checkboxes[2]).toBeChecked();

    await user.click(within(modal).getByRole('button', { name: 'Guardar asistencia' }));

    expect(guardarMasivaSpy).toHaveBeenCalledWith('2/2026', {
      userId: 42,
      asistencias: [
        { sesionId: 1, asistio: true },
        { sesionId: 2, asistio: true },
        { sesionId: 3, asistio: true },
        { sesionId: 4, asistio: false },
        { sesionId: 5, asistio: false },
      ],
      reprogramar: false,
      observaciones: '',
    });
  });
});

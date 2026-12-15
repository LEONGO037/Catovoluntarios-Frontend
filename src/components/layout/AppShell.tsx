import React, { useState, useEffect, useRef } from 'react';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { Modal } from '../ui/Modal';
import { Bell } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { apiClient } from '../../services/api.client';
import { notificacionesService, type Notificacion } from '../../services/notificaciones.service';
import { useAuth } from '../../features/auth/hooks/useAuth';
import type { NivelVoluntario } from '../../types/volunteer.types';
import {
  ActiveSemesterContext,
  UbicacionFinalizadaContext,
  UbicacionFinalizadaMapContext,
} from './active-semester';

export interface AppShellProps {
  children: React.ReactNode;
  currentView?: string;
  onNavigate?: (view: any) => void;
  currentRole?: any;
  onRoleChange?: (role: any) => void;
  pageTitle?: string;
  searchTerm?: string;
  onSearchChange?: (term: string) => void;
}

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  const { user } = useAuth();
  const menu = useRef<HTMLDialogElement>(null);
  const mainScrollArea = useRef<HTMLElement>(null);
  const [isCollapsed, setIsCollapsed] = useState(
    () => localStorage.getItem('catovoluntarios_sidebar_collapsed') === 'true',
  );
  const [selectedSemestre, setSelectedSemestre] = useState(
    () => sessionStorage.getItem('catovoluntarios_semestre') || '',
  );
  const [rangoInsignia, setRangoInsignia] = useState<{
    userId: number;
    nivel: NivelVoluntario | null;
  } | null>(null);
  const [semestres, setSemestres] = useState<string[]>([]);
  const [ubicacionPorSemestre, setUbicacionPorSemestre] = useState<Record<string, boolean>>({});
  const [showNotificationsModal, setShowNotificationsModal] = useState(false);
  const [mainScrolled, setMainScrolled] = useState(false);
  const [notificaciones, setNotificaciones] = useState<Notificacion[]>([]);
  const [cargandoNotificaciones, setCargandoNotificaciones] = useState(true);
  const [errorNotificaciones, setErrorNotificaciones] = useState('');
  const navigate = useNavigate();
  const puedeVerNotificaciones = user?.rol === 'ADMIN_PASTORAL' || user?.rol === 'CATOLIDER'
    || user?.rol === 'VOLUNTARIO' || user?.rol === 'ENCARGADO_RECEPTOR';

  useEffect(() => {
    if (!user || (user.rol !== 'VOLUNTARIO' && user.rol !== 'CATOLIDER') || !selectedSemestre) return;
    const controller = new AbortController();
    const userId = user.id;

    apiClient.get<{ nivel?: { actual?: NivelVoluntario } }>(
      `/portal-voluntario/resumen?semestre=${encodeURIComponent(selectedSemestre)}`,
      { signal: controller.signal },
    )
      .then((resumen) => setRangoInsignia({ userId, nivel: resumen.nivel?.actual ?? null }))
      .catch(() => {
        if (!controller.signal.aborted) setRangoInsignia({ userId, nivel: null });
      });

    return () => controller.abort();
  }, [user?.id, user?.rol, selectedSemestre]);

  useEffect(() => {
    const controller = new AbortController();
    apiClient.get<{
      opciones: string[];
      activa: string | null;
      ubicacionFinalizada?: boolean;
      ubicacionFinalizadaPorCodigo?: Record<string, boolean>;
    }>('/gestiones/opciones', {
      signal: controller.signal,
    })
      .catch(() =>
        apiClient.get<{ opciones: string[]; activa: string | null }>('/documentos/gestiones', {
          signal: controller.signal,
        }),
      )
      .then((data) => {
        const { opciones, activa } = data;
        setSemestres(opciones);
        if ('ubicacionFinalizadaPorCodigo' in data && data.ubicacionFinalizadaPorCodigo) {
          setUbicacionPorSemestre(data.ubicacionFinalizadaPorCodigo);
        } else if ('ubicacionFinalizada' in data && data.ubicacionFinalizada !== undefined && activa) {
          setUbicacionPorSemestre({ [activa]: Boolean(data.ubicacionFinalizada) });
        }
        setSelectedSemestre((actual) => {
          const guardada = sessionStorage.getItem('catovoluntarios_semestre');
          if (guardada && opciones.includes(guardada)) return guardada;
          if (actual && opciones.includes(actual)) return actual;
          return activa ?? opciones[0] ?? '';
        });
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!puedeVerNotificaciones || !selectedSemestre) return;
    let vigente = true;
    const consultar = () => notificacionesService.listar(selectedSemestre)
      .then((datos) => {
        if (!vigente) return;
        setNotificaciones(datos);
        setErrorNotificaciones('');
      })
      .catch((error: unknown) => {
        if (!vigente) return;
        setErrorNotificaciones(error instanceof Error ? error.message : 'No se pudieron cargar las notificaciones.');
      })
      .finally(() => {
        if (vigente) setCargandoNotificaciones(false);
      });
    void consultar();
    const reloj = window.setInterval(() => { void consultar(); }, 15000);
    return () => { vigente = false; window.clearInterval(reloj); };
  }, [puedeVerNotificaciones, selectedSemestre, showNotificationsModal, user?.id]);

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1024px)');
    const closeMenu = () => { if (desktop.matches) menu.current?.close(); };
    desktop.addEventListener('change', closeMenu);
    return () => desktop.removeEventListener('change', closeMenu);
  }, []);

  useEffect(() => {
    const updateScrollState = () => {
      setMainScrolled(window.scrollY > 8 || (mainScrollArea.current?.scrollTop ?? 0) > 8);
    };
    window.addEventListener('scroll', updateScrollState, { passive: true });
    return () => window.removeEventListener('scroll', updateScrollState);
  }, []);

  const elegirSemestre = (semestre: string) => {
    if (semestre === selectedSemestre) return;
    sessionStorage.setItem('catovoluntarios_semestre', semestre);
    setNotificaciones([]);
    setCargandoNotificaciones(true);
    setSelectedSemestre(semestre);
  };

  const abrirNotificaciones = () => {
    setCargandoNotificaciones(true);
    setShowNotificationsModal(true);
  };

  const leerNotificacion = async (notificacion: Notificacion, abrirEnlace: boolean) => {
    try {
      if (!notificacion.leida) {
        await notificacionesService.marcarLeida(notificacion.id);
        setNotificaciones((actuales) => actuales.map((actual) =>
          actual.id === notificacion.id ? { ...actual, leida: true } : actual,
        ));
      }
      if (abrirEnlace && notificacion.enlaceDestino?.startsWith('/')) {
        setShowNotificationsModal(false);
        navigate(notificacion.enlaceDestino);
      }
    } catch (error) {
      setErrorNotificaciones(error instanceof Error ? error.message : 'No se pudo marcar como leída.');
    }
  };

  const opcionesSemestre = semestres.length ? semestres : selectedSemestre ? [selectedSemestre] : [];
  const toggleSidebarPin = () => {
    setIsCollapsed((collapsed) => {
      const next = !collapsed;
      localStorage.setItem('catovoluntarios_sidebar_collapsed', String(next));
      return next;
    });
  };

  return (
    <div className="min-h-screen bg-cato-canvas flex text-cato-text">
      {/* Sidebar persistente */}
      <div className="hidden shrink-0 py-3 pl-3 lg:block">
        <Sidebar isCollapsed={isCollapsed} onToggleCollapse={toggleSidebarPin} />
      </div>
      <dialog ref={menu} aria-label="Menú principal" className="m-0 h-dvh max-h-none border-0 p-0 backdrop:bg-cato-navy/60"
        onClick={(event) => {
          if (event.target === menu.current || (event.target instanceof Element && event.target.closest('a'))) menu.current?.close();
        }}>
        <Sidebar isCollapsed={false} onToggleCollapse={() => menu.current?.close()} mobile />
      </dialog>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar
          onOpenMenu={() => menu.current?.showModal()}
          selectedSemestre={selectedSemestre}
          semestres={opcionesSemestre}
          onSelectSemestre={elegirSemestre}
          isScrolled={mainScrolled}
          volunteerRank={rangoInsignia && rangoInsignia.userId === user?.id ? rangoInsignia.nivel : null}
          notificationsReady={!cargandoNotificaciones}
          urgentCount={notificaciones.filter(({ leida }) => !leida).length}
          onOpenNotifications={puedeVerNotificaciones ? abrirNotificaciones : undefined}
        />

        <main
          ref={mainScrollArea}
          className="flex-1 px-4 py-5 sm:p-6 xl:p-8 overflow-y-auto"
          onScroll={(event) => setMainScrolled(event.currentTarget.scrollTop > 8 || window.scrollY > 8)}
        >
          <ActiveSemesterContext.Provider value={selectedSemestre}>
            <UbicacionFinalizadaMapContext.Provider value={ubicacionPorSemestre}>
              <UbicacionFinalizadaContext.Provider value={Boolean(ubicacionPorSemestre[selectedSemestre])}>
                {children}
              </UbicacionFinalizadaContext.Provider>
            </UbicacionFinalizadaMapContext.Provider>
          </ActiveSemesterContext.Provider>
        </main>
      </div>

      <Modal
        isOpen={showNotificationsModal}
        onClose={() => setShowNotificationsModal(false)}
        maxWidth="xl"
        title={
          <div className="flex items-center gap-2 text-rose-600">
            <Bell className="w-5 h-5" />
            <span>Notificaciones</span>
          </div>
        }
        subtitle={`Gestión ${selectedSemestre}`}
      >
        <div className="space-y-3">
          {errorNotificaciones && <p role="alert" className="text-sm text-rose-700">{errorNotificaciones}</p>}
          {cargandoNotificaciones && <p role="status" className="text-sm text-cato-muted">Cargando notificaciones…</p>}
          {!cargandoNotificaciones && !errorNotificaciones && notificaciones.length === 0 && (
            <div className="p-8 text-center text-xs text-cato-muted bg-cato-canvas rounded-xl border border-cato-border">
              No tienes notificaciones en esta gestión.
            </div>
          )}
          {notificaciones.map((notif) => (
              <div
                key={notif.id}
                className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-start justify-between gap-3 text-left overflow-hidden ${
                  notif.leida ? 'border-cato-border bg-white' : 'border-blue-200 bg-blue-50'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <h5 className="font-bold text-sm text-cato-navy [overflow-wrap:anywhere]">
                    {notif.titulo}
                  </h5>
                  <p className="text-sm text-cato-muted mt-0.5 [overflow-wrap:anywhere]">{notif.mensaje}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0 sm:pt-0.5">
                  {notif.enlaceDestino && (
                    <button type="button" onClick={() => void leerNotificacion(notif, true)}
                      className="text-xs font-semibold px-3 py-1.5 bg-cato-navy text-white rounded-lg whitespace-nowrap hover:bg-cato-navy-dark transition-colors">
                      Ver detalle
                    </button>
                  )}
                  {!notif.leida && (
                    <button type="button" onClick={() => void leerNotificacion(notif, false)}
                      className="text-xs font-semibold px-3 py-1.5 text-cato-navy rounded-lg border border-cato-border bg-white whitespace-nowrap hover:bg-slate-50 transition-colors">
                      Marcar como leída
                    </button>
                  )}
                </div>
              </div>
            ))}
        </div>
      </Modal>
    </div>
  );
};

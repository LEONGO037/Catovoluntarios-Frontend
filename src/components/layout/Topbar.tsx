import React, { useEffect, useRef, useState } from 'react';
import { Bell, CalendarDays, ChevronRight, Menu } from 'lucide-react';
import { useAuth } from '../../features/auth/hooks/useAuth';
import { RoleBadge } from '../feedback/RoleBadge';
import { ROLE_CONFIGS } from '../../constants/roles';
import { Link, useLocation } from 'react-router-dom';

const PAGE_LABELS: Record<string, string> = {
  '/dashboard': 'Dashboard ejecutivo',
  '/gestiones': 'Gestiones y convocatoria',
  '/portal-voluntario': 'Mi voluntariado',
  '/documentos': 'Documentación',
  '/mis-pasajes': 'Mi planilla de pasajes',
  '/mis-certificados': 'Mis certificados',
  '/receptor-asistencia': 'Asistencia de voluntarios',
  '/receptor-certificados': 'Certificados del proyecto',
  '/receptor-informe': 'Informe del proyecto',
  '/postulantes': 'Bandeja de postulantes',
  '/catolideres': 'Selección de Catolíderes',
  '/entrevistas': 'Agendamiento de entrevistas',
  '/ficha-entrevista': 'Ficha de entrevista',
  '/psicologia': 'Citas psicológicas E-SRE',
  '/validacion-documental': 'Validación documental',
  '/induccion': 'Control de inducción',
  '/proyectos': 'Proyectos receptores',
  '/ubicacion': 'Ubicación de voluntarios',
  '/reasignaciones': 'Reasignaciones',
  '/asistencias': 'Asistencia de proyectos',
  '/pasajes': 'Planillas de pasajes',
  '/semaforos': 'Semáforo de rendimiento',
  '/base-madre': 'Base madre histórica',
  '/certificados': 'Certificados',
  '/informes-proyectos': 'Respuestas de proyectos',
  '/podio': 'Podio y premiación',
  '/perfil': 'Mi perfil',
};

interface TopbarProps {
  onOpenMenu: () => void;
  selectedSemestre: string;
  semestres: string[];
  onSelectSemestre: (semestre: string) => void;
  isScrolled?: boolean;
  notificationsReady?: boolean;
  urgentCount?: number;
  onOpenNotifications?: () => void;
}

export const Topbar: React.FC<TopbarProps> = ({
  selectedSemestre,
  semestres,
  onSelectSemestre,
  onOpenMenu,
  isScrolled = false,
  notificationsReady = true,
  urgentCount = 0,
  onOpenNotifications,
}) => {
  const { user } = useAuth();
  const location = useLocation();
  const profileMenu = useRef<HTMLDetailsElement>(null);
  const managementHighlightTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const previousUrgentCount = useRef(urgentCount);
  const notificationBaselineKey = useRef(selectedSemestre);
  const notificationBaselineReady = useRef(false);
  const [notificationPulse, setNotificationPulse] = useState(0);
  const [managementChanged, setManagementChanged] = useState(false);
  const activeRole = user?.rol || 'ADMIN_PASTORAL';
  const roleConfig = ROLE_CONFIGS[activeRole] || ROLE_CONFIGS.ADMIN_PASTORAL;
  const currentPath = location.pathname.replace(/\/$/, '') || '/';
  const currentPage = Object.entries(PAGE_LABELS)
    .sort(([left], [right]) => right.length - left.length)
    .find(([path]) => currentPath === path || currentPath.startsWith(`${path}/`))?.[1] ?? 'Área de trabajo';

  useEffect(() => {
    if (notificationBaselineKey.current !== selectedSemestre) {
      notificationBaselineKey.current = selectedSemestre;
      notificationBaselineReady.current = false;
    }
    if (!notificationsReady) {
      previousUrgentCount.current = urgentCount;
      return;
    }
    if (!notificationBaselineReady.current) {
      previousUrgentCount.current = urgentCount;
      notificationBaselineReady.current = true;
      return;
    }
    if (urgentCount > previousUrgentCount.current) {
      setNotificationPulse((pulse) => pulse + 1);
    }
    previousUrgentCount.current = urgentCount;
  }, [urgentCount, notificationsReady, selectedSemestre]);

  useEffect(() => {
    const closeProfileOnOutsideClick = (event: PointerEvent) => {
      if (event.target instanceof Node && !profileMenu.current?.contains(event.target)) {
        profileMenu.current?.removeAttribute('open');
      }
    };
    document.addEventListener('pointerdown', closeProfileOnOutsideClick);
    return () => {
      document.removeEventListener('pointerdown', closeProfileOnOutsideClick);
      if (managementHighlightTimer.current) clearTimeout(managementHighlightTimer.current);
    };
  }, []);

  const selectManagement = (semestre: string) => {
    onSelectSemestre(semestre);
    setManagementChanged(true);
    if (managementHighlightTimer.current) clearTimeout(managementHighlightTimer.current);
    managementHighlightTimer.current = setTimeout(() => setManagementChanged(false), 800);
  };
  return (
    <header
      className={`workspace-topbar sticky top-3 z-20 mx-auto mt-3 w-[calc(100%-2rem)] max-w-[96rem] rounded-2xl border shadow-sm transition-[background-color,border-color,backdrop-filter,box-shadow] duration-200 ${isScrolled ? 'backdrop-blur-xl shadow-lg' : 'backdrop-blur-sm'}`}
      style={{
        backgroundColor: isScrolled ? `color-mix(in srgb, ${roleConfig.headerHex} 86%, transparent)` : roleConfig.headerHex,
        borderColor: isScrolled ? `${roleConfig.pastelBorderHex}cc` : roleConfig.pastelBorderHex,
      }}
    >
      <div className="grid h-14 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 px-2.5 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:gap-3 sm:px-4">
        <div className="flex min-w-0 items-center gap-2">
        <button type="button" aria-haspopup="dialog" onClick={onOpenMenu}
          className="flex min-h-10 shrink-0 items-center gap-1 rounded-xl px-2 text-sm font-semibold text-cato-navy transition-colors hover:bg-white/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cato-navy sm:gap-2 lg:hidden">
          <Menu aria-hidden="true" size={19} /> <span>Menú</span>
        </button>
        <nav aria-label="Ubicación actual" className="hidden min-w-0 items-center gap-1.5 text-xs sm:flex">
          <span className="shrink-0 font-semibold text-cato-slate">Pastoral UCB</span>
          <ChevronRight aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-cato-muted" />
          <span className="truncate font-bold text-cato-navy" aria-current="page">{currentPage}</span>
        </nav>
        </div>

        {/* Selector de gestión central */}
        <div className={`flex h-10 min-w-0 items-center gap-1.5 justify-self-center rounded-xl border px-2 transition-[background-color,border-color,box-shadow] duration-200 sm:px-3 ${managementChanged ? 'management-changed border-cato-gold/60 bg-cato-gold/10 shadow-sm' : 'border-cato-border/80 bg-white/85 shadow-xs'}`}>
          <CalendarDays className="h-4 w-4 shrink-0 text-cato-navy" aria-hidden="true" />
          <span className="hidden text-xs font-medium text-cato-slate sm:inline">Gestión</span>
          <select
            aria-label="Gestión en la barra superior"
            value={selectedSemestre}
            onChange={(e) => selectManagement(e.target.value)}
            className="min-w-0 max-w-[76px] cursor-pointer bg-transparent text-xs font-bold text-cato-navy focus-visible:outline focus-visible:outline-2 focus-visible:outline-cato-navy sm:max-w-none sm:text-sm"
          >
            {semestres.map((semestre) => (
              <option key={semestre} value={semestre}>{semestre}</option>
            ))}
          </select>
        </div>

        {/* Acciones Derecha */}
        <div className="flex min-w-0 items-center justify-self-end gap-1 sm:gap-3">
          {/* Notificaciones Urgentes */}
          {onOpenNotifications && <button
            onClick={onOpenNotifications}
            type="button"
            className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-cato-navy transition-colors hover:bg-white/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cato-navy"
            title="Notificaciones"
            aria-label={urgentCount ? `Notificaciones, ${urgentCount} sin leer` : 'Notificaciones'}
          >
            <Bell key={notificationPulse} className={`w-5 h-5 ${notificationPulse ? 'notification-arrived' : ''}`} aria-hidden="true" />
            {urgentCount > 0 && (
              <span aria-hidden="true" className="absolute top-1 right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                {urgentCount > 9 ? '9+' : urgentCount}
              </span>
            )}
          </button>}

          {/* Separador */}
          <div className="hidden h-6 w-px bg-cato-navy/15 sm:block" />

          {/* Perfil del Usuario */}
          <details
            ref={profileMenu}
            className="workspace-profile relative"
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                event.currentTarget.open = false;
              }
            }}
            onKeyDown={(event) => {
              if (event.key === 'Escape') {
                event.preventDefault();
                event.currentTarget.open = false;
                event.currentTarget.querySelector('summary')?.focus();
              }
            }}
          >
            <summary
              aria-label="Abrir menú de perfil"
              className="flex max-w-44 cursor-pointer list-none items-center gap-2 rounded-xl border border-white/50 bg-white/70 px-1.5 py-1.5 transition-colors hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-cato-navy sm:max-w-56 sm:gap-2.5 sm:px-2.5"
            >
              <span
                aria-hidden="true"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs font-bold sm:h-9 sm:w-9"
                style={{
                  backgroundColor: roleConfig.pastelSurfaceHex,
                  borderColor: roleConfig.pastelBorderHex,
                  color: roleConfig.textHex,
                }}
              >
                {user ? user.nombres.charAt(0) : 'U'}
              </span>
              <span className="hidden min-w-0 flex-col text-left sm:flex">
                <span className="max-w-40 truncate text-xs font-bold leading-tight text-cato-text">
                  {user?.nombres} {user?.primerApellido}
                </span>
              </span>
            </summary>
            <div className="workspace-profile-panel absolute right-0 top-[calc(100%+0.5rem)] z-30 w-64 rounded-2xl border border-cato-border bg-white p-4 shadow-xl">
              <p className="truncate text-sm font-bold text-cato-text">
                {user?.nombres} {user?.primerApellido}
              </p>
              <p className="mt-0.5 truncate text-xs text-cato-muted">{user?.email}</p>
              <div className="mt-3 flex items-center justify-between gap-2">
                <RoleBadge rol={activeRole} showDot={false} />
                <Link
                  to="/perfil"
                  onClick={() => { profileMenu.current?.removeAttribute('open'); }}
                  className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-cato-navy transition-colors hover:bg-cato-canvas focus-visible:outline focus-visible:outline-2 focus-visible:outline-cato-navy"
                >
                  Mi perfil
                </Link>
              </div>
            </div>
          </details>
        </div>
      </div>
    </header>
  );
};

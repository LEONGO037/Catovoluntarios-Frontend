import React, { useEffect, useRef, useState } from 'react';
import { Bell, CalendarDays, Check, ChevronDown, ChevronRight, Menu } from 'lucide-react';
import { useAuth } from '../../features/auth/hooks/useAuth';
import { RoleBadge } from '../feedback/RoleBadge';
import { VolunteerInsignias } from '../feedback/VolunteerInsignias';
import { ROLE_CONFIGS } from '../../constants/roles';
import { Link, useLocation } from 'react-router-dom';
import type { NivelVoluntario } from '../../types/volunteer.types';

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
  volunteerRank?: NivelVoluntario | null;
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
  volunteerRank = null,
  notificationsReady = true,
  urgentCount = 0,
  onOpenNotifications,
}) => {
  const { user } = useAuth();
  const location = useLocation();
  const headerRef = useRef<HTMLElement>(null);
  const profileMenu = useRef<HTMLDetailsElement>(null);
  const managementMenu = useRef<HTMLDivElement>(null);
  const managementTrigger = useRef<HTMLButtonElement>(null);
  const managementOptions = useRef<Array<HTMLButtonElement | null>>([]);
  const managementHighlightTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const previousUrgentCount = useRef(urgentCount);
  const notificationBaselineKey = useRef(selectedSemestre);
  const notificationBaselineReady = useRef(false);
  const [notificationPulse, setNotificationPulse] = useState(0);
  const [managementChanged, setManagementChanged] = useState(false);
  const [managementMenuOpen, setManagementMenuOpen] = useState(false);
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
      if (event.target instanceof Node) {
        if (!profileMenu.current?.contains(event.target)) {
          profileMenu.current?.removeAttribute('open');
        }
        if (!managementMenu.current?.contains(event.target)) {
          setManagementMenuOpen(false);
        }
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
    setManagementMenuOpen(false);
    window.requestAnimationFrame(() => managementTrigger.current?.focus());
    setManagementChanged(true);
    if (managementHighlightTimer.current) clearTimeout(managementHighlightTimer.current);
    managementHighlightTimer.current = setTimeout(() => setManagementChanged(false), 800);
  };
  const focusManagementOption = (index: number) => {
    const optionCount = semestres.length;
    if (!optionCount) return;
    const normalizedIndex = (index + optionCount) % optionCount;
    managementOptions.current[normalizedIndex]?.focus();
  };
  const openManagementMenu = (index = Math.max(0, semestres.indexOf(selectedSemestre))) => {
    setManagementMenuOpen(true);
    window.requestAnimationFrame(() => focusManagementOption(index));
  };
  const handleManagementOptionKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      focusManagementOption(index + 1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      focusManagementOption(index - 1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      focusManagementOption(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      focusManagementOption(semestres.length - 1);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      setManagementMenuOpen(false);
      managementTrigger.current?.focus();
    }
  };
  const trackGlassReflection = (event: React.PointerEvent<HTMLElement>) => {
    if (event.pointerType === 'touch' || !headerRef.current) return;
    const bounds = headerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((event.clientX - bounds.left) / bounds.width) * 100));
    const y = Math.max(0, Math.min(100, ((event.clientY - bounds.top) / bounds.height) * 100));
    headerRef.current.style.setProperty('--workspace-glass-x', `${x}%`);
    headerRef.current.style.setProperty('--workspace-glass-y', `${y}%`);
  };
  const resetGlassReflection = () => {
    headerRef.current?.style.setProperty('--workspace-glass-x', '28%');
    headerRef.current?.style.setProperty('--workspace-glass-y', '0%');
  };
  return (
    <header
      ref={headerRef}
      onPointerMove={trackGlassReflection}
      onPointerLeave={resetGlassReflection}
      className={`workspace-topbar sticky top-3 z-20 mx-auto mt-3 w-[calc(100%-2rem)] max-w-[96rem] rounded-2xl border ${isScrolled ? 'workspace-topbar--scrolled' : ''}`}
      style={{
        '--workspace-header-color': roleConfig.headerHex,
        '--workspace-header-border': roleConfig.pastelBorderHex,
      } as React.CSSProperties}
    >
      <div className="grid h-14 grid-cols-[minmax(0,1fr)_auto] items-center gap-2 px-2.5 sm:gap-3 sm:px-4">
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

        {/* Contexto de gestión y acciones de cuenta */}
        <div className="flex min-w-0 items-center justify-self-end gap-1 sm:gap-3">
          <div
            ref={managementMenu}
            className="relative"
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                setManagementMenuOpen(false);
              }
            }}
          >
            <button
              ref={managementTrigger}
              type="button"
              aria-label={`Gestión, ${selectedSemestre}`}
              aria-haspopup="listbox"
              aria-expanded={managementMenuOpen}
              aria-controls="workspace-management-options"
              onClick={() => managementMenuOpen
                ? setManagementMenuOpen(false)
                : openManagementMenu()}
              onKeyDown={(event) => {
                if (event.key === 'ArrowDown' || event.key === 'ArrowUp' || event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  openManagementMenu(event.key === 'ArrowUp' ? semestres.length - 1 : undefined);
                }
              }}
              className={`workspace-glass-control flex h-9 min-w-0 items-center gap-1 rounded-xl border px-2 text-xs text-cato-navy transition-[background-color,border-color,box-shadow] duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cato-navy sm:gap-2 sm:px-3 ${managementChanged ? 'management-changed border-cato-gold/60 bg-cato-gold/15 shadow-inner' : ''}`}
            >
              <CalendarDays className="h-4 w-4 shrink-0 text-cato-navy/80" aria-hidden="true" />
              <span className="hidden font-medium text-cato-slate sm:inline">Gestión</span>
              <span className="font-bold">{selectedSemestre}</span>
              <ChevronDown aria-hidden="true" className={`h-3.5 w-3.5 shrink-0 transition-transform duration-150 ${managementMenuOpen ? 'rotate-180' : ''}`} />
            </button>

            {managementMenuOpen && (
              <div
                id="workspace-management-options"
                role="listbox"
                aria-label="Seleccionar gestión"
                className="workspace-management-popover"
              >
                {semestres.map((semestre, index) => (
                  <button
                    key={semestre}
                    ref={(element) => { managementOptions.current[index] = element; }}
                    type="button"
                    role="option"
                    aria-selected={semestre === selectedSemestre}
                    tabIndex={-1}
                    onClick={() => selectManagement(semestre)}
                    onKeyDown={(event) => handleManagementOptionKeyDown(event, index)}
                    className="workspace-management-option"
                  >
                    <span>{semestre}</span>
                    {semestre === selectedSemestre && <Check aria-hidden="true" className="h-4 w-4" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Notificaciones Urgentes */}
          {onOpenNotifications && <button
            onClick={onOpenNotifications}
            type="button"
            className="workspace-glass-control relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-transparent text-cato-navy transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-cato-navy"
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
              className="workspace-glass-control flex max-w-44 cursor-pointer list-none items-center gap-2 rounded-xl border border-white/50 bg-white/70 px-1.5 py-1.5 transition-colors hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-cato-navy sm:max-w-56 sm:gap-2.5 sm:px-2.5 lg:max-w-80"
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
                <span className="max-w-24 truncate text-xs font-bold leading-tight text-cato-text sm:max-w-32">
                  {user?.nombres} {user?.primerApellido}
                </span>
              </span>
              <VolunteerInsignias role={activeRole} nivel={volunteerRank} variante="header" />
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

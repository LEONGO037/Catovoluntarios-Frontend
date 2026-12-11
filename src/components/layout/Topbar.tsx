import React, { useEffect, useRef, useState } from 'react';
import { Bell, CalendarDays, Menu } from 'lucide-react';
import { useAuth } from '../../features/auth/hooks/useAuth';
import { RoleBadge } from '../feedback/RoleBadge';
import { ROLE_CONFIGS } from '../../constants/roles';
import { Link } from 'react-router-dom';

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
  const profileMenu = useRef<HTMLDetailsElement>(null);
  const managementHighlightTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const previousUrgentCount = useRef(urgentCount);
  const notificationBaselineKey = useRef(selectedSemestre);
  const notificationBaselineReady = useRef(false);
  const [notificationPulse, setNotificationPulse] = useState(0);
  const [managementChanged, setManagementChanged] = useState(false);
  const activeRole = user?.rol || 'ADMIN_PASTORAL';
  const roleConfig = ROLE_CONFIGS[activeRole] || ROLE_CONFIGS.ADMIN_PASTORAL;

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
      className={`workspace-topbar sticky top-0 z-20 border-b shadow-xs transition-[background-color,backdrop-filter,box-shadow] duration-200 ${isScrolled ? 'backdrop-blur-md' : 'backdrop-blur-sm'}`}
      style={{
        backgroundColor: isScrolled ? `color-mix(in srgb, ${roleConfig.headerHex} 94%, white)` : roleConfig.headerHex,
        borderBottomColor: roleConfig.pastelBorderHex,
      }}
    >
      <div className="flex h-16 items-center justify-end px-3 sm:px-6">
        <button type="button" aria-haspopup="dialog" onClick={onOpenMenu}
          className="mr-auto flex min-h-11 items-center gap-1 rounded-lg px-1 text-sm font-semibold text-cato-navy sm:gap-2 sm:px-2 sm:text-base lg:hidden">
          <Menu aria-hidden="true" size={21} /> Menú
        </button>
        {/* Acciones Derecha */}
        <div className="flex items-center gap-1.5 sm:gap-4">
          {/* Selector de Semestre Rápido */}
          <div className={`flex h-10 min-w-0 items-center gap-1.5 rounded-lg border px-1.5 transition-[background-color,border-color,box-shadow] duration-200 sm:px-3 ${managementChanged ? 'management-changed border-cato-gold/60 bg-cato-gold/10 shadow-sm' : 'border-cato-border bg-white'}`}>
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

          {/* Notificaciones Urgentes */}
          {onOpenNotifications && <button
            onClick={onOpenNotifications}
            type="button"
            className="relative p-2 rounded-lg text-cato-slate hover:text-cato-navy hover:bg-white/70 transition-colors"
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
          <div className="h-6 w-px bg-black/10 hidden sm:block" />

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
              className="flex cursor-pointer list-none items-center gap-1.5 rounded-xl border border-cato-border bg-white px-1.5 py-1.5 transition-colors hover:bg-cato-canvas focus-visible:outline focus-visible:outline-2 focus-visible:outline-cato-navy sm:gap-3 sm:px-2.5"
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
                <RoleBadge
                  rol={activeRole}
                  showDot={false}
                  className="mt-1 max-w-44 truncate"
                />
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

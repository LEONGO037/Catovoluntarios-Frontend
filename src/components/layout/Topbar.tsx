import React from 'react';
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
  urgentCount?: number;
  onOpenNotifications?: () => void;
}

export const Topbar: React.FC<TopbarProps> = ({
  selectedSemestre,
  semestres,
  onSelectSemestre,
  onOpenMenu,
  urgentCount = 0,
  onOpenNotifications,
}) => {
  const { user } = useAuth();
  const activeRole = user?.rol || 'ADMIN_PASTORAL';
  const roleConfig = ROLE_CONFIGS[activeRole] || ROLE_CONFIGS.ADMIN_PASTORAL;
  return (
    <header className="workspace-topbar sticky top-0 z-20 border-b border-cato-border bg-white/90 shadow-xs transition-[background-color,backdrop-filter] duration-200">
      <div className="h-16 px-4 sm:px-6 flex items-center justify-end">
        <button type="button" aria-haspopup="dialog" onClick={onOpenMenu}
          className="mr-auto flex min-h-11 items-center gap-2 rounded-lg px-2 font-semibold text-cato-navy lg:hidden">
          <Menu aria-hidden="true" size={21} /> Menú
        </button>
        {/* Acciones Derecha */}
        <div className="flex items-center gap-4">
          {/* Selector de Semestre Rápido */}
          <div className="flex h-10 min-w-0 items-center gap-1.5 rounded-lg border border-cato-border bg-white px-2 sm:px-3">
            <CalendarDays className="h-4 w-4 shrink-0 text-cato-navy" aria-hidden="true" />
            <span className="hidden text-xs font-medium text-cato-slate sm:inline">Gestión</span>
            <select
              aria-label="Gestión en la barra superior"
              value={selectedSemestre}
              onChange={(e) => onSelectSemestre(e.target.value)}
              className="min-w-0 max-w-[100px] cursor-pointer bg-transparent text-xs font-bold text-cato-navy focus-visible:outline focus-visible:outline-2 focus-visible:outline-cato-navy sm:max-w-none sm:text-sm"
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
            <Bell className="w-5 h-5" />
            {urgentCount > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-pulse">
                {urgentCount > 9 ? '9+' : urgentCount}
              </span>
            )}
          </button>}

          {/* Separador */}
          <div className="h-6 w-px bg-black/10 hidden sm:block" />

          {/* Perfil del Usuario */}
          <Link
            to="/perfil"
            aria-label="Ver y editar mi perfil" title="Ver y editar mi perfil"
            className="flex items-center gap-3 rounded-xl border border-cato-border bg-white px-2.5 py-1.5 transition-colors hover:bg-cato-canvas"
          >
            <div
              className="w-8 h-8 rounded-full font-bold text-xs flex items-center justify-center shadow-xs border"
              style={{
                backgroundColor: roleConfig.pastelSurfaceHex,
                borderColor: roleConfig.pastelBorderHex,
                color: roleConfig.textHex,
              }}
            >
              {user ? user.nombres.charAt(0) : 'U'}
            </div>
            <div className="hidden sm:flex flex-col text-left">
              <span className="text-xs font-bold text-cato-text leading-tight">
                {user ? `${user.nombres} ${user.primerApellido}` : 'Usuario'}
              </span>
              <div className="mt-0.5">
                <RoleBadge rol={user?.rol || 'ADMIN_PASTORAL'} showDot={false} />
              </div>
            </div>
          </Link>
        </div>
      </div>
    </header>
  );
};

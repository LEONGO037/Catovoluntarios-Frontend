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

const TOPBAR_PASTEL_BG: Record<string, string> = {
  ADMIN_PASTORAL: '#D1FAE5',
  CATOLIDER: '#FEE2E2',
  VOLUNTARIO: '#FEF9C3',
  ENCARGADO_RECEPTOR: '#F3E8FF',
  POSTULANTE: '#DBEAFE',
  INTERESADO: '#E0F2FE',
};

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
  const topbarBg = TOPBAR_PASTEL_BG[activeRole] || roleConfig.pastelSurfaceHex;

  return (
    <header
      className="border-b-2 sticky top-0 z-20 shadow-xs transition-colors duration-200"
      style={{
        backgroundColor: topbarBg,
        borderBottomColor: roleConfig.pastelBorderHex,
      }}
    >
      <div className="h-16 px-4 sm:px-6 flex items-center justify-end">
        <button type="button" aria-haspopup="dialog" onClick={onOpenMenu}
          className="mr-auto flex min-h-11 items-center gap-2 rounded-lg px-2 font-semibold text-cato-navy lg:hidden">
          <Menu aria-hidden="true" size={21} /> Menú
        </button>
        {/* Acciones Derecha */}
        <div className="flex items-center gap-4">
          {/* Selector de Semestre Rápido */}
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-white/80 border border-black/10 rounded-lg text-xs">
            <CalendarDays className="w-3.5 h-3.5 text-cato-navy shrink-0" />
            <span className="text-[11px] font-medium text-cato-slate">Período:</span>
            <select
              aria-label="Gestión en la barra superior"
              value={selectedSemestre}
              onChange={(e) => onSelectSemestre(e.target.value)}
              className="bg-transparent font-bold text-cato-navy text-xs focus:outline-none cursor-pointer"
            >
              {semestres.map((semestre) => (
                <option key={semestre} value={semestre}>Gestión {semestre}</option>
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
            className="flex items-center gap-3 px-2.5 py-1 rounded-xl border bg-white/80 hover:bg-white transition-colors"
            style={{
              borderColor: roleConfig.pastelBorderHex,
            }}
          >
            <div
              className="w-8 h-8 rounded-full font-bold text-xs flex items-center justify-center shadow-xs border"
              style={{
                backgroundColor: roleConfig.pastelStripHex,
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

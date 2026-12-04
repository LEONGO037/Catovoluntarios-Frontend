import React, { useState } from 'react';
import { Search, Bell, CalendarDays, ExternalLink } from 'lucide-react';
import { useAuth } from '../../features/auth/hooks/useAuth';
import { RoleBadge } from '../feedback/RoleBadge';
import { ROLE_CONFIGS } from '../../constants/roles';
import { Link } from 'react-router-dom';

interface TopbarProps {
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
  urgentCount = 0,
  onOpenNotifications,
}) => {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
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
      <div className="h-16 px-6 flex items-center justify-between">
        {/* Buscador Global */}
        <div className="flex items-center gap-4 flex-1 max-w-md">
          <div className="relative w-full">
            <Search className="w-4 h-4 text-cato-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar voluntario, CI, proyecto receptor... (Ctrl+K)"
              className="w-full h-9 pl-9 pr-4 bg-white/85 border border-black/10 rounded-lg text-xs text-cato-text placeholder-cato-muted focus:outline-none focus:border-cato-navy focus:bg-white transition-all"
            />
          </div>
        </div>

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

          {/* Ver Portal Público */}
          <Link
            to="/"
            target="_blank"
            className="hidden md:inline-flex items-center gap-1 text-xs text-cato-slate hover:text-cato-navy font-medium px-2.5 py-1.5 rounded-lg hover:bg-white/70 transition-colors"
            title="Abrir portal público de convocatoria"
          >
            <span>Portal Público</span>
            <ExternalLink className="w-3 h-3 text-cato-muted" />
          </Link>

          {/* Separador */}
          <div className="h-6 w-px bg-black/10 hidden sm:block" />

          {/* Perfil del Usuario */}
          <Link
            to="/perfil"
            title="Ver y editar mi perfil"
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

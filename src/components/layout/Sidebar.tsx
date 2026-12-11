import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  ShieldCheck,
  Calendar,
  FileCheck2,
  Brain,
  ClipboardList,
  Building2,
  Shuffle,
  Clock,
  Coins,
  Smile,
  Activity,
  Award,
  FileBadge,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Heart,
  UserCheck,
  Trophy,
  UploadCloud,
  CalendarDays,
  FileText,
  UserCog,
} from 'lucide-react';
import { useAuth } from '../../features/auth/hooks/useAuth';
import { RoleBadge } from '../feedback/RoleBadge';
import type { UserRole } from '../../types/auth.types';
import { cn } from '../../utils/cn';

interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
  roles: UserRole[];
}

interface NavGroup {
  group: string;
  roles: UserRole[];
  items: NavItem[];
}

interface SidebarProps {
  mobile?: boolean;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  mobile = false,
  isCollapsed,
  onToggleCollapse,
}) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const userRole: UserRole = user?.rol || 'INTERESADO';
  const [isHovered, setIsHovered] = useState(false);
  const [hasFocus, setHasFocus] = useState(false);
  const isEffectivelyCollapsed = isCollapsed && !mobile && !isHovered && !hasFocus;

  const handleFocus = (event: React.FocusEvent<HTMLElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setHasFocus(true);
  };

  const handleBlur = (event: React.FocusEvent<HTMLElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setHasFocus(false);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navGroups: NavGroup[] = [
    {
      group: 'Principal',
      roles: ['ADMIN_PASTORAL'],
      items: [
        {
          to: '/dashboard',
          label: 'Dashboard Ejecutivo',
          icon: LayoutDashboard,
          badge: 'Pastoral',
          roles: ['ADMIN_PASTORAL'],
        },
        {
          to: '/gestiones',
          label: 'Gestiones y Convocatoria',
          icon: CalendarDays,
          roles: ['ADMIN_PASTORAL'],
        },
      ],
    },
    {
      group: userRole === 'CATOLIDER' ? 'Mi Seguimiento' : 'Mi Voluntariado',
      roles: ['VOLUNTARIO', 'CATOLIDER'],
      items: [
        {
          to: '/portal-voluntario',
          label: userRole === 'CATOLIDER' ? 'Seguimiento' : 'Mis Voluntariados y Horas',
          icon: Smile,
          roles: ['VOLUNTARIO', 'CATOLIDER'],
        },
        {
          to: '/documentos',
          label: 'Carga de Documentos',
          icon: FileCheck2,
          roles: ['VOLUNTARIO', 'CATOLIDER'],
        },
        {
          to: '/mis-pasajes',
          label: 'Mi Planilla de Pasajes',
          icon: Coins,
          roles: ['VOLUNTARIO', 'CATOLIDER'],
        },
        {
          to: '/mis-certificados',
          label: 'Mis Certificados',
          icon: FileBadge,
          roles: ['VOLUNTARIO', 'CATOLIDER'],
        },
      ],
    },
    {
      group: 'Centro Receptor',
      roles: ['ENCARGADO_RECEPTOR'],
      items: [
        {
          to: '/receptor-asistencia',
          label: 'Asistencia Voluntarios',
          icon: Clock,
          roles: ['ENCARGADO_RECEPTOR'],
        },
        {
          to: '/receptor-certificados',
          label: 'Subir Certificados',
          icon: UploadCloud,
          roles: ['ENCARGADO_RECEPTOR'],
        },
        {
          to: '/receptor-informe',
          label: 'Informe del Proyecto Receptor',
          icon: FileText,
          roles: ['ENCARGADO_RECEPTOR'],
        },
      ],
    },
    {
      group: 'Admisión y Convocatoria',
      roles: ['ADMIN_PASTORAL', 'CATOLIDER'],
      items: [
        {
          to: '/postulantes',
          label: 'Bandeja de Postulantes',
          icon: Users,
          roles: ['ADMIN_PASTORAL', 'CATOLIDER'],
        },
        {
          to: '/catolideres',
          label: 'Selección de Catolíderes',
          icon: UserCheck,
          roles: ['ADMIN_PASTORAL'],
        },
      ],
    },
    {
      group: 'Entrevistas y Psicología',
      roles: ['ADMIN_PASTORAL', 'CATOLIDER'],
      items: [
        {
          to: '/entrevistas',
          label: 'Agendar Citas y Turnos',
          icon: Calendar,
          roles: ['ADMIN_PASTORAL', 'CATOLIDER'],
        },
        {
          to: '/ficha-entrevista',
          label: 'Ficha de Entrevista',
          icon: ClipboardList,
          roles: ['ADMIN_PASTORAL', 'CATOLIDER'],
        },
        {
          to: '/psicologia',
          label: 'Citas Psicológicas E-SRE',
          icon: Brain,
          roles: ['ADMIN_PASTORAL', 'CATOLIDER'],
        },
      ],
    },
    {
      group: 'Documentación',
      roles: ['ADMIN_PASTORAL', 'CATOLIDER'],
      items: [
        {
          to: '/validacion-documental',
          label: 'Validar Documentos',
          icon: ShieldCheck,
          roles: ['ADMIN_PASTORAL', 'CATOLIDER'],
        },
        {
          to: '/induccion',
          label: 'Control de Inducción',
          icon: UserCheck,
          roles: ['ADMIN_PASTORAL', 'CATOLIDER'],
        },
      ],
    },
    {
      group: 'Proyectos y Ubicación',
      roles: ['ADMIN_PASTORAL', 'CATOLIDER'],
      items: [
        {
          to: '/proyectos',
          label: 'Proyectos Receptores',
          icon: Building2,
          roles: ['ADMIN_PASTORAL', 'CATOLIDER'],
        },
        {
          to: '/ubicacion',
          label: 'Ubicación Voluntarios',
          icon: Shuffle,
          roles: ['ADMIN_PASTORAL', 'CATOLIDER'],
        },
        {
          to: '/reasignaciones',
          label: 'Reasignaciones',
          icon: Shuffle,
          roles: ['ADMIN_PASTORAL'],
        },
      ],
    },
    {
      group: 'Campo, Horas y Finanzas',
      roles: ['ADMIN_PASTORAL', 'CATOLIDER'],
      items: [
        {
          to: '/asistencias',
          label: 'Asistencia Proyectos',
          icon: Clock,
          roles: ['CATOLIDER'],
        },
        {
          to: '/pasajes',
          label: 'Planillas de Pasajes',
          icon: Coins,
          roles: ['ADMIN_PASTORAL'],
        },
      ],
    },
    {
      group: 'Desempeño, Podio y Cierre',
      roles: ['ADMIN_PASTORAL', 'CATOLIDER'],
      items: [
        {
          to: '/semaforos',
          label: 'Semáforo de Rendimiento',
          icon: Activity,
          roles: ['CATOLIDER'],
        },
        {
          to: '/base-madre',
          label: 'Base Madre',
          icon: Award,
          roles: ['ADMIN_PASTORAL'],
        },
        {
          to: '/certificados',
          label: 'Certificados',
          icon: FileBadge,
          roles: ['ADMIN_PASTORAL'],
        },
        {
          to: '/informes-proyectos',
          label: 'Respuestas Proyectos',
          icon: FileText,
          roles: ['ADMIN_PASTORAL'],
        },
        {
          to: '/podio',
          label: 'Podio y Premiación',
          icon: Trophy,
          roles: ['ADMIN_PASTORAL', 'CATOLIDER'],
        },
      ],
    },
    {
      group: 'Cuenta',
      roles: ['ADMIN_PASTORAL', 'CATOLIDER', 'VOLUNTARIO', 'ENCARGADO_RECEPTOR'],
      items: [
        {
          to: '/perfil',
          label: 'Mi Perfil',
          icon: UserCog,
          roles: ['ADMIN_PASTORAL', 'CATOLIDER', 'VOLUNTARIO', 'ENCARGADO_RECEPTOR'],
        },
      ],
    },
  ];

  return (
    <aside
      aria-label="Navegación principal"
      onMouseEnter={() => { if (!mobile) setIsHovered(true); }}
      onMouseLeave={() => { if (!mobile) setIsHovered(false); }}
      onFocusCapture={handleFocus}
      onBlurCapture={handleBlur}
      className={cn(
        'cato-sidebar group/sidebar h-dvh bg-cato-navy text-white flex flex-col shrink-0 transition-[width,box-shadow] duration-200 ease-out border-r border-cato-navy-dark shadow-lg z-30 sticky top-0',
        isEffectivelyCollapsed ? 'w-[72px]' : 'w-[260px]',
        isCollapsed && !isEffectivelyCollapsed && 'shadow-xl',
      )}
      data-collapsed={isEffectivelyCollapsed}
    >
      {/* 1. Header con Logo y Semestre */}
      <div className="shrink-0 p-4 border-b border-white/10">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0 flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-cato-gold flex items-center justify-center shrink-0 shadow-sm text-cato-navy">
              <Heart className="w-5 h-5 fill-cato-navy" />
            </div>
            {!isEffectivelyCollapsed && (
              <div className="flex flex-col truncate animate-in fade-in slide-in-from-left-1 duration-150">
                <span className="truncate font-extrabold text-[13px] tracking-wide leading-tight text-white">
                  CATOVOLUNTARIOS
                </span>
                <span className="text-[10px] text-blue-200/80">Pastoral UCB</span>
              </div>
            )}
          </div>

          <button
            onClick={onToggleCollapse}
            type="button"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-blue-200 hover:text-white hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cato-gold transition-colors"
            aria-label={mobile ? 'Cerrar menú' : isCollapsed ? 'Fijar menú abierto' : 'Contraer menú'}
            title={mobile ? 'Cerrar menú' : isCollapsed ? 'Fijar menú abierto' : 'Contraer menú'}
          >
            {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Selector de Semestre Activo */}
      </div>

      {/* 2. Lista de Navegación Dinámica por Rol */}
      <nav aria-label="Secciones" className="sidebar-navigation min-h-0 flex-1 overflow-y-auto px-2.5 py-3">
        <div className="space-y-5">
        {navGroups
          .filter((g) => g.roles.includes(userRole))
          .map((group, idx) => {
            const visibleItems = group.items.filter((item) => item.roles.includes(userRole));
            if (visibleItems.length === 0) return null;

            return (
              <section key={idx} aria-label={group.group} className="space-y-1">
                {!isEffectivelyCollapsed && (
                  <p className="mb-2 flex items-center gap-2 px-2.5 text-[10px] font-bold uppercase tracking-[0.12em] text-blue-200/75">
                    <span aria-hidden="true" className="h-px w-3 shrink-0 bg-white/25" />
                    {group.group}
                  </p>
                )}
                {visibleItems.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    title={isEffectivelyCollapsed ? item.label : undefined}
                    aria-label={item.label}
                    className={({ isActive }) =>
                      cn(
                        'relative flex min-h-10 items-center gap-3 rounded-lg px-3 text-[13px] font-medium transition-[background-color,color,transform,box-shadow] duration-150 group focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-cato-gold',
                        isActive
                          ? 'bg-cato-gold text-cato-navy font-bold shadow-sm ring-1 ring-inset ring-white/35'
                          : 'text-blue-100/90 hover:translate-x-1 hover:bg-white/10 hover:text-white',
                        isEffectivelyCollapsed && 'justify-center px-0 py-2.5 hover:translate-x-0',
                      )
                    }
                  >
                    <item.icon className="h-[18px] w-[18px] shrink-0 transition-transform duration-150 group-hover:scale-110 group-hover:-rotate-3" />
                    {!isEffectivelyCollapsed && <span className="truncate animate-in fade-in slide-in-from-left-1 duration-150">{item.label}</span>}
                  </NavLink>
                ))}
              </section>
            );
          })}
        </div>
      </nav>

      {/* 3. Footer de Usuario y Logout */}
      <div className="shrink-0 border-t border-white/10 bg-cato-navy-dark/70 p-3">
        {!isEffectivelyCollapsed ? (
          <div className="min-w-0 space-y-2 animate-in fade-in duration-150">
            <div className="flex min-w-0 items-center gap-2.5">
              <div aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/10 text-xs font-bold text-white">
                {(user?.nombres?.[0] || 'U').toLocaleUpperCase()}
                {(user?.primerApellido?.[0] || '').toLocaleUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-bold text-white" title={user ? `${user.nombres} ${user.primerApellido}` : 'Usuario'}>
                  {user ? `${user.nombres} ${user.primerApellido}` : 'Usuario'}
                </p>
                <p className="mt-0.5 truncate text-[11px] text-blue-100/75" title={user?.email || ''}>
                  {user?.email || ''}
                </p>
              </div>
            </div>
            <div className="flex min-w-0 items-center justify-between gap-2 border-t border-white/10 pt-2">
              <RoleBadge rol={userRole} className="max-w-[172px] truncate" />
              <button
                onClick={handleLogout}
                type="button"
                className="flex min-h-9 shrink-0 items-center gap-1.5 rounded-lg px-2 text-xs font-semibold text-rose-200 transition-[background-color,color] duration-150 hover:bg-rose-500/15 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-cato-gold cursor-pointer"
                aria-label="Cerrar sesión"
                title="Cerrar sesión"
              >
                <LogOut aria-hidden="true" className="h-3.5 w-3.5 transition-transform duration-150 group-hover/sidebar:-translate-x-0.5" />
                <span>Salir</span>
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={handleLogout}
            type="button"
            className="w-full flex min-h-10 items-center justify-center rounded-lg text-rose-300 transition-[background-color,color] duration-150 hover:text-white hover:bg-rose-500/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cato-gold"
            aria-label="Cerrar sesión"
            title="Cerrar sesión"
          >
            <LogOut aria-hidden="true" className="w-4 h-4" />
          </button>
        )}
      </div>
    </aside>
  );
};

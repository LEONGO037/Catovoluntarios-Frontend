import React, { useEffect, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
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
  Heart,
  Pin,
  PinOff,
  X,
  UserCheck,
  Trophy,
  UploadCloud,
  CalendarDays,
  FileText,
  UserCog,
  ChevronDown,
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
  const location = useLocation();
  const userRole: UserRole = user?.rol || 'INTERESADO';
  const [isHovered, setIsHovered] = useState(false);
  const isEffectivelyCollapsed = isCollapsed && !mobile && !isHovered;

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

  const activeGroupName = navGroups.find((group) =>
    group.roles.includes(userRole) && group.items.some((item) =>
      item.roles.includes(userRole) && (location.pathname === item.to || location.pathname.startsWith(`${item.to}/`)),
    ),
  )?.group;
  const [expandedGroup, setExpandedGroup] = useState<string | null>(null);
  const defaultExpandedGroup = activeGroupName ?? navGroups.find((group) => group.roles.includes(userRole))?.group ?? null;
  const visibleExpandedGroup = expandedGroup ?? defaultExpandedGroup;

  useEffect(() => {
    setExpandedGroup(null);
  }, [activeGroupName]);

  return (
    <aside
      aria-label="Navegación principal"
      onMouseEnter={() => { if (!mobile) setIsHovered(true); }}
      onMouseLeave={() => { if (!mobile) setIsHovered(false); }}
      className={cn(
        'cato-sidebar group/sidebar relative isolate flex shrink-0 flex-col border border-white/20 bg-cato-navy/95 text-white shadow-[0_18px_45px_-20px_rgba(0,64,119,0.85)] backdrop-blur-2xl transition-[width,transform,box-shadow] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] before:pointer-events-none before:absolute before:inset-0 before:rounded-[inherit] before:bg-gradient-to-br before:from-white/10 before:via-transparent before:to-cato-navy-dark/30 before:content-[""] z-30',
        mobile ? 'h-dvh w-64 rounded-none' : 'sticky top-3 h-[calc(100dvh-1.5rem)] rounded-3xl',
        isEffectivelyCollapsed ? 'w-[72px]' : 'w-[260px]',
        isCollapsed && !isEffectivelyCollapsed && 'shadow-xl',
      )}
      data-collapsed={isEffectivelyCollapsed}
    >
      {/* 1. Header con Logo y Semestre */}
      <div className="relative z-10 shrink-0 rounded-t-[inherit] border-b border-white/10 bg-white/[0.04] p-4 backdrop-blur-xl">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0 flex items-center gap-2.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-cato-gold/70 bg-cato-gold text-cato-navy shadow-[0_5px_18px_-7px_rgba(255,204,0,0.9)] transition-transform duration-300 hover:scale-105">
              <Heart className="h-5 w-5 fill-cato-navy transition-transform duration-300 group-hover/sidebar:scale-110" />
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

          {(!isEffectivelyCollapsed || mobile) && (
            <button
              onClick={onToggleCollapse}
              type="button"
              className={cn(
                'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-transparent transition-[background-color,color,border-color,transform] duration-200 hover:scale-105 hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cato-gold',
                isCollapsed && !mobile ? 'text-cato-gold hover:border-cato-gold/30' : 'text-blue-100/80 hover:text-white',
              )}
              aria-label={mobile ? 'Cerrar menú' : isCollapsed ? 'Fijar menú abierto' : 'Activar auto-ocultado del menú'}
              title={mobile ? 'Cerrar menú' : isCollapsed ? 'Fijar menú abierto' : 'Activar auto-ocultado del menú'}
            >
              {mobile ? <X aria-hidden="true" className="h-4 w-4" /> : isCollapsed ? (
                <PinOff aria-hidden="true" className="h-4 w-4" />
              ) : (
                <Pin aria-hidden="true" className="h-4 w-4 fill-current" />
              )}
            </button>
          )}
        </div>

        {/* Selector de Semestre Activo */}
      </div>

      {/* 2. Lista de Navegación Dinámica por Rol */}
      <nav aria-label="Secciones" className="sidebar-navigation relative z-10 min-h-0 flex-1 overflow-y-auto px-2.5 py-3">
        <div className="space-y-1.5">
        {navGroups
          .filter((g) => g.roles.includes(userRole))
          .map((group, groupIndex) => {
            const visibleItems = group.items.filter((item) => item.roles.includes(userRole));
            if (visibleItems.length === 0) return null;

            const isGroupExpanded = visibleExpandedGroup === group.group;
            const groupContentId = `sidebar-group-${groupIndex}`;

            return (
              <section key={group.group} aria-label={group.group} className="rounded-2xl">
                {!isEffectivelyCollapsed && (
                  <button
                    type="button"
                    aria-expanded={isGroupExpanded}
                    aria-controls={groupContentId}
                    onClick={() => setExpandedGroup(isGroupExpanded ? '' : group.group)}
                    className={cn(
                      'group flex min-h-10 w-full items-center justify-between gap-2 rounded-xl px-2.5 text-left text-[10px] font-bold uppercase tracking-[0.12em] transition-[background-color,color] duration-150 hover:bg-white/[0.07] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-cato-gold',
                      isGroupExpanded ? 'text-blue-100' : 'text-blue-200/75',
                    )}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span aria-hidden="true" className={cn('h-px w-3 shrink-0 transition-colors', isGroupExpanded ? 'bg-cato-gold' : 'bg-white/25')} />
                      <span className="truncate">{group.group}</span>
                    </span>
                    <ChevronDown aria-hidden="true" className={cn('h-3.5 w-3.5 shrink-0 transition-transform duration-200', isGroupExpanded && 'rotate-180 text-cato-gold')} />
                  </button>
                )}
                <div
                  id={groupContentId}
                  className={cn(
                    'grid transition-[grid-template-rows,opacity] duration-200 ease-out',
                    isGroupExpanded ? 'grid-rows-[1fr] opacity-100' : 'pointer-events-none grid-rows-[0fr] opacity-0',
                  )}
                  aria-hidden={!isGroupExpanded}
                >
                  <div className="min-h-0 overflow-hidden space-y-1 px-0.5">
                    {visibleItems.map((item) => (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        title={isEffectivelyCollapsed ? item.label : undefined}
                        aria-label={item.label}
                        tabIndex={isGroupExpanded ? undefined : -1}
                        className={({ isActive }) =>
                          cn(
                            'group relative flex min-h-10 items-center gap-3 rounded-2xl border border-transparent px-3 text-[13px] font-medium transition-[background-color,color,transform,box-shadow,border-color] duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-cato-gold',
                            isActive
                              ? 'border-cato-gold/50 bg-cato-gold text-cato-navy font-bold shadow-[0_6px_18px_-9px_rgba(255,204,0,0.85)]'
                              : 'text-blue-100/90 hover:translate-x-1 hover:border-white/10 hover:bg-white/10 hover:text-white',
                            isEffectivelyCollapsed && 'justify-center px-0 py-2.5 hover:translate-x-0',
                          )
                        }
                      >
                        <item.icon className="h-[18px] w-[18px] shrink-0 transition-transform duration-200 ease-out group-hover:scale-110 group-hover:rotate-3" />
                        {!isEffectivelyCollapsed && <span className="truncate animate-in fade-in slide-in-from-left-1 duration-150">{item.label}</span>}
                      </NavLink>
                    ))}
                  </div>
                </div>
              </section>
            );
          })}
        </div>
      </nav>

      {/* 3. Footer de Usuario y Logout */}
      <div className="relative z-10 shrink-0 rounded-b-[inherit] border-t border-white/10 bg-cato-navy-dark/55 p-3 backdrop-blur-xl">
        {!isEffectivelyCollapsed ? (
          <div className="min-w-0 space-y-2 animate-in fade-in duration-150">
            <div className="flex min-w-0 items-center gap-2.5">
              <div aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-xs font-bold text-white shadow-inner">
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

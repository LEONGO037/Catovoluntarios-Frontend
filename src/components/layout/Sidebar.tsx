import React, { useEffect, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import type { Icon } from '@phosphor-icons/react/dist/lib/types';
import {
  LogOut,
  Pin,
  PinOff,
  X,
  ChevronDown,
  ChevronsUp,
} from 'lucide-react';
import { SquaresFourIcon } from '@phosphor-icons/react/dist/csr/SquaresFour';
import { CalendarDotsIcon } from '@phosphor-icons/react/dist/csr/CalendarDots';
import { HandHeartIcon } from '@phosphor-icons/react/dist/csr/HandHeart';
import { FilesIcon } from '@phosphor-icons/react/dist/csr/Files';
import { BusIcon } from '@phosphor-icons/react/dist/csr/Bus';
import { CertificateIcon } from '@phosphor-icons/react/dist/csr/Certificate';
import { BuildingsIcon } from '@phosphor-icons/react/dist/csr/Buildings';
import { ClockIcon } from '@phosphor-icons/react/dist/csr/Clock';
import { FileArrowUpIcon } from '@phosphor-icons/react/dist/csr/FileArrowUp';
import { FileTextIcon } from '@phosphor-icons/react/dist/csr/FileText';
import { UsersThreeIcon } from '@phosphor-icons/react/dist/csr/UsersThree';
import { UserPlusIcon } from '@phosphor-icons/react/dist/csr/UserPlus';
import { CalendarCheckIcon } from '@phosphor-icons/react/dist/csr/CalendarCheck';
import { ClipboardTextIcon } from '@phosphor-icons/react/dist/csr/ClipboardText';
import { BrainIcon } from '@phosphor-icons/react/dist/csr/Brain';
import { ShieldCheckIcon } from '@phosphor-icons/react/dist/csr/ShieldCheck';
import { UserCheckIcon } from '@phosphor-icons/react/dist/csr/UserCheck';
import { MapPinAreaIcon } from '@phosphor-icons/react/dist/csr/MapPinArea';
import { ArrowsLeftRightIcon } from '@phosphor-icons/react/dist/csr/ArrowsLeftRight';
import { CoinsIcon } from '@phosphor-icons/react/dist/csr/Coins';
import { ChartLineUpIcon } from '@phosphor-icons/react/dist/csr/ChartLineUp';
import { DatabaseIcon } from '@phosphor-icons/react/dist/csr/Database';
import { TrophyIcon } from '@phosphor-icons/react/dist/csr/Trophy';
import { IdentificationCardIcon } from '@phosphor-icons/react/dist/csr/IdentificationCard';
import { HouseIcon } from '@phosphor-icons/react/dist/csr/House';
import { GearSixIcon } from '@phosphor-icons/react/dist/csr/GearSix';
import { useAuth } from '../../features/auth/hooks/useAuth';
import { RoleBadge } from '../feedback/RoleBadge';
import type { UserRole } from '../../types/auth.types';
import { cn } from '../../utils/cn';

interface NavItem {
  to: string;
  label: string;
  icon: Icon;
  badge?: string;
  roles: UserRole[];
}

interface NavGroup {
  group: string;
  icon: Icon;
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
      icon: HouseIcon,
      roles: ['ADMIN_PASTORAL'],
      items: [
        {
          to: '/dashboard',
          label: 'Dashboard Ejecutivo',
          icon: SquaresFourIcon,
          badge: 'Pastoral',
          roles: ['ADMIN_PASTORAL'],
        },
        {
          to: '/gestiones',
          label: 'Gestiones y Convocatoria',
          icon: CalendarDotsIcon,
          roles: ['ADMIN_PASTORAL'],
        },
        {
          to: '/configuracion',
          label: 'Configuración del Sistema',
          icon: GearSixIcon,
          roles: ['ADMIN_PASTORAL'],
        },
      ],
    },
    {
      group: userRole === 'CATOLIDER' ? 'Mi Seguimiento' : 'Mi Voluntariado',
      icon: HandHeartIcon,
      roles: ['VOLUNTARIO', 'CATOLIDER'],
      items: [
        {
          to: '/portal-voluntario',
          label: userRole === 'CATOLIDER' ? 'Seguimiento' : 'Mis Voluntariados y Horas',
          icon: HandHeartIcon,
          roles: ['VOLUNTARIO', 'CATOLIDER'],
        },
        {
          to: '/documentos',
          label: 'Carga de Documentos',
          icon: FilesIcon,
          roles: ['VOLUNTARIO', 'CATOLIDER'],
        },
        {
          to: '/mis-pasajes',
          label: 'Mi Planilla de Pasajes',
          icon: BusIcon,
          roles: ['VOLUNTARIO', 'CATOLIDER'],
        },
        {
          to: '/mis-certificados',
          label: 'Mis Certificados',
          icon: CertificateIcon,
          roles: ['VOLUNTARIO', 'CATOLIDER'],
        },
      ],
    },
    {
      group: 'Centro Receptor',
      icon: BuildingsIcon,
      roles: ['ENCARGADO_RECEPTOR'],
      items: [
        {
          to: '/receptor-asistencia',
          label: 'Asistencia Voluntarios',
          icon: ClockIcon,
          roles: ['ENCARGADO_RECEPTOR'],
        },
        {
          to: '/receptor-certificados',
          label: 'Subir Certificados',
          icon: FileArrowUpIcon,
          roles: ['ENCARGADO_RECEPTOR'],
        },
        {
          to: '/receptor-informe',
          label: 'Informe del Proyecto Receptor',
          icon: FileTextIcon,
          roles: ['ENCARGADO_RECEPTOR'],
        },
      ],
    },
    {
      group: 'Admisión y Convocatoria',
      icon: UserPlusIcon,
      roles: ['ADMIN_PASTORAL', 'CATOLIDER'],
      items: [
        {
          to: '/postulantes',
          label: 'Bandeja de Postulantes',
          icon: UsersThreeIcon,
          roles: ['ADMIN_PASTORAL', 'CATOLIDER'],
        },
        {
          to: '/catolideres',
          label: 'Selección de Catolíderes',
          icon: UserCheckIcon,
          roles: ['ADMIN_PASTORAL'],
        },
      ],
    },
    {
      group: 'Entrevistas y Psicología',
      icon: CalendarCheckIcon,
      roles: ['ADMIN_PASTORAL', 'CATOLIDER'],
      items: [
        {
          to: '/entrevistas',
          label: 'Agendar Citas y Turnos',
          icon: CalendarDotsIcon,
          roles: ['ADMIN_PASTORAL', 'CATOLIDER'],
        },
        {
          to: '/ficha-entrevista',
          label: 'Ficha de Entrevista',
          icon: ClipboardTextIcon,
          roles: ['ADMIN_PASTORAL', 'CATOLIDER'],
        },
        {
          to: '/psicologia',
          label: 'Citas Psicológicas E-SRE',
          icon: BrainIcon,
          roles: ['ADMIN_PASTORAL', 'CATOLIDER'],
        },
      ],
    },
    {
      group: 'Documentación',
      icon: FilesIcon,
      roles: ['ADMIN_PASTORAL', 'CATOLIDER'],
      items: [
        {
          to: '/validacion-documental',
          label: 'Validar Documentos',
          icon: ShieldCheckIcon,
          roles: ['ADMIN_PASTORAL', 'CATOLIDER'],
        },
        {
          to: '/induccion',
          label: 'Control de Inducción',
          icon: UserCheckIcon,
          roles: ['ADMIN_PASTORAL', 'CATOLIDER'],
        },
      ],
    },
    {
      group: 'Proyectos y Ubicación',
      icon: MapPinAreaIcon,
      roles: ['ADMIN_PASTORAL', 'CATOLIDER'],
      items: [
        {
          to: '/proyectos',
          label: 'Proyectos Receptores',
          icon: BuildingsIcon,
          roles: ['ADMIN_PASTORAL', 'CATOLIDER'],
        },
        {
          to: '/ubicacion',
          label: 'Ubicación Voluntarios',
          icon: MapPinAreaIcon,
          roles: ['ADMIN_PASTORAL', 'CATOLIDER'],
        },
        {
          to: '/reasignaciones',
          label: 'Reasignaciones',
          icon: ArrowsLeftRightIcon,
          roles: ['ADMIN_PASTORAL'],
        },
      ],
    },
    {
      group: 'Campo, Horas y Finanzas',
      icon: BusIcon,
      roles: ['ADMIN_PASTORAL', 'CATOLIDER'],
      items: [
        {
          to: '/asistencias',
          label: 'Asistencia Proyectos',
          icon: ClockIcon,
          roles: ['CATOLIDER'],
        },
        {
          to: '/pasajes',
          label: 'Planillas de Pasajes',
          icon: CoinsIcon,
          roles: ['ADMIN_PASTORAL'],
        },
      ],
    },
    {
      group: 'Desempeño, Podio y Cierre',
      icon: ChartLineUpIcon,
      roles: ['ADMIN_PASTORAL', 'CATOLIDER'],
      items: [
        {
          to: '/semaforos',
          label: 'Semáforo de Rendimiento',
          icon: ChartLineUpIcon,
          roles: ['CATOLIDER'],
        },
        {
          to: '/base-madre',
          label: 'Base Madre',
          icon: DatabaseIcon,
          roles: ['ADMIN_PASTORAL'],
        },
        {
          to: '/certificados',
          label: 'Certificados',
          icon: CertificateIcon,
          roles: ['ADMIN_PASTORAL'],
        },
        {
          to: '/informes-proyectos',
          label: 'Respuestas Proyectos',
          icon: FileTextIcon,
          roles: ['ADMIN_PASTORAL'],
        },
        {
          to: '/podio',
          label: 'Podio y Premiación',
          icon: TrophyIcon,
          roles: ['ADMIN_PASTORAL', 'CATOLIDER'],
        },
      ],
    },
    {
      group: 'Cuenta',
      icon: IdentificationCardIcon,
      roles: ['ADMIN_PASTORAL', 'CATOLIDER', 'VOLUNTARIO', 'ENCARGADO_RECEPTOR'],
      items: [
        {
          to: '/perfil',
          label: 'Mi Perfil',
          icon: IdentificationCardIcon,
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
  const [expandedGroups, setExpandedGroups] = useState<string[]>(() => activeGroupName ? [activeGroupName] : []);

  useEffect(() => {
    if (!activeGroupName) return;
    setExpandedGroups((current) => current.includes(activeGroupName) ? current : [...current, activeGroupName]);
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
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl transition-transform duration-300 hover:scale-105">
              <img
                src="/images/brand/logo_catovoluntarios.png"
                alt="Catovoluntarios"
                draggable={false}
                className="h-full w-full rounded-[inherit] object-cover"
              />
            </div>
            {!isEffectivelyCollapsed && (
              <div className="min-w-0 flex-1 animate-in fade-in slide-in-from-left-1 duration-150">
                <img
                  src="/images/brand/catovoluntarios.png"
                  alt="Catovoluntarios"
                  draggable={false}
                  className="h-[60px] w-[136px] max-w-full object-contain object-left"
                />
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
      <nav aria-label="Secciones" className="sidebar-navigation relative z-10 min-h-0 flex-1 overflow-y-auto px-2.5 py-2">
        {!isEffectivelyCollapsed && expandedGroups.length > 0 && (
          <div className="mb-1 flex justify-end">
            <button
              type="button"
              onClick={() => setExpandedGroups([])}
              className="inline-flex min-h-8 items-center gap-1.5 rounded-lg px-2 text-[10px] font-semibold text-blue-200/80 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-cato-gold"
              title="Contraer todas las secciones"
            >
              <ChevronsUp aria-hidden="true" className="h-3.5 w-3.5" />
              <span>Contraer todas</span>
            </button>
          </div>
        )}
        <div className="space-y-1">
        {navGroups
          .filter((g) => g.roles.includes(userRole))
          .map((group, groupIndex) => {
            const visibleItems = group.items.filter((item) => item.roles.includes(userRole));
            if (visibleItems.length === 0) return null;

            const isGroupExpanded = expandedGroups.includes(group.group);
            const groupContentId = `sidebar-group-${groupIndex}`;

            return (
              <section key={group.group} aria-label={group.group} className="rounded-2xl">
                <button
                  type="button"
                  aria-label={group.group}
                  aria-expanded={isGroupExpanded}
                  aria-controls={groupContentId}
                  title={isEffectivelyCollapsed ? group.group : undefined}
                  onClick={() => setExpandedGroups((current) =>
                    isGroupExpanded
                      ? current.filter((expandedGroup) => expandedGroup !== group.group)
                      : [...current, group.group],
                  )}
                  className={cn(
                    'group flex min-h-9 w-full items-center gap-2 rounded-xl text-left text-[9px] font-bold uppercase tracking-[0.06em] transition-[background-color,color,transform] duration-150 hover:bg-white/[0.07] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-cato-gold',
                    isEffectivelyCollapsed ? 'mx-auto h-10 w-10 justify-center px-0 hover:scale-105' : 'justify-between px-2',
                    isGroupExpanded ? 'bg-white/[0.08] text-white' : 'text-blue-200/75 hover:text-white',
                  )}
                >
                  <span className={cn('flex min-w-0 items-center', isEffectivelyCollapsed ? 'justify-center' : 'flex-1 gap-1.5')}>
                    <span
                      className={cn(
                        'flex h-7 w-7 shrink-0 items-center justify-center rounded-xl transition-[background-color,color,transform] duration-150',
                        isGroupExpanded
                          ? 'bg-white/10 text-blue-50'
                          : 'text-blue-200/80 group-hover:scale-110 group-hover:bg-white/10 group-hover:text-white',
                      )}
                    >
                      <group.icon aria-hidden="true" className="h-[18px] w-[18px]" weight="duotone" />
                    </span>
                    {!isEffectivelyCollapsed && <span className="min-w-0 flex-1 truncate" title={group.group}>{group.group}</span>}
                  </span>
                  {!isEffectivelyCollapsed && (
                      <ChevronDown aria-hidden="true" className={cn('h-3.5 w-3.5 shrink-0 transition-transform duration-200', isGroupExpanded && 'rotate-180 text-blue-100')} />
                  )}
                </button>
                <div
                  id={groupContentId}
                  className={cn(
                    'grid transition-[grid-template-rows,opacity] duration-200 ease-out',
                    isGroupExpanded ? 'grid-rows-[1fr] opacity-100' : 'pointer-events-none grid-rows-[0fr] opacity-0',
                  )}
                  aria-hidden={!isGroupExpanded}
                >
                  <div className="min-h-0 overflow-hidden space-y-0.5 px-0.5">
                    {visibleItems.map((item) => (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        title={isEffectivelyCollapsed ? item.label : undefined}
                        aria-label={item.label}
                        tabIndex={isGroupExpanded ? undefined : -1}
                        className={({ isActive }) =>
                          cn(
                            'group relative flex min-h-9 items-center gap-2.5 rounded-2xl border border-transparent px-3 text-xs font-medium transition-[background-color,color,transform,box-shadow,border-color] duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-cato-gold',
                            isActive
                              ? 'border-cato-gold/50 bg-cato-gold text-cato-navy font-bold shadow-[0_6px_18px_-9px_rgba(255,204,0,0.85)]'
                              : 'text-blue-100/90 hover:translate-x-1 hover:border-white/10 hover:bg-white/10 hover:text-white',
                            isEffectivelyCollapsed && 'justify-center px-0 py-2.5 hover:translate-x-0',
                          )
                        }
                      >
                        <item.icon aria-hidden="true" className="h-[18px] w-[18px] shrink-0 transition-transform duration-200 ease-out group-hover:scale-110 group-hover:rotate-3" weight="duotone" />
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

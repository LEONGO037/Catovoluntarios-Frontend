import type { UserRole } from '../types/auth.types';

export interface RoleConfig {
  label: string;
  badgeClass: string;
  pillColor: string;
  bgHex: string;
  textHex: string;
  dotColor: string;
  pastelStripHex: string;
  pastelSurfaceHex: string;
  pastelBorderHex: string;
  headerHex: string;
  description: string;
  defaultRoute: string;
}

export const ROLE_CONFIGS: Record<UserRole, RoleConfig> = {
  ADMIN_PASTORAL: {
    label: 'Administración Pastoral',
    badgeClass: 'badge-role-admin',
    pillColor: 'bg-emerald-400',
    bgHex: '#ECFDF5',
    textHex: '#065F46',
    dotColor: '#34D399',
    pastelStripHex: '#A7F3D0',
    pastelSurfaceHex: '#ECFDF5',
    pastelBorderHex: '#A7F3D0',
    headerHex: '#D1FAE5',
    description: 'Coordinación ejecutiva y gestión global de Pastoral UCB',
    defaultRoute: '/dashboard',
  },
  CATOLIDER: {
    label: 'Catolíder',
    badgeClass: 'badge-role-catolider',
    pillColor: 'bg-rose-400',
    bgHex: '#FEF2F2',
    textHex: '#991B1B',
    dotColor: '#F87171',
    pastelStripHex: '#FECACA',
    pastelSurfaceHex: '#FEF2F2',
    pastelBorderHex: '#FECACA',
    headerHex: '#FEE2E2',
    description: 'Líder estudiantil a cargo de centro receptor y entrevistas',
    defaultRoute: '/asistencias',
  },
  VOLUNTARIO: {
    label: 'Catovoluntario Activo',
    badgeClass: 'badge-role-voluntario',
    pillColor: 'bg-amber-400',
    bgHex: '#FEFCE8',
    textHex: '#854D0E',
    dotColor: '#FBBF24',
    pastelStripHex: '#FDE68A',
    pastelSurfaceHex: '#FEFCE8',
    pastelBorderHex: '#FDE68A',
    headerHex: '#FEF9C3',
    description: 'Estudiante voluntario activo con horas en campo',
    defaultRoute: '/portal-voluntario',
  },
  ENCARGADO_RECEPTOR: {
    label: 'Encargado Receptor',
    badgeClass: 'badge-role-receptor',
    pillColor: 'bg-purple-400',
    bgHex: '#FAF5FF',
    textHex: '#6B21A8',
    dotColor: '#C084FC',
    pastelStripHex: '#E9D5FF',
    pastelSurfaceHex: '#FAF5FF',
    pastelBorderHex: '#E9D5FF',
    headerHex: '#F3E8FF',
    description: 'Supervisor de institución receptora para control de asistencia y certificados',
    defaultRoute: '/receptor-asistencia',
  },
  POSTULANTE: {
    label: 'Postulante en Proceso',
    badgeClass: 'badge-role-postulante',
    pillColor: 'bg-blue-400',
    bgHex: '#EFF6FF',
    textHex: '#1E40AF',
    dotColor: '#60A5FA',
    pastelStripHex: '#BFDBFE',
    pastelSurfaceHex: '#EFF6FF',
    pastelBorderHex: '#BFDBFE',
    headerHex: '#DBEAFE',
    description: 'Aspirante en fase de admisión y evaluación',
    defaultRoute: '/login',
  },
  INTERESADO: {
    label: 'Interesado / Visitante',
    badgeClass: 'badge-role-interesado',
    pillColor: 'bg-sky-400',
    bgHex: '#F0F9FF',
    textHex: '#0369A1',
    dotColor: '#38BDF8',
    pastelStripHex: '#BAE6FD',
    pastelSurfaceHex: '#F0F9FF',
    pastelBorderHex: '#BAE6FD',
    headerHex: '#E0F2FE',
    description: 'Visitante explorando la convocatoria de Pastoral',
    defaultRoute: '/',
  },
};

export function getDefaultRouteForRole(rol?: UserRole): string {
  if (!rol) return '/login';
  return ROLE_CONFIGS[rol]?.defaultRoute || '/login';
}

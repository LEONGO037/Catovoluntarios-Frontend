import React, { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../../auth/hooks/useAuth';
import { useActiveSemester } from '../../../components/layout/active-semester';
import { KpiCards } from './KpiCards';
import { QuotaStorageBar } from './QuotaStorageBar';
import { SemaforoWidget } from './SemaforoWidget';
import { UrgentNotifications } from './UrgentNotifications';
import type {
  DashboardMetricsResponse,
  CuposProyectosResponse,
  SemaforoOperativoResponse,
  NotificacionUrgente,
} from '../../../services/dashboard.service';
import { dashboardService } from '../../../services/dashboard.service';
import { Download, RefreshCw } from 'lucide-react';
import { Button } from '../../../components/ui/Button';

export const DashboardPastoral: React.FC = () => {
  const { user } = useAuth();
  const semestreActivo = useActiveSemester();
  const [metrics, setMetrics] = useState<DashboardMetricsResponse | null>(null);
  const [cupos, setCupos] = useState<CuposProyectosResponse | null>(null);
  const [semaforos, setSemaforos] = useState<SemaforoOperativoResponse | null>(null);
  const [notifications, setNotifications] = useState<NotificacionUrgente[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadErrors, setLoadErrors] = useState({ metrics: false, cupos: false, semaforos: false, notifications: false });

  const loadDashboardData = useCallback(async () => {
    setIsLoading(true);
    setLoadErrors({ metrics: false, cupos: false, semaforos: false, notifications: false });

    const hoy = new Date();
    const mes = hoy.getMonth() + 1;
    const anio = hoy.getFullYear();

    const [metricsResult, cuposResult, semaforosResult, notificationsResult] =
      await Promise.allSettled([
        dashboardService.getMetrics(semestreActivo, mes, anio),
        dashboardService.getCuposProyectos(semestreActivo),
        dashboardService.getSemaforoOperativo(mes, anio),
        dashboardService.getNotificaciones(),
      ]);

    const nextErrors = {
      metrics: metricsResult.status === 'rejected',
      cupos: cuposResult.status === 'rejected',
      semaforos: semaforosResult.status === 'rejected',
      notifications: notificationsResult.status === 'rejected',
    };

    if (metricsResult.status === 'fulfilled') setMetrics(metricsResult.value);
    else console.error('Error al cargar las métricas del dashboard:', metricsResult.reason);
    if (cuposResult.status === 'fulfilled') setCupos(cuposResult.value);
    else console.error('Error al cargar la ocupación de cupos:', cuposResult.reason);
    if (semaforosResult.status === 'fulfilled') setSemaforos(semaforosResult.value);
    else console.error('Error al cargar el semáforo operativo:', semaforosResult.reason);
    if (notificationsResult.status === 'fulfilled') setNotifications(notificationsResult.value);
    else console.error('Error al cargar las alertas del dashboard:', notificationsResult.reason);

    setLoadErrors(nextErrors);
    setIsLoading(false);
  }, [semestreActivo]);

  useEffect(() => {
    void loadDashboardData();
  }, [loadDashboardData]);

  const handleExportReport = () => {
    const totalPost = metrics?.kpis?.totalPostulantes?.value ?? 0;
    const activos = metrics?.kpis?.voluntariosActivos?.value ?? 0;
    const polizas = metrics?.kpis?.polizasValidadas?.value ?? 0;
    const horas = metrics?.kpis?.horasTotalesMes?.value ?? 0;

    const blob = new Blob(
      [
        `PROGRAMA CATOVOLUNTARIOS UCB — GESTIÓN ${metrics?.semestre ?? semestreActivo}\nReporte Ejecutivo Pastoral\nFecha: ${new Date().toLocaleDateString()}\nTotal Postulantes: ${totalPost}\nVoluntarios en Campo: ${activos}\nPólizas Validadas: ${polizas}\nHoras ${metrics?.periodo ?? 'del mes'}: ${horas} h\n`,
      ],
      { type: 'text/plain;charset=utf-8' },
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Reporte_Ejecutivo_Pastoral_${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-7 text-left">
      {/* 1. Header con Saludo y Acciones Rápidas */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-cato-border shadow-card">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-extrabold uppercase tracking-widest text-cato-navy bg-blue-100 px-3 py-0.5 rounded-full">
              Dashboard Ejecutivo
            </span>
            <span className="text-xs font-semibold text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" />
              Gestión {semestreActivo} en curso
            </span>
          </div>

          <h1 className="page-title">
            Bienvenido(a), {user ? `${user.nombres} ${user.primerApellido}` : 'Usuario'}
          </h1>
          <p className="text-xs sm:text-sm text-cato-muted max-w-2xl">
            Cuadro de mando integral de Pastoral Universitaria UCB Regional La Paz. Supervisión de admisión, cupos por proyecto y semáforos cualitativos.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <Button
            variant="outline"
            size="sm"
            onClick={loadDashboardData}
            isLoading={isLoading}
            leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
            title="Refrescar métricas"
          >
            Actualizar
          </Button>

          <Button
            variant="cta"
            size="sm"
            onClick={handleExportReport}
            leftIcon={<Download className="w-3.5 h-3.5" />}
            className="shadow-sm font-bold"
          >
            Descargar Reporte (.txt)
          </Button>
        </div>
      </div>

      {/* 2. Tarjetas KPI Principales */}
      <KpiCards metrics={metrics} isLoading={isLoading} hasError={loadErrors.metrics} />

      {/* 3. Barra Visual de Ocupación de Cupos */}
      <QuotaStorageBar data={cupos} isLoading={isLoading} hasError={loadErrors.cupos} />

      {/* 4. Semáforo Operativo del Mes */}
      <SemaforoWidget data={semaforos} isLoading={isLoading} hasError={loadErrors.semaforos} />

      {/* 5. Alertas y Notificaciones Urgentes */}
      <UrgentNotifications notifications={notifications} isLoading={isLoading} hasError={loadErrors.notifications} />
    </div>
  );
};

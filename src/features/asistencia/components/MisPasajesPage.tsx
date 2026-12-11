import React, { useEffect, useState } from 'react';
import { Coins, Building2, CheckCircle2, Clock, Eye, Download, AlertCircle, Loader2, PenLine } from 'lucide-react';
import { useAuth } from '../../auth/hooks/useAuth';
import { useActiveSemester } from '../../../components/layout/active-semester';
import { Button } from '../../../components/ui/Button';
import { asistenciaApi, mensajeDeError } from '../../../services/asistencia.service';
import type { MiPasajeFila, MisPasajesResponse } from '../types/asistencia.types';

const ESTADOS: Record<MiPasajeFila['estado'], { texto: string; clase: string; Icono: typeof Clock }> = {
  EN_REVISION: { texto: 'En Revisión Pastoral', clase: 'bg-amber-50 text-amber-800 border-amber-200', Icono: Clock },
  PENDIENTE_FIRMA: { texto: 'Listo para firmar', clase: 'bg-blue-50 text-cato-navy border-blue-200', Icono: PenLine },
  FIRMADO_RECIBI_CONFORME: { texto: 'Firmado', clase: 'bg-blue-50 text-cato-navy border-blue-200', Icono: CheckCircle2 },
  DESEMBOLSADO: { texto: 'Entregado', clase: 'bg-emerald-50 text-emerald-700 border-emerald-200', Icono: CheckCircle2 },
};

/** P-18 · Mis Pasajes: el Catovoluntario consulta y descarga ÚNICAMENTE su propia planilla. */
export const MisPasajesPage: React.FC = () => {
  const { user } = useAuth();
  const semestre = useActiveSemester();
  const [datos, setDatos] = useState<MisPasajesResponse | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [errorConsulta, setErrorConsulta] = useState<string | null>(null);
  const [intento, setIntento] = useState(0);
  const [descargando, setDescargando] = useState<string | null>(null);

  useEffect(() => {
    let activo = true;
    setCargando(true);
    setDatos(null);
    setErrorConsulta(null);
    setError(null);
    asistenciaApi
      .misPasajes(semestre)
      .then((d) => activo && setDatos(d))
      .catch((err: unknown) => activo && setErrorConsulta(mensajeDeError(err, 'No se pudo cargar tu planilla de pasajes.')))
      .finally(() => activo && setCargando(false));
    return () => {
      activo = false;
    };
  }, [semestre, intento]);

  const descargar = async (fila: MiPasajeFila) => {
    const clave = `${fila.anio}-${fila.mes}`;
    setDescargando(clave);
    setError(null);
    try {
      await asistenciaApi.descargarMiPlanilla(fila.mes, fila.anio, semestre);
    } catch (err: unknown) {
      setError(mensajeDeError(err, 'No se pudo descargar la planilla.'));
    } finally {
      setDescargando(null);
    }
  };

  const filas = datos?.filas ?? [];
  const tarifa = filas[0]?.tarifa;
  const proyecto = filas[0]?.proyecto || user?.proyectoNombre || 'tu proyecto receptor';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-amber-800 bg-amber-100 px-3 py-1 rounded-full border border-amber-200 inline-flex items-center gap-1.5">
            <Coins className="w-3.5 h-3.5 text-amber-700" />
            Reposición de Pasajes · Solo Lectura
          </span>
          <h1 className="page-title mt-2">Mi Planilla de Pasajes</h1>
          <p className="text-sm text-cato-muted mt-0.5">
            Detalle mensual de tus pasajes según los días presenciales validados en{' '}
            <strong className="text-cato-navy">{proyecto}</strong> · Gestión {semestre}.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 text-xs font-semibold text-cato-navy bg-blue-50 border border-blue-200 px-3.5 py-2 rounded-xl">
          <Eye className="w-4 h-4" />
          <span>Vista Personal</span>
        </div>
      </div>

      {errorConsulta && (
        <div className="cato-card space-y-3">
          <p role="alert" className="text-sm text-rose-800">{errorConsulta}</p>
          <Button variant="outline" onClick={() => setIntento((valor) => valor + 1)}>Volver a intentar</Button>
        </div>
      )}

      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-800 px-4 py-3 rounded-xl flex items-center gap-2 text-sm">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-cato-border p-4 shadow-card">
          <p className="text-xs text-cato-muted font-medium">Tarifa Fija del Proyecto</p>
          <p className="text-2xl font-black text-cato-navy mt-1">{tarifa !== undefined ? `${tarifa} Bs / día` : '—'}</p>
        </div>
        <div className="bg-white rounded-2xl border border-cato-border p-4 shadow-card">
          <p className="text-xs text-cato-muted font-medium">Total Días Validados (Gestión)</p>
          <p className="text-2xl font-black text-cato-navy mt-1">{datos ? `${datos.totales.dias} días` : '—'}</p>
        </div>
        <div className="bg-white rounded-2xl border border-cato-border p-4 shadow-card">
          <p className="text-xs text-cato-muted font-medium">Total Reposición Acumulada</p>
          <p className="text-2xl font-black text-emerald-700 mt-1">{datos ? `${datos.totales.monto} Bs` : '—'}</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-cato-border shadow-card overflow-hidden">
        <div className="p-4 border-b border-cato-border flex items-center gap-2">
          <h2 className="font-bold text-base text-cato-navy">Detalle de Mi Planilla Mensual</h2>
          {cargando && <Loader2 className="w-4 h-4 animate-spin text-cato-muted" />}
        </div>
        <div className="overflow-x-auto" tabIndex={0}>
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-cato-canvas border-b border-cato-border text-xs uppercase text-cato-muted font-bold">
                <th className="py-3 px-4">Mes</th>
                <th className="py-3 px-4">Proyecto Receptor</th>
                <th className="py-3 px-4">Días Validados</th>
                <th className="py-3 px-4">Tarifa Fija</th>
                <th className="py-3 px-4">Monto Total</th>
                <th className="py-3 px-4">Estado</th>
                <th className="py-3 px-4 text-right">Planilla</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cato-border text-sm">
              {filas.map((row) => {
                const { texto, clase, Icono } = ESTADOS[row.estado] ?? ESTADOS.EN_REVISION;
                const clave = `${row.anio}-${row.mes}`;
                return (
                  <tr key={`${row.asignacionId}-${clave}`} className="hover:bg-gray-50/70">
                    <td className="py-3 px-4 font-bold text-cato-navy">
                      {row.mesNombre} {row.anio}
                    </td>
                    <td className="py-3 px-4 text-xs text-cato-slate">
                      <span className="inline-flex items-center gap-1">
                        <Building2 className="w-3.5 h-3.5 text-cato-muted" />
                        {row.proyecto}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-semibold">{row.dias} días</td>
                    <td className="py-3 px-4 text-xs text-cato-muted">{row.tarifa} Bs</td>
                    <td className="py-3 px-4 font-black text-cato-navy">{row.monto} Bs</td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex items-center gap-1 text-xs font-bold border px-2.5 py-0.5 rounded-full ${clase}`}>
                        <Icono className="w-3 h-3" />
                        {texto}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => void descargar(row)}
                        isLoading={descargando === clave}
                        leftIcon={<Download className="w-3.5 h-3.5" />}
                      >
                        Excel
                      </Button>
                    </td>
                  </tr>
                );
              })}
              {!errorConsulta && filas.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-sm text-cato-muted">
                    {cargando
                      ? 'Cargando tu planilla…'
                      : 'Aún no tienes jornadas presenciales validadas en esta gestión. Tus pasajes aparecerán cuando el encargado de tu proyecto apruebe tus registros.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

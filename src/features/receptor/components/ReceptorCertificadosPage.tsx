import { useConfirmation } from '../../../components/feedback/useConfirmation';
/* oxlint-disable react/set-state-in-effect */
import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  UploadCloud,
  FileBadge,
  CheckCircle2,
  Building2,
  FileText,
  Trash2,
  Clock,
  AlertCircle,
  ExternalLink,
  Loader2,
  RefreshCw,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../../auth/hooks/useAuth';
import { useActiveSemester } from '../../../components/layout/active-semester';
import { Button } from '../../../components/ui/Button';
import { semaforosService } from '../../semaforos/services/semaforos.service';
import type { CertificadoFundacionItem } from '../../semaforos/types/semaforo.types';

interface VoluntarioItem {
  id: number;
  nombre: string;
  ci: string;
  carrera: string;
  horasCumplidas: number;
  certificado?: CertificadoFundacionItem | null;
}

export const ReceptorCertificadosPage: React.FC = () => {
  const { user } = useAuth();
  const semestreActivo = useActiveSemester();
  const { confirm, confirmation } = useConfirmation();
  const [proyectoId, setProyectoId] = useState<number>(user?.proyectoAsignadoId || 0);
  const [nombreProyecto, setNombreProyecto] = useState<string>(
    user?.proyectoNombre || 'Centro / Proyecto Receptor',
  );
  const [proyectosDisponibles, setProyectosDisponibles] = useState<
    Array<{ id: number; nombreProyecto: string; institucionMatriz: string; semestre: string }>
  >([]);

  const [lista, setLista] = useState<VoluntarioItem[]>([]);
  const [cargando, setCargando] = useState<boolean>(true);
  const [subiendoId, setSubiendoId] = useState<number | null>(null);
  const [selectedVolId, setSelectedVolId] = useState<string>('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [observaciones, setObservaciones] = useState<string>('');
  /** Calificación de la institución al voluntario (1–5); '' = sin calificar. Alimenta el ranking de Base Madre. */
  const [calificacion, setCalificacion] = useState<string>('');
  const [subiendoFormulario, setSubiendoFormulario] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [toast, setToast] = useState<{ tipo: 'success' | 'error'; mensaje: string } | null>(null);

  const cargarDatos = useCallback(
    async (proyectoOverride?: number) => {
      setCargando(true);
      try {
        const res = await semaforosService.obtenerMiProyectoCertificadosFundacion(
          semestreActivo,
          proyectoOverride || (proyectoId > 0 ? proyectoId : undefined),
        );

        if (res?.proyecto) {
          setProyectoId(res.proyecto.id);
          setNombreProyecto(res.proyecto.nombreProyecto);
        }
        setProyectosDisponibles(res?.proyectosDisponibles || []);

        const items: VoluntarioItem[] = (res?.voluntarios || []).map((v) => ({
          id: v.usuarioId,
          nombre: v.nombreCompleto,
          ci: v.ci,
          carrera: v.carrera,
          horasCumplidas: v.horasCumplidas || 0,
          certificado: v.certificado,
        }));

        setLista(items);
        setSelectedVolId((prev) => {
          if (prev && items.some((i) => String(i.id) === prev)) return prev;
          const primeroPendiente = items.find((i) => !i.certificado);
          return primeroPendiente ? String(primeroPendiente.id) : items[0] ? String(items[0].id) : '';
        });
      } catch (error) {
        console.error('Error cargando datos de certificados de fundación:', error);
        setToast({
          tipo: 'error',
          mensaje: 'Error al conectar con el servidor para consultar los certificados de tu proyecto.',
        });
      } finally {
        setCargando(false);
      }
    },
    [proyectoId, semestreActivo],
  );

  useEffect(() => {
    void cargarDatos();
  }, [cargarDatos]);

  const subirPdfParaVoluntario = async (
    volId: number,
    file: File,
    obsText?: string,
    calificacionInstitucion?: string,
  ): Promise<boolean> => {
    const esPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    if (!esPdf) {
      setToast({
        tipo: 'error',
        mensaje: 'Solo se permiten archivos en formato PDF (.pdf) para el certificado institucional.',
      });
      return false;
    }

    const formData = new FormData();
    formData.append('file', file);
    if (proyectoId > 0) {
      formData.append('proyectoId', String(proyectoId));
    }
    formData.append('usuarioId', String(volId));
    formData.append('semestre', semestreActivo);
    if (obsText?.trim()) {
      formData.append('observaciones', obsText.trim());
    }
    if (calificacionInstitucion) {
      formData.append('calificacionInstitucion', calificacionInstitucion);
    }

    const nuevoCert = await semaforosService.subirCertificadoFundacion(formData);
    setLista((prev) =>
      prev.map((v) => (v.id === volId ? { ...v, certificado: nuevoCert } : v)),
    );

    const vol = lista.find((v) => v.id === volId);
    setToast({
      tipo: 'success',
      mensaje: `Certificado PDF "${file.name}" subido exitosamente para ${vol?.nombre || 'el catovoluntario'}.`,
    });
    setTimeout(() => setToast(null), 5000);
    return true;
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVolId) {
      setToast({ tipo: 'error', mensaje: 'Selecciona a un catovoluntario de la lista.' });
      return;
    }
    if (!selectedFile) {
      setToast({ tipo: 'error', mensaje: 'Adjunta el certificado en formato PDF (.pdf).' });
      return;
    }

    setSubiendoFormulario(true);
    try {
      const ok = await subirPdfParaVoluntario(Number(selectedVolId), selectedFile, observaciones, calificacion);
      if (ok) {
        setSelectedFile(null);
        setObservaciones('');
        setCalificacion('');
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    } catch (err: any) {
      console.error('Error al subir certificado de fundación:', err);
      setToast({
        tipo: 'error',
        mensaje: err?.message || 'Error al subir el certificado PDF.',
      });
    } finally {
      setSubiendoFormulario(false);
    }
  };

  const handleFileChange = async (
    volId: number,
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSubiendoId(volId);
    try {
      await subirPdfParaVoluntario(volId, file);
    } catch (err: any) {
      console.error('Error al subir certificado de fundación:', err);
      setToast({
        tipo: 'error',
        mensaje: err?.message || 'Error al subir el archivo del certificado PDF.',
      });
    } finally {
      setSubiendoId(null);
      e.target.value = '';
    }
  };

  const handleRemoveFile = async (volId: number, certId?: number) => {
    if (!certId) return;
    if (!await confirm('¿Estás seguro de eliminar este certificado PDF de la fundación?')) return;

    try {
      await semaforosService.eliminarCertificadoFundacion(certId);
      setLista((prev) =>
        prev.map((v) => (v.id === volId ? { ...v, certificado: undefined } : v)),
      );
      setToast({
        tipo: 'success',
        mensaje: 'Certificado eliminado correctamente.',
      });
      setTimeout(() => setToast(null), 4000);
    } catch (err: any) {
      console.error('Error al eliminar certificado:', err);
      setToast({
        tipo: 'error',
        mensaje: err?.message || 'Error al eliminar el certificado.',
      });
    }
  };

  const subidos = lista.filter((v) => !!v.certificado).length;

  return (
    <div className="space-y-6">
      {confirmation}
      {/* Encabezado */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-extrabold uppercase tracking-wider text-purple-800 bg-purple-100 px-3 py-1 rounded-full border border-purple-200 inline-flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-purple-700" />
              {nombreProyecto} · Gestión {semestreActivo}
            </span>
            {proyectosDisponibles.length > 1 && (
              <select
                aria-label="Cambiar proyecto receptor"
                value={proyectoId || ''}
                onChange={(e) => {
                  const id = Number(e.target.value);
                  setProyectoId(id);
                  void cargarDatos(id);
                }}
                className="text-xs font-semibold border border-cato-border rounded-lg px-2.5 py-1 bg-white text-cato-navy"
              >
                {proyectosDisponibles.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nombreProyecto}
                  </option>
                ))}
              </select>
            )}
            <button
              onClick={() => void cargarDatos()}
              className="p-1 text-cato-muted hover:text-cato-navy rounded-lg hover:bg-slate-100 transition-colors"
              title="Recargar datos"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${cargando ? 'animate-spin' : ''}`} />
            </button>
          </div>
          <h1 className="page-title mt-2">
            Certificados de la Institución Externa (PDF)
          </h1>
          <p className="text-sm text-cato-muted mt-0.5">
            Selecciona al Catovoluntario participante y sube el certificado en formato PDF otorgado por tu institución.
          </p>
        </div>

        <div className="bg-white border border-cato-border rounded-xl px-4 py-2.5 shadow-xs text-right">
          <p className="text-xs text-cato-muted font-semibold uppercase">Progreso de Subida</p>
          <p className="text-lg font-black text-cato-navy">
            {subidos} / {lista.length} <span className="text-xs font-medium text-cato-muted">cargados</span>
          </p>
        </div>
      </div>

      {/* Nota informativa */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-start gap-3 text-xs text-blue-900">
        <AlertCircle className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
        <div>
          <p className="font-bold">Certificado Oficial de la Institución Externa</p>
          <p className="mt-0.5 text-blue-800/90">
            Este módulo es exclusivo para que la institución receptora suba en PDF el certificado que otorga a los catovoluntarios que asistieron a su centro (independiente del certificado que emite Pastoral UCB).
          </p>
        </div>
      </div>

      {toast && (
        <div
          className={`px-4 py-3 rounded-xl flex items-center gap-2 text-sm font-semibold shadow-sm ${
            toast.tipo === 'success'
              ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border border-rose-200 text-rose-800'
          }`}
        >
          {toast.tipo === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          )}
          <span>{toast.mensaje}</span>
        </div>
      )}

      {/* Formulario explícito para elegir Catovoluntario y subir PDF */}
      {!cargando && lista.length > 0 && (
        <form
          onSubmit={handleFormSubmit}
          className="bg-white rounded-2xl border border-cato-border p-5 sm:p-6 shadow-card space-y-4"
        >
          <div className="flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-cato-gold" />
            <h2 className="text-base font-extrabold text-cato-navy">
              Subir Certificado PDF por Catovoluntario
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
            <div>
              <label
                htmlFor="select-voluntario-cert"
                className="block text-xs font-bold text-cato-navy mb-1.5"
              >
                Elegir Catovoluntario *
              </label>
              <select
                id="select-voluntario-cert"
                value={selectedVolId}
                onChange={(e) => setSelectedVolId(e.target.value)}
                required
                className="w-full px-3 py-2 text-sm border border-cato-border rounded-xl bg-white text-cato-navy focus:outline-none focus:ring-2 focus:ring-cato-gold/40"
              >
                <option value="">-- Selecciona un catovoluntario --</option>
                {lista.map((vol) => (
                  <option key={vol.id} value={vol.id}>
                    {vol.nombre} (CI: {vol.ci}) {vol.certificado ? '· Ya tiene PDF' : '· Pendiente'}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="input-pdf-cert"
                className="block text-xs font-bold text-cato-navy mb-1.5"
              >
                Archivo del Certificado (PDF) *
              </label>
              <input
                ref={fileInputRef}
                id="input-pdf-cert"
                type="file"
                accept=".pdf,application/pdf"
                onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                className="block w-full text-xs text-cato-slate file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-cato-navy file:text-white hover:file:bg-cato-navy/90 border border-cato-border rounded-xl p-1 bg-slate-50"
              />
            </div>

            <div>
              <label
                htmlFor="input-obs-cert"
                className="block text-xs font-bold text-cato-navy mb-1.5"
              >
                Observaciones (opcional)
              </label>
              <input
                id="input-obs-cert"
                type="text"
                value={observaciones}
                onChange={(e) => setObservaciones(e.target.value)}
                placeholder="Ej. Participación destacada, 60h"
                className="w-full px-3 py-2 text-sm border border-cato-border rounded-xl bg-white text-cato-navy focus:outline-none focus:ring-2 focus:ring-cato-gold/40"
              />
            </div>

            <div>
              <label
                htmlFor="input-calificacion-cert"
                className="block text-xs font-bold text-cato-navy mb-1.5"
              >
                Calificación de la institución (opcional)
              </label>
              <select
                id="input-calificacion-cert"
                value={calificacion}
                onChange={(e) => setCalificacion(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-cato-border rounded-xl bg-white text-cato-navy focus:outline-none focus:ring-2 focus:ring-cato-gold/40"
              >
                <option value="">Sin calificar</option>
                <option value="5">5 · Excelente</option>
                <option value="4">4 · Muy bueno</option>
                <option value="3">3 · Bueno</option>
                <option value="2">2 · Regular</option>
                <option value="1">1 · Insuficiente</option>
              </select>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
            <p className="text-xs text-cato-muted">
              {selectedFile
                ? `Archivo seleccionado: ${selectedFile.name}`
                : 'Formato admitido: únicamente documento PDF (.pdf).'}
            </p>
            <Button
              type="submit"
              variant="primary"
              disabled={subiendoFormulario || !selectedVolId || !selectedFile}
              leftIcon={
                subiendoFormulario ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <UploadCloud className="w-4 h-4" />
                )
              }
            >
              {subiendoFormulario ? 'Subiendo PDF...' : 'Subir Certificado PDF'}
            </Button>
          </div>
        </form>
      )}

      {/* Lista de Voluntarios */}
      {cargando ? (
        <div className="bg-white rounded-2xl border border-cato-border p-12 text-center shadow-card">
          <Loader2 className="w-8 h-8 text-cato-gold animate-spin mx-auto mb-3" />
          <p className="text-sm font-semibold text-cato-navy">Cargando voluntarios asignados a tu institución...</p>
        </div>
      ) : lista.length === 0 ? (
        <div className="bg-white rounded-2xl border border-cato-border p-12 text-center shadow-card">
          <Building2 className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-cato-navy">No se encontraron voluntarios en este proyecto</h3>
          <p className="text-xs text-cato-muted mt-1 max-w-md mx-auto">
            Asegúrate de que tu usuario esté vinculado al proyecto receptor y que existan catovoluntarios asignados para la gestión {semestreActivo}.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {lista.map((vol) => (
            <div
              key={vol.id}
              className="bg-white rounded-2xl border border-cato-border p-5 shadow-card flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <FileBadge className="w-5 h-5 text-cato-gold" />
                  <h3 className="font-black text-base text-cato-navy">{vol.nombre}</h3>
                  {vol.certificado ? (
                    <span className="text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-0.5 rounded-full inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                      Certificado Subido
                    </span>
                  ) : (
                    <span className="text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200 px-2.5 py-0.5 rounded-full">
                      Pendiente
                    </span>
                  )}
                </div>
                <p className="text-xs text-cato-muted">
                  CI: <strong>{vol.ci}</strong> · Carrera: {vol.carrera}
                </p>
                <p className="text-xs text-cato-slate font-semibold flex items-center gap-1.5 pt-0.5">
                  <Clock className="w-3.5 h-3.5 text-cato-gold" />
                  <span>{vol.horasCumplidas} horas registradas en {nombreProyecto}</span>
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                {vol.certificado ? (
                  <div className="flex items-center gap-3 bg-emerald-50/70 border border-emerald-200 rounded-xl px-3.5 py-2">
                    <FileText className="w-4 h-4 text-emerald-700 shrink-0" />
                    <div className="text-left">
                      <p className="text-xs font-bold text-emerald-900 truncate max-w-[200px]">
                        {vol.certificado.nombreArchivo}
                      </p>
                      <p className="text-xs text-emerald-700">
                        Subido: {new Date(vol.certificado.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <a
                      href={vol.certificado.urlPdf}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1 text-emerald-700 hover:bg-emerald-100 rounded-lg transition-colors"
                      title="Ver PDF en nueva pestaña"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                    <button
                      type="button"
                      onClick={() => handleRemoveFile(vol.id, vol.certificado?.id)}
                      className="p-1 text-rose-600 hover:bg-rose-100 rounded-lg transition-colors"
                      title="Eliminar certificado"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ) : null}

                <label className="cursor-pointer">
                  <input
                    type="file"
                    accept=".pdf,application/pdf"
                    className="hidden"
                    disabled={subiendoId === vol.id}
                    onChange={(e) => void handleFileChange(vol.id, e)}
                  />
                  <Button
                    type="button"
                    variant={vol.certificado ? 'outline' : 'primary'}
                    size="sm"
                    disabled={subiendoId === vol.id}
                    className="pointer-events-none w-full sm:w-auto"
                    leftIcon={
                      subiendoId === vol.id ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <UploadCloud className="w-4 h-4" />
                      )
                    }
                  >
                    {subiendoId === vol.id
                      ? 'Subiendo...'
                      : vol.certificado
                      ? 'Reemplazar PDF'
                      : 'Subir PDF'}
                  </Button>
                </label>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

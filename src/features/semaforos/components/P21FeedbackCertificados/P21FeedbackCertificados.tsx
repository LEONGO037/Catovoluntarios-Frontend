/* oxlint-disable react/set-state-in-effect */
import { useState, useEffect, useRef } from 'react';
import { FileBadge, Upload, Download, Search, RefreshCw, Loader2, Sparkles, CheckCircle2 } from 'lucide-react';
import { useActiveSemester } from '../../../../components/layout/active-semester';
import { Button } from '../../../../components/ui/Button';
import { cierre, type Solicitud } from '../../services/cierre-semestral.service';
import { semaforosService } from '../../services/semaforos.service';
import type { PlantillaCertificado } from '../../types/semaforo.types';

export function P21FeedbackCertificados() {
  const semestre = useActiveSemester();
  return <SolicitudesCertificados key={semestre} semestre={semestre} />;
}

function SolicitudesCertificados({ semestre }: { semestre: string }) {
  const [solicitudes, setSolicitudes] = useState<Solicitud[]>([]);
  const [seleccion, setSeleccion] = useState<number>();
  const [busqueda, setBusqueda] = useState('');
  const [proyecto, setProyecto] = useState('TODOS');
  const [revision, setRevision] = useState(0);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [subiendo, setSubiendo] = useState(false);
  const [descargando, setDescargando] = useState(false);
  const archivoInput = useRef<HTMLInputElement>(null);
  const [vista, setVista] = useState<{ id: number; datos: PlantillaCertificado }>();
  const word = useRef<{ id: number; promesa: Promise<Blob> } | undefined>(undefined);
  const [errorVista, setErrorVista] = useState(false);

  useEffect(() => {
    let vigente = true;
    setCargando(true);
    setError('');
    cierre.solicitudes(semestre).then(
      (datos) => { if (vigente) setSolicitudes(datos); },
      (e: Error) => { if (vigente) { setSolicitudes([]); setError(e.message); } },
    ).finally(() => { if (vigente) setCargando(false); });
    return () => { vigente = false; };
  }, [semestre, revision]);

  const proyectos = [...new Map(solicitudes.map((s) => [s.proyectoId, s.proyectoNombre])).entries()];
  const filtradas = solicitudes.filter((s) =>
    (proyecto === 'TODOS' || String(s.proyectoId) === proyecto) &&
    [s.nombreCompleto ?? '', s.proyectoNombre].some((texto) => texto.toLowerCase().includes(busqueda.trim().toLowerCase())),
  );
  const elegida = filtradas.find((s) => s.id === seleccion) ?? filtradas[0];
  const solicitudId = elegida?.id;
  const usuarioId = elegida?.usuarioId;
  const proyectoId = elegida?.proyectoId;
  const certificadoOficial = vista?.id === solicitudId ? vista?.datos : undefined;

  useEffect(() => {
    let vigente = true;
    setVista(undefined);
    setErrorVista(false);
    word.current = undefined;
    if (solicitudId === undefined || usuarioId === undefined) return;
    // Iniciar ambas solicitudes juntas evita esperar a la vista previa para preparar el Word.
    const promesa = cierre.prepararWord(usuarioId, semestre, proyectoId);
    word.current = { id: solicitudId, promesa };
    void promesa.catch(() => {
      if (word.current?.promesa === promesa) word.current = undefined;
    });
    semaforosService.generarPlantillaCertificado(usuarioId, semestre, proyectoId).then(
      (datos) => { if (vigente) setVista({ id: solicitudId, datos }); },
      (e: Error) => { if (vigente) { setError(e.message); setErrorVista(true); } },
    );
    return () => { vigente = false; };
  }, [solicitudId, usuarioId, proyectoId, semestre, revision]);

  async function descargar() {
    if (!elegida || descargando) return;
    setDescargando(true);
    setError('');
    try {
      await cierre.descargarWord(elegida.usuarioId, semestre, elegida.proyectoId,
        word.current?.id === elegida.id ? word.current.promesa : undefined);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo descargar el Word.');
    } finally { setDescargando(false); }
  }

  async function subir(archivo: File) {
    if (!elegida || subiendo) return;
    setError('');
    setMensaje('');
    if (!archivo.name.toLowerCase().endsWith('.pdf') || archivo.size > 10 * 1024 * 1024) {
      setError('Selecciona un certificado firmado en PDF de hasta 10 MB.');
      return;
    }
    const destinatario = elegida;
    setSubiendo(true);
    try {
      await cierre.subirPdf(destinatario.id, archivo);
      setSolicitudes((actuales) => actuales.map((s) => s.id === destinatario.id ? { ...s, estado: 'EMITIDO' } : s));
      setMensaje('Certificado entregado a ' + (destinatario.nombreCompleto ?? 'la persona solicitante') + '.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo subir el certificado.');
    } finally { setSubiendo(false); }
  }

  return <div className="space-y-6">
    <header className="flex flex-wrap items-center justify-between gap-4">
      <div>
        <p className="text-sm font-semibold text-cato-muted">Pastoral Universitaria UCB · Gestión {semestre}</p>
        <h1 className="text-2xl font-black text-cato-navy">Solicitudes de certificados</h1>
        <p className="text-sm text-cato-muted mt-1">Prepara el diploma y entrega el certificado firmado a quienes lo solicitaron.</p>
      </div>
      <Button variant="outline" disabled={cargando || subiendo} onClick={() => setRevision((r) => r + 1)}
        leftIcon={<RefreshCw className="w-4 h-4" />}>Actualizar solicitudes</Button>
    </header>
    {error && <p role="alert" className="rounded-xl border border-cato-border bg-cato-canvas p-4 text-cato-navy">{error}</p>}
    {mensaje && <p role="status" className="badge-semaforo-green p-3 rounded-xl">{mensaje}</p>}
    <div className="cato-card flex flex-wrap gap-4">
      <label className="flex-1 min-w-48 text-xs font-semibold text-cato-muted">Proyecto receptor
        <select className="cato-input mt-1 w-full" value={proyecto} onChange={(e) => setProyecto(e.target.value)}>
          <option value="TODOS">Todos los proyectos</option>
          {proyectos.map(([id, nombre]) => <option key={id} value={String(id)}>{nombre}</option>)}
        </select>
      </label>
      <label className="flex-1 min-w-48 text-xs font-semibold text-cato-muted">Buscar solicitante
        <div className="relative mt-1">
          <Search className="w-4 h-4 absolute left-3 top-3" />
          <input className="cato-input pl-9 w-full" placeholder="Nombre o proyecto..." value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
        </div>
      </label>
    </div>
    <div className="border-b border-cato-border pb-3 flex gap-2 items-center text-cato-navy font-bold">
      <FileBadge className="w-5 h-5 text-cato-gold" /> Solicitudes de certificado
      <span className="rounded-full bg-cato-gold/20 px-2 text-xs">{filtradas.length}</span>
    </div>
    {cargando ? <p role="status" className="text-cato-muted">Cargando solicitudes…</p> :
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="lg:col-span-4 space-y-4">
          <section className="cato-card space-y-3">
            <h2 className="font-bold text-cato-navy">Personas solicitantes</h2>
            {filtradas.length === 0 && <p className="text-sm text-cato-muted">
              {solicitudes.length === 0 ? 'Todavía no hay solicitudes de certificados en esta gestión.' : 'No hay solicitudes que coincidan con los filtros.'}
            </p>}
            <div className="max-h-[400px] overflow-y-auto space-y-2">
              {filtradas.map((s) => <button key={s.id} type="button" onClick={() => setSeleccion(s.id)}
                className={'w-full rounded-xl border p-3 text-left transition-colors ' + (s.id === solicitudId ? 'border-cato-gold bg-cato-gold/10' : 'border-cato-border hover:bg-cato-canvas')}>
                <p className="text-sm font-bold text-cato-navy">{s.nombreCompleto}</p>
                <p className="text-xs text-cato-muted my-1">{s.proyectoNombre}</p>
                <span className={s.estado === 'EMITIDO' ? 'badge-semaforo-green' : 'badge-semaforo-amber'}>
                  {s.estado === 'EMITIDO' ? 'Certificado entregado' : 'Pendiente de entrega'}
                </span>
              </button>)}
            </div>
          </section>
          {elegida && <section className="cato-card border-t-4 border-t-cato-gold space-y-3">
            <div className="flex items-center gap-2 text-cato-navy font-bold">
              <CheckCircle2 className="w-5 h-5 text-cato-gold" /> Entregar certificado
            </div>
            <p className="text-sm text-cato-muted">Adjunta el diploma firmado de <strong className="text-cato-navy">{elegida.nombreCompleto}</strong>. Estará disponible en su portal.</p>
            <input ref={archivoInput} aria-label="Certificado firmado" type="file" accept=".pdf,application/pdf" className="hidden"
              disabled={subiendo} onChange={(e) => {
                const archivo = e.currentTarget.files?.[0];
                e.currentTarget.value = '';
                if (archivo) void subir(archivo);
              }} />
            <Button variant="cta" className="w-full" isLoading={subiendo} onClick={() => archivoInput.current?.click()}
              leftIcon={<Upload className="w-4 h-4" />}>
              {elegida.estado === 'EMITIDO' ? 'Reemplazar certificado firmado' : 'Subir certificado firmado'}
            </Button>
            <p className="text-xs text-cato-muted">PDF · Máximo 10 MB</p>
          </section>}
        </aside>
        <section className="lg:col-span-8 space-y-4">
          {elegida && <div className="cato-card flex flex-wrap items-center justify-between gap-3">
            <span className="font-bold text-sm text-cato-navy">Vista previa del diploma</span>
            <Button variant="outline" disabled={descargando} isLoading={descargando} onClick={() => void descargar()}
              leftIcon={<Download className="w-4 h-4" />}>Descargar Word (.docx)</Button>
          </div>}
          {!elegida ? <div className="cato-card text-center text-cato-muted py-16">Cuando se reciba una solicitud, podrás preparar y entregar su certificado aquí.</div> :
            errorVista ? <div className="cato-card text-cato-muted">No se pudo cargar la vista previa. Pulsa Actualizar solicitudes para reintentar.</div> :
            !certificadoOficial ? <div className="cato-card text-center py-16"><Loader2 className="w-7 h-7 animate-spin text-cato-gold mx-auto" /><p className="text-cato-muted mt-3">Cargando vista previa…</p></div> : (
              <div
                id="area-imprimible-certificado"
                className="bg-white rounded-2xl border-4 border-double border-amber-300 p-8 sm:p-12 shadow-xl relative overflow-hidden text-center space-y-6"
                style={{
                  backgroundImage:
                    'radial-gradient(circle at center, rgba(254, 249, 195, 0.25) 0%, rgba(255, 255, 255, 1) 75%)',
                }}
              >
                {/* Ribete de esquina decorativo */}
                <div className="absolute top-2 left-2 text-cato-gold/40 text-xs font-serif select-none">
                  ✠
                </div>
                <div className="absolute top-2 right-2 text-cato-gold/40 text-xs font-serif select-none">
                  ✠
                </div>
                <div className="absolute bottom-2 left-2 text-cato-gold/40 text-xs font-serif select-none">
                  ✠
                </div>
                <div className="absolute bottom-2 right-2 text-cato-gold/40 text-xs font-serif select-none">
                  ✠
                </div>

                {/* Encabezado Institucional */}
                <div className="space-y-1">
                  <p className="text-[11px] font-extrabold uppercase tracking-widest text-cato-navy/70">
                    UNIVERSIDAD CATÓLICA BOLIVIANA "SAN PABLO"
                  </p>
                  <p className="text-xs font-bold text-amber-700 uppercase tracking-wider">
                    DEPARTAMENTO REGIONAL DE PASTORAL UNIVERSITARIA · LA PAZ
                  </p>
                  <div className="w-20 h-0.5 bg-cato-gold mx-auto my-2" />
                  <h2 className="text-xl sm:text-2xl font-serif font-black text-cato-navy tracking-tight pt-1">
                    CERTIFICADO DE CULMINACIÓN DE VOLUNTARIADO
                  </h2>
                </div>

                {/* Cuerpo del Diploma */}
                <div className="space-y-3 max-w-xl mx-auto text-sm text-slate-800 leading-relaxed">
                  <p className="text-xs text-cato-muted font-medium">Se confiere el presente testimonio a:</p>
                  <h3 className="text-2xl sm:text-3xl font-black text-cato-navy font-serif uppercase tracking-wide border-b-2 border-amber-200 pb-2 inline-block px-4">
                    {certificadoOficial.nombreCompleto}
                  </h3>
                  <p className="text-xs text-slate-600 font-semibold">
                    C.I. {certificadoOficial.ci} · Estudiante de la Carrera de{' '}
                    <strong className="text-cato-navy">{certificadoOficial.carrera}</strong>
                  </p>

                  <p className="pt-2 text-xs text-slate-700 leading-normal text-justify sm:text-center">
                    Por haber culminado con madurez humana, compromiso ético y vocación solidaria el
                    Programa de Voluntariado <strong className="text-cato-navy">"Catovoluntarios"</strong>{' '}
                    durante el Semestre <strong className="text-cato-navy">{semestre}</strong>, prestando sus servicios
                    en el Proyecto Receptor:
                  </p>

                  <div className="bg-amber-50/80 border border-amber-200 rounded-xl py-2 px-4 inline-block font-extrabold text-sm text-cato-navy">
                    "{certificadoOficial.proyectoReceptor}"
                  </div>

                  <p className="text-xs text-slate-700">
                    Acreditando un total de{' '}
                    <span className="font-black text-base text-cato-navy underline decoration-cato-gold decoration-2">
                      {certificadoOficial.horasCumplidas} HORAS CRONOLÓGICAS
                    </span>{' '}
                    de servicio efectivo en campo a favor de la comunidad.
                  </p>

                  {/* Mención Honorífica si aplica */}
                  {certificadoOficial.distincionPremio && (
                    <div className="pt-2 flex items-center justify-center gap-1.5 text-xs font-black text-amber-800 bg-amber-100/80 border border-amber-300 py-1.5 px-4 rounded-full max-w-md mx-auto">
                      <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
                      <span>Distinción Especial: {certificadoOficial.distincionPremio}</span>
                    </div>
                  )}
                </div>

                {/* Firmas de Autoridades de Pastoral */}
                <div className="pt-8 grid grid-cols-2 gap-8 max-w-lg mx-auto text-center border-t border-slate-200">
                  <div className="space-y-1">
                    <div className="w-36 h-0.5 bg-slate-400 mx-auto" />
                    <p className="text-[11px] font-black text-cato-navy">Pbro. Lic. Coordinador</p>
                    <p className="text-[10px] text-cato-muted">Director de Pastoral Universitaria</p>
                    <p className="text-[9px] text-slate-400">U.C.B. Regional La Paz</p>
                  </div>

                  <div className="space-y-1">
                    <div className="w-36 h-0.5 bg-slate-400 mx-auto" />
                    <p className="text-[11px] font-black text-cato-navy">Director de Pastoral de Sede La Paz UCB</p>
                    <p className="text-[10px] text-cato-muted">Programa Catovoluntarios</p>
                    <p className="text-[9px] text-slate-400">Regional La Paz, {certificadoOficial.fechaEmision}</p>
                  </div>
                </div>
              </div>
            )}
        </section>
      </div>}
  </div>;
}

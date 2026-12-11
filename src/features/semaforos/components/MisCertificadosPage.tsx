import { QueryState } from '../../../components/feedback/QueryState';
import { useEffect, useState } from 'react';
import { Button } from '../../../components/ui/Button';
import { useActiveSemester } from '../../../components/layout/active-semester';
import { cierre, enlaceCentro } from '../services/cierre-semestral.service';

type Certificados = Awaited<ReturnType<typeof cierre.misCertificados>>;
export function MisCertificadosPage() {
  const gestionGlobal = useActiveSemester();
  const [datos, setDatos] = useState<Certificados>();
  const [filtro, setFiltro] = useState<string>();
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [intento, setIntento] = useState(0);
  useEffect(() => {
    let vigente = true;
    cierre.misCertificados().then(
      (resultado) => { if (vigente) setDatos(resultado); },
      (err: Error) => { if (vigente) setError(err.message); },
    );
    return () => { vigente = false; };
  }, [intento]);
  if (!datos) return <QueryState title="Mis Certificados" loading="Cargando certificados…" error={error}
    onRetry={() => { setError(''); setIntento((valor) => valor + 1); }} />;
  const gestiones = [...new Set([gestionGlobal, datos.semestreActivo,
    ...datos.oficiales.map((c) => c.semestre), ...datos.centros.map((c) => c.semestre)])];
  const seleccion = filtro ?? gestionGlobal;
  const solicitado = datos.oficiales.some((c) => c.semestre === datos.semestreActivo && c.proyectoNombre === datos.proyectoSolicitud);
  async function solicitar() {
    if (!datos) return;
    setEnviando(true);
    setError('');
    try {
      const solicitud = await cierre.solicitar(datos.semestreActivo);
      setDatos({ ...datos, oficiales: [solicitud, ...datos.oficiales.filter((c) => c.id !== solicitud.id)] });
      setFiltro(solicitud.semestre);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo solicitar el certificado.');
    } finally {
      setEnviando(false);
    }
  }
  return <div className="space-y-5">
    <header className="flex flex-wrap justify-between gap-4">
      <div><h1 className="text-2xl font-bold text-cato-navy">Mis Certificados</h1>
        <p className="text-sm text-cato-muted">Oficiales de Pastoral y emitidos por los centros receptores</p></div>
      <div>
        <Button type="button" isLoading={enviando} disabled={solicitado || !datos.proyectoSolicitud}
          onClick={() => void solicitar()}>Solicitar Certificado de Pastoral</Button>
        <p className="mt-1 text-xs text-cato-muted">{datos.proyectoSolicitud
          ? 'Gestión activa ' + datos.semestreActivo + ' · ' + datos.proyectoSolicitud
          : 'Tu cuenta no tiene un proyecto asignado en la gestión activa.'}</p>
      </div>
    </header>
    <label className="flex items-center gap-3 text-sm">Gestión
      <select value={seleccion} onChange={(e) => setFiltro(e.target.value)} className="rounded-lg border border-cato-border bg-white p-2">
        <option value="">Todas</option>{gestiones.map((g) => <option key={g}>{g}</option>)}
      </select>
    </label>
    {error && <p role="alert" className="text-rose-700">{error}</p>}
    {gestiones.filter((g) => !seleccion || g === seleccion).map((g) => {
      const oficiales = datos.oficiales.filter((c) => c.semestre === g);
      const centros = datos.centros.filter((c) => c.semestre === g);
      return <section key={g} className="rounded-xl border border-cato-border bg-white p-5 shadow-card">
        <h2 className="mb-2 font-bold text-cato-navy">Gestión {g}</h2>
        {!oficiales.length && !centros.length && <p className="text-sm text-cato-muted">Sin certificados en esta gestión.</p>}
        <ul className="divide-y divide-cato-border text-sm">
          {oficiales.map((c) => <li key={'ucb-' + c.id} className="flex flex-wrap justify-between gap-2 py-3">
            <span><strong>Certificado oficial UCB</strong> · {c.proyectoNombre}</span>
            {c.estado === 'EMITIDO' ? <Button type="button" variant="outline" size="sm"
              onClick={() => void cierre.descargarPdf(c.id).catch((err: Error) => setError(err.message))}>Descargar PDF</Button>
              : <span className="text-cato-muted">Pendiente de emisión</span>}
          </li>)}
          {centros.map((c) => <li key={'centro-' + c.id} className="flex flex-wrap justify-between gap-2 py-3">
            <span><strong>Certificado del centro</strong> · {c.proyectoNombre}</span>
            <a href={enlaceCentro(c.urlPdf)} target="_blank" rel="noreferrer" className="font-semibold text-cato-navy underline">Abrir PDF</a>
          </li>)}
        </ul>
      </section>;
    })}
  </div>;
}

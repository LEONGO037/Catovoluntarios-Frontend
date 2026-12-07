import { useEffect, useState } from 'react';
import { Button } from '../../../components/ui/Button';
import { cierre, type Solicitud } from '../services/cierre-semestral.service';

export function BandejaSolicitudesCertificados({ semestre }: { semestre: string }) {
  const [datos, setDatos] = useState<Solicitud[]>();
  const [error, setError] = useState('');
  const [ocupada, setOcupada] = useState(false);
  useEffect(() => {
    let vigente = true;
    const consultar = () => {
      void cierre.solicitudes(semestre).then((resultado) => { if (vigente) setDatos(resultado); },
        (err: Error) => { if (vigente) setError(err.message); });
    };
    consultar();
    const reloj = window.setInterval(consultar, 15000);
    return () => { vigente = false; window.clearInterval(reloj); };
  }, [semestre]);
  async function operar(accion: () => Promise<unknown>) {
    setOcupada(true);
    setError('');
    try { await accion(); }
    catch (err) { setError(err instanceof Error ? err.message : 'No se pudo completar la operación.'); }
    finally { setOcupada(false); }
  }
  return <section className="rounded-xl border border-cato-border bg-white p-5">
    <h2 className="font-bold text-cato-navy">Solicitudes de certificados · {semestre}</h2>
    {error && <p role="alert" className="my-2 text-sm text-rose-700">{error}</p>}
    {!datos && !error && <p role="status">Cargando solicitudes…</p>}
    {datos?.length === 0 && <p className="text-sm text-cato-muted">Sin solicitudes en esta gestión.</p>}
    <ul className="divide-y divide-cato-border">
      {datos?.map((c) => <li key={c.id} className="grid gap-2 py-4 lg:grid-cols-[1fr_auto] lg:items-center">
        <div><strong>{c.nombreCompleto}</strong>
          <p className="text-sm text-cato-muted">{c.proyectoNombre} · {c.estado === 'EMITIDO' ? 'Emitido' : 'Pendiente'}</p></div>
        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" size="sm" variant="outline" disabled={ocupada}
            onClick={() => void operar(() => cierre.descargarWord(c.usuarioId, semestre, c.proyectoId))}>Descargar Word</Button>
          {c.estado === 'EMITIDO' && <Button type="button" size="sm" variant="outline" disabled={ocupada}
            onClick={() => void operar(() => cierre.descargarPdf(c.id))}>Descargar PDF firmado</Button>}
          <label className="max-w-56 text-xs font-medium text-cato-navy">
            {c.estado === 'EMITIDO' ? 'Reemplazar PDF firmado' : 'Subir PDF firmado'}
            <input className="block w-full" type="file" accept="application/pdf,.pdf" disabled={ocupada} onChange={(e) => {
              const archivo = e.currentTarget.files?.[0];
              e.currentTarget.value = '';
              if (archivo) void operar(async () => {
                await cierre.subirPdf(c.id, archivo);
                setDatos(await cierre.solicitudes(semestre));
              });
            }} />
          </label>
        </div>
      </li>)}
    </ul>
  </section>;
}

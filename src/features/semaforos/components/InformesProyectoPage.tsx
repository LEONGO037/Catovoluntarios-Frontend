import { useEffect, useState, type FormEvent } from 'react';
import { useActiveSemester } from '../../../components/layout/active-semester';
import { Button } from '../../../components/ui/Button';
import { cierre, type InformeProyecto } from '../services/cierre-semestral.service';

const campo = 'mt-1 block w-full rounded-lg border border-cato-border bg-white px-3 py-2';

function usarInformes(admin: boolean) {
  const semestre = useActiveSemester();
  const [resultado, setResultado] = useState<{ semestre: string; datos: InformeProyecto[]; error?: string }>();
  useEffect(() => {
    let vigente = true;
    cierre.informes(semestre, admin).then(
      (datos) => { if (vigente) setResultado({ semestre, datos }); },
      (err: Error) => { if (vigente) setResultado({ semestre, datos: [], error: err.message }); },
    );
    return () => { vigente = false; };
  }, [semestre, admin]);
  return { semestre, ...(resultado?.semestre === semestre ? resultado : {}) };
}

export function AdminInformesProyectosPage() {
  const { semestre, datos, error } = usarInformes(true);
  const [continuidad, setContinuidad] = useState('');
  const [seleccion, setSeleccion] = useState<number>();
  const visibles = datos?.filter(({ informe }) => !continuidad ||
    (continuidad === 'pendiente' ? !informe : informe?.solicitaContinuidadConvenio === (continuidad === 'si')));
  const activo = visibles?.find((p) => p.proyectoId === seleccion);
  const informe = activo?.informe;
  return <div className="space-y-5">
    <header><h1 className="text-2xl font-bold text-cato-navy">Informes de proyectos receptores</h1>
      <p className="text-sm text-cato-muted">Gestión {semestre}</p></header>
    <label className="block max-w-64 text-sm">Continuidad
      <select className={campo} value={continuidad} onChange={(e) => setContinuidad(e.target.value)}>
        <option value="">Todas</option><option value="si">Sí</option><option value="no">No</option>
        <option value="pendiente">Pendiente de envío</option>
      </select>
    </label>
    {!datos && <p role="status">Cargando informes…</p>}
    {error && <p role="alert" className="text-rose-700">{error}</p>}
    {!error && visibles?.length === 0 && <p>Sin proyectos para el filtro seleccionado.</p>}
    {!!visibles?.length && <div className="overflow-x-auto rounded-xl border border-cato-border bg-white">
      <table className="w-full text-left text-sm">
        <thead className="bg-cato-canvas text-cato-navy"><tr>
          {['Proyecto', 'Estado', 'Continuidad', 'Cupos', 'Respuesta'].map((t) => <th className="p-3" scope="col" key={t}>{t}</th>)}
        </tr></thead>
        <tbody className="divide-y divide-cato-border">{visibles.map((p) => <tr key={p.proyectoId}>
          <th scope="row" className="p-3">{p.nombreProyecto}</th>
          <td className="p-3">{p.estado === 'ENVIADO' ? 'Enviado' : 'Pendiente'}</td>
          <td className="p-3">{p.informe ? (p.informe.solicitaContinuidadConvenio ? 'Sí' : 'No') : '—'}</td>
          <td className="p-3">{p.informe?.cuposSolicitadosProximoSemestre ?? '—'}</td>
          <td className="p-3">{p.informe && <button className="font-semibold text-cato-navy underline"
            type="button" onClick={() => setSeleccion(p.proyectoId)}>Ver informe</button>}</td>
        </tr>)}</tbody>
      </table>
    </div>}
    {activo && informe && <section className="rounded-xl border border-cato-border bg-white p-5">
      <h2 className="font-bold text-cato-navy">{activo.nombreProyecto}</h2>
      <dl className="my-4 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
        {[
          ['Responsable', informe.nombreResponsableLlenado], ['Cargo', informe.cargoResponsable ?? '—'],
          ['Envío', informe.fechaEvaluacion], ['Voluntarios recibidos', informe.voluntariosRecibidos],
          ['Voluntarios que culminaron', informe.voluntariosCulminados],
          ['Calificación al grupo', informe.calificacionGrupo ?? 'Sin calificar'],
          ['Calificación al Catolíder', informe.calificacionCatolider ?? 'Sin calificar'],
        ].map(([etiqueta, valor]) => <div key={etiqueta}><dt className="text-cato-muted">{etiqueta}</dt><dd className="font-semibold">{valor}</dd></div>)}
      </dl>
      <h3 className="font-semibold">Observaciones, sugerencias e impacto</h3>
      <p className="my-2 whitespace-pre-wrap text-sm">{informe.bloque4ObservacionesSugerenciasLibres}</p>
      {informe.documentoRespaldoUrl?.startsWith('https://') && <a href={informe.documentoRespaldoUrl}
        target="_blank" rel="noreferrer" className="text-sm font-semibold text-cato-navy underline">Abrir respaldo</a>}
    </section>}
  </div>;
}

function FormularioInforme({ proyecto }: { proyecto: InformeProyecto }) {
  const previo = proyecto.informe;
  const [ocupado, setOcupado] = useState(false);
  const [mensaje, setMensaje] = useState<{ error: boolean; texto: string }>();
  async function enviar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const texto = (clave: string) => String(form.get(clave) ?? '').trim();
    const nota = (clave: string) => texto(clave) ? Number(texto(clave)) : undefined;
    setOcupado(true);
    setMensaje(undefined);
    try {
      await cierre.enviarInforme({
        proyectoId: proyecto.proyectoId, semestre: proyecto.semestre,
        voluntariosRecibidos: Number(texto('recibidos')), voluntariosCulminados: Number(texto('culminados')),
        calificacionGrupo: nota('grupo'), calificacionCatolider: nota('catolider'),
        solicitaContinuidadConvenio: texto('continua') === 'si', cuposSolicitadosProximoSemestre: Number(texto('cupos')),
        bloque4ObservacionesSugerenciasLibres: texto('observaciones'), nombreResponsableLlenado: texto('nombre'),
        cargoResponsable: texto('cargo') || undefined, documentoRespaldoUrl: texto('respaldo') || undefined,
      });
      setMensaje({ error: false, texto: 'Informe enviado a Pastoral.' });
    } catch (err) {
      setMensaje({ error: true, texto: err instanceof Error ? err.message : 'No se pudo enviar el informe.' });
    } finally { setOcupado(false); }
  }
  return <form onSubmit={(event) => void enviar(event)} className="space-y-4 rounded-xl border border-cato-border bg-white p-5">
    <div className="grid gap-4 text-sm sm:grid-cols-2">
      <label>Voluntarios recibidos<input className={campo} required name="recibidos" type="number" min="0" defaultValue={previo?.voluntariosRecibidos} /></label>
      <label>Voluntarios que culminaron<input className={campo} required name="culminados" type="number" min="0" defaultValue={previo?.voluntariosCulminados} /></label>
      {[{ id: 'grupo', etiqueta: 'Calificación al grupo', valor: previo?.calificacionGrupo },
        { id: 'catolider', etiqueta: 'Calificación al Catolíder', valor: previo?.calificacionCatolider }].map((n) =>
        <label key={n.id}>{n.etiqueta}<select className={campo} name={n.id} defaultValue={n.valor ?? ''}>
          <option value="">Sin calificar</option>{[1, 2, 3, 4, 5].map((v) => <option key={v}>{v}</option>)}
        </select></label>)}
      <label>¿Desea que el voluntariado continúe el próximo semestre?
        <select className={campo} name="continua" required defaultValue={previo ? (previo.solicitaContinuidadConvenio ? 'si' : 'no') : ''}>
          <option value="" disabled>Selecciona una opción</option><option value="si">Sí</option><option value="no">No</option>
        </select></label>
      <label>Cupos solicitados para el próximo semestre<input className={campo} name="cupos" required type="number" min="1" defaultValue={previo?.cuposSolicitadosProximoSemestre} /></label>
      <label className="sm:col-span-2">Observaciones, actividades sugeridas, vivencia e impacto social
        <textarea className={campo} name="observaciones" rows={5} required defaultValue={previo?.bloque4ObservacionesSugerenciasLibres} />
      </label>
      <label>Responsable<input name="nombre" className={campo} required maxLength={150} defaultValue={previo?.nombreResponsableLlenado} /></label>
      <label>Cargo en la institución<input name="cargo" className={campo} maxLength={100} defaultValue={previo?.cargoResponsable ?? ''} /></label>
      <label className="sm:col-span-2">Enlace HTTPS al documento de respaldo (opcional)
        <input name="respaldo" type="url" className={campo} maxLength={1000} defaultValue={previo?.documentoRespaldoUrl ?? ''} /></label>
    </div>
    {mensaje && <p role={mensaje.error ? 'alert' : 'status'} className={mensaje.error ? 'text-rose-700' : 'text-cato-navy'}>{mensaje.texto}</p>}
    <Button type="submit" isLoading={ocupado}>{previo || mensaje?.error === false ? 'Actualizar informe' : 'Enviar informe'}</Button>
  </form>;
}

export function ReceptorInformePage() {
  const { semestre, datos, error } = usarInformes(false);
  const [seleccion, setSeleccion] = useState<number>();
  const proyecto = datos?.find((p) => p.proyectoId === seleccion) ?? datos?.[0];
  return <div className="space-y-5">
    <header><h1 className="text-2xl font-bold text-cato-navy">Informe del proyecto receptor</h1>
      <p className="text-sm text-cato-muted">Gestión {semestre}</p></header>
    {!datos && <p role="status">Cargando proyectos…</p>}
    {error && <p role="alert" className="text-rose-700">{error}</p>}
    {!error && datos?.length === 0 && <p>No tienes proyectos asignados en esta gestión.</p>}
    {proyecto && <>
      <label className="block max-w-md text-sm">Proyecto
        <select className={campo} value={proyecto.proyectoId} onChange={(e) => setSeleccion(Number(e.target.value))}>
          {datos?.map((p) => <option key={p.proyectoId} value={p.proyectoId}>{p.nombreProyecto}</option>)}
        </select>
      </label>
      <FormularioInforme key={semestre + '-' + proyecto.proyectoId} proyecto={proyecto} />
    </>}
  </div>;
}

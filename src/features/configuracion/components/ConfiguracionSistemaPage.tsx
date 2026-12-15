import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, RefreshCw, RotateCcw, Save, SlidersHorizontal, AlertCircle } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { parametrosService, type ParametroSistemaItem } from '../../../services/parametros.service';

const CATEGORIAS_LABEL: Record<ParametroSistemaItem['categoria'], string> = {
  CERTIFICADOS: 'Certificados Oficiales de Pastoral',
  PASAJES: 'Planillas de Reposición de Pasajes',
  DOCUMENTOS: 'Plantillas de Documentos y Cartas',
  PORTAL: 'Portal Público, WhatsApp y Contacto',
  ASISTENCIA: 'Asistencia y Metas Operativas',
};

const ORDEN_CATEGORIAS: ParametroSistemaItem['categoria'][] = [
  'CERTIFICADOS',
  'PASAJES',
  'DOCUMENTOS',
  'PORTAL',
  'ASISTENCIA',
];

export function ConfiguracionSistemaPage() {
  const [items, setItems] = useState<ParametroSistemaItem[]>([]);
  const [valores, setValores] = useState<Record<string, string>>({});
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');

  const cargar = useCallback(async () => {
    setCargando(true);
    setError('');
    try {
      const lista = await parametrosService.listar();
      setItems(lista);
      setValores(Object.fromEntries(lista.map((i) => [i.clave, i.valor])));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudieron cargar los parámetros del sistema.');
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    void cargar();
  }, [cargar]);

  async function guardar(e: FormEvent) {
    e.preventDefault();
    setGuardando(true);
    setError('');
    setMensaje('');
    try {
      const payload = items.map((item) => ({
        clave: item.clave,
        valor: (valores[item.clave] ?? '').trim(),
      }));
      const vacio = payload.find((p) => !p.valor);
      if (vacio) {
        setError(`El campo "${items.find((i) => i.clave === vacio.clave)?.etiqueta ?? vacio.clave}" no puede quedar vacío.`);
        setGuardando(false);
        return;
      }
      const actualizados = await parametrosService.guardarLote(payload);
      setItems(actualizados);
      setValores(Object.fromEntries(actualizados.map((i) => [i.clave, i.valor])));
      setMensaje('Parámetros del sistema actualizados correctamente.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudieron guardar los parámetros.');
    } finally {
      setGuardando(false);
    }
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-cato-gold bg-cato-navy px-3 py-1 rounded-full">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Administración Pastoral · Parámetros Globales
          </span>
          <h1 className="page-title">Configuración del Sistema</h1>
          <p className="text-sm text-cato-muted">
            Edita firmantes de certificados, responsables en planillas Excel, enlaces oficiales, plantillas documentales y metas operativas.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          disabled={cargando || guardando}
          onClick={() => void cargar()}
          leftIcon={<RefreshCw className={`w-4 h-4 ${cargando ? 'animate-spin' : ''}`} />}
        >
          Recargar
        </Button>
      </header>

      {error && (
        <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
          <Button variant="outline" size="sm" onClick={() => void cargar()}>
            Reintentar
          </Button>
        </div>
      )}

      {mensaje && (
        <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{mensaje}</span>
        </div>
      )}

      {cargando && items.length === 0 ? (
        <div role="status" className="cato-card p-10 text-center text-sm text-cato-muted">
          Cargando configuración del sistema…
        </div>
      ) : (
        <form onSubmit={(e) => void guardar(e)} className="space-y-6">
          {ORDEN_CATEGORIAS.map((cat) => {
            const grupo = items.filter((i) => i.categoria === cat);
            if (grupo.length === 0) return null;
            return (
              <section key={cat} className="cato-card space-y-4">
                <header className="pb-2 border-b border-cato-border flex items-center justify-between gap-2">
                  <h2 className="text-base font-bold text-cato-navy">{CATEGORIAS_LABEL[cat]}</h2>
                  <span className="text-xs text-cato-muted">{grupo.length} parámetro(s)</span>
                </header>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {grupo.map((item) => (
                    <div key={item.clave} className="rounded-xl border border-cato-border bg-cato-canvas/50 p-4 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <label htmlFor={`param-${item.clave}`} className="text-sm font-bold text-cato-navy">
                          {item.etiqueta}
                        </label>
                        <button
                          type="button"
                          title="Restaurar valor por defecto"
                          onClick={() => setValores((prev) => ({ ...prev, [item.clave]: item.valorPorDefecto }))}
                          className="text-xs text-cato-slate hover:text-cato-navy inline-flex items-center gap-1 shrink-0"
                        >
                          <RotateCcw className="w-3 h-3" />
                          Defecto
                        </button>
                      </div>
                      <p className="text-xs text-cato-muted">{item.descripcion}</p>
                      <input
                        id={`param-${item.clave}`}
                        type="text"
                        required
                        value={valores[item.clave] ?? ''}
                        onChange={(e) => setValores((prev) => ({ ...prev, [item.clave]: e.target.value }))}
                        className="cato-input w-full bg-white text-sm"
                      />
                    </div>
                  ))}
                </div>
              </section>
            );
          })}

          <div className="flex justify-end">
            <Button type="submit" variant="primary" size="lg" isLoading={guardando} leftIcon={<Save className="w-4 h-4" />}>
              Guardar configuración
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}

import React, { useEffect, useState } from 'react';
import { Users, MapPin, Bus } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { useNavigate } from 'react-router-dom';
import {
  proyectosPublicosService,
  type ProyectosPublicosResponse,
} from '../services/proyectos-publicos.service';

const COLORES_ETIQUETA = [
  'bg-amber-100 text-amber-800 border-amber-200',
  'bg-rose-100 text-rose-800 border-rose-200',
  'bg-purple-100 text-purple-800 border-purple-200',
  'bg-emerald-100 text-emerald-800 border-emerald-200',
];

export const PoblacionesSection: React.FC = () => {
  const navigate = useNavigate();

  const [datos, setDatos] = useState<ProyectosPublicosResponse | null>(null);
  const [estado, setEstado] = useState<'cargando' | 'listo' | 'error'>('cargando');

  useEffect(() => {
    let vigente = true;
    proyectosPublicosService
      .listar()
      .then((res) => {
        if (!vigente) return;
        setDatos(res);
        setEstado('listo');
      })
      .catch(() => {
        if (vigente) setEstado('error');
      });
    return () => {
      vigente = false;
    };
  }, []);

  const proyectos = datos?.proyectos ?? [];

  return (
    <section id="poblaciones" className="py-16 bg-cato-canvas px-4 sm:px-6 lg:px-8 text-left">
      <div className="max-w-7xl mx-auto space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs uppercase font-extrabold text-cato-navy tracking-widest bg-blue-100 text-cato-navy px-3 py-1 rounded-full">
              Proyectos Receptores Conveniados
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-cato-navy mt-2">
              ¿Dónde Puedes Realizar tu Voluntariado?
            </h2>
            <p className="text-xs sm:text-sm text-cato-muted mt-1 max-w-xl">
              Pastoral UCB mantiene convenios oficiales con centros de impacto social en La Paz. Tu seguro estudiantil te cubre en cada jornada.
            </p>
          </div>

          <Button
            variant="cta"
            size="sm"
            onClick={() => navigate('/postulacion')}
            className="self-start sm:self-auto shrink-0 shadow-sm"
          >
            Quiero Elegir mi Población
          </Button>
        </div>

        {estado === 'cargando' && (
          <div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
            aria-busy="true"
            aria-label="Cargando proyectos receptores"
          >
            {[0, 1, 2, 3].map((n) => (
              <div key={n} className="h-56 bg-white rounded-2xl border border-cato-border animate-pulse" />
            ))}
          </div>
        )}

        {estado === 'error' && (
          <div className="p-6 text-center text-sm text-cato-muted bg-white rounded-2xl border border-cato-border">
            No pudimos cargar los proyectos receptores en este momento. Vuelve a intentarlo más tarde.
          </div>
        )}

        {estado === 'listo' && proyectos.length === 0 && (
          <div className="p-6 text-center text-sm text-cato-muted bg-white rounded-2xl border border-cato-border">
            Aún no hay proyectos receptores publicados para la gestión {datos?.semestre}.
          </div>
        )}

        {estado === 'listo' && proyectos.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {proyectos.map((proyecto, idx) => (
              <div
                key={proyecto.id}
                className="bg-white rounded-2xl border border-cato-border p-5 shadow-card hover:shadow-lg transition-all duration-200 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border truncate ${COLORES_ETIQUETA[idx % COLORES_ETIQUETA.length]}`}
                    >
                      {proyecto.institucion ?? 'Proyecto receptor'}
                    </span>
                    {proyecto.pasajePorDia > 0 && (
                      <div className="flex items-center gap-1 text-[11px] font-bold text-cato-navy bg-blue-50 px-2 py-0.5 rounded-md shrink-0">
                        <Bus className="w-3 h-3 text-cato-navy" />
                        <span>{proyecto.pasajePorDia} Bs / día</span>
                      </div>
                    )}
                  </div>

                  <div>
                    <h4 className="font-bold text-base text-cato-navy">{proyecto.nombre}</h4>
                    {proyecto.zona && (
                      <p className="text-xs text-cato-muted flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3 text-cato-slate" />
                        {proyecto.zona}
                      </p>
                    )}
                  </div>

                  {proyecto.poblacion && (
                    <p className="text-xs font-semibold text-cato-slate">{proyecto.poblacion}</p>
                  )}
                  {proyecto.actividades && (
                    <p className="text-xs text-cato-slate leading-relaxed line-clamp-4">
                      {proyecto.actividades}
                    </p>
                  )}
                </div>

                <div className="pt-4 mt-4 border-t border-gray-100 flex items-center justify-between text-[11px] text-cato-muted font-medium">
                  <span className="flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-cato-slate" />
                    {proyecto.cuposDisponibles > 0
                      ? `${proyecto.cuposDisponibles} cupos libres`
                      : 'Sin cupos libres'}
                  </span>
                  {proyecto.convenioVigente ? (
                    <span className="text-emerald-700 font-bold">Convenio vigente</span>
                  ) : (
                    <span className="text-amber-700 font-bold">Convenio en renovación</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

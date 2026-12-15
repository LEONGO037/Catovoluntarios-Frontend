import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePostulacionForm } from '../hooks/usePostulacionForm';
import { WizardStepper } from './WizardStepper';
import { Step1Identificacion } from './Step1Identificacion';
import { Step2FiltroAcademico } from './Step2FiltroAcademico';
import { Step3PerfilMotivacion } from './Step3PerfilMotivacion';
import { Step4Consentimiento } from './Step4Consentimiento';
import { ModalExitoPostulacion } from './ModalExitoPostulacion';
import { NotificationModal } from '../../../components/feedback/NotificationModal';
import { postulacionesApi } from '../../../services/postulaciones.service';
import { parametrosService } from '../../../services/parametros.service';
import {
  gestionesService,
  type ConvocatoriaActual,
} from '../../../services/gestiones.service';
import { useActiveSemester } from '../../../components/layout/active-semester';
import { ArrowLeft, ArrowRight, CalendarX2, Mail, MapPin, Phone, RotateCw, Send } from 'lucide-react';

interface PostulacionWizardProps {
  onFinalizar?: () => void;
}

export const PostulacionWizard: React.FC<PostulacionWizardProps> = ({
  onFinalizar,
}) => {
  const navigate = useNavigate();
  const activeSemester = useActiveSemester();
  const {
    pasoActual,
    formData,
    updateField,
    zonaEspecifica,
    setZonaEspecifica,
    tieneSobrecarga,
    esMenorDeEdad,
    esEstudiante,
    esRolNoEstudiantil,
    notificacion,
    mostrarNotificacion,
    cerrarNotificacion,
    avanzarPaso,
    retrocederPaso,
    validarPasoActual,
  } = usePostulacionForm();

  const [enviando, setEnviando] = useState(false);
  const [codigoGenerado, setCodigoGenerado] = useState<string | null>(null);
  const [verificandoConvocatoria, setVerificandoConvocatoria] = useState(true);
  const [convocatoria, setConvocatoria] = useState<ConvocatoriaActual | null>(null);

  // Si no se puede consultar la convocatoria no se asume que está abierta:
  // se muestra un error con opción de reintentar.
  const [errorConvocatoria, setErrorConvocatoria] = useState(false);
  const [intentoConvocatoria, setIntentoConvocatoria] = useState(0);
  const [contacto, setContacto] = useState<Record<string, string>>({});

  useEffect(() => {
    parametrosService.obtenerPublicos().then(setContacto).catch(() => {});
  }, []);

  useEffect(() => {
    let vigente = true;
    gestionesService
      .obtenerConvocatoriaActual()
      .then((res) => {
        if (vigente) setConvocatoria(res);
      })
      .catch(() => {
        if (vigente) setErrorConvocatoria(true);
      })
      .finally(() => {
        if (vigente) setVerificandoConvocatoria(false);
      });
    return () => {
      vigente = false;
    };
  }, [activeSemester, intentoConvocatoria]);

  const reintentarConvocatoria = () => {
    setErrorConvocatoria(false);
    setVerificandoConvocatoria(true);
    setIntentoConvocatoria((n) => n + 1);
  };

  const gestionConvocatoria = convocatoria?.codigo || activeSemester;

  const handleEnviarPostulacion = async () => {
    if (pasoActual !== 4 || enviando || codigoGenerado) {
      return;
    }

    const validacion = validarPasoActual();
    if (!validacion.valido) {
      mostrarNotificacion(
        validacion.titulo || 'Atención',
        validacion.mensaje || 'Verifica los campos obligatorios.',
        'warning',
      );
      return;
    }

    setEnviando(true);
    try {
      const res = await postulacionesApi.enviarPostulacion({
        ...formData,
        semestre: gestionConvocatoria,
      });
      setCodigoGenerado(res.codigoPostulacion);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error al enviar la postulación';
      mostrarNotificacion(
        'Error de Envío',
        `No se pudo enviar la postulación: ${msg}`,
        'error',
      );
    } finally {
      setEnviando(false);
    }
  };

  if (verificandoConvocatoria) {
    return (
      <div className="max-w-2xl mx-auto py-16 px-4 text-center">
        <div className="cato-card border border-cato-border p-10 shadow-md">
          <p className="text-sm font-semibold text-cato-navy">
            Verificando periodo de convocatoria vigente...
          </p>
        </div>
      </div>
    );
  }

  if (errorConvocatoria) {
    return (
      <div className="max-w-2xl mx-auto py-16 px-4">
        <div
          role="alert"
          className="cato-card border border-rose-200 p-8 sm:p-10 shadow-lg text-center space-y-4"
        >
          <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 flex items-center justify-center">
            <CalendarX2 className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-black text-cato-navy">
            No pudimos verificar la convocatoria
          </h2>
          <p className="text-sm text-cato-muted">
            Revisa tu conexión e inténtalo de nuevo. No es posible enviar la postulación sin
            confirmar que la convocatoria está abierta.
          </p>
          <button
            type="button"
            onClick={reintentarConvocatoria}
            className="inline-flex items-center gap-2 rounded-xl bg-cato-navy px-5 py-2.5 text-sm font-bold text-white hover:opacity-90"
          >
            <RotateCw className="w-4 h-4" />
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  if (convocatoria && !convocatoria.abierta) {
    return (
      <div className="max-w-2xl mx-auto py-16 px-4">
        <div className="cato-card border border-cato-border p-8 sm:p-10 shadow-lg text-center space-y-4">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center">
            <CalendarX2 className="w-7 h-7" />
          </div>
          <span className="inline-block text-xs font-bold text-cato-gold bg-cato-navy px-3 py-1 rounded-full uppercase tracking-wider">
            Pastoral Universitaria UCB
          </span>
          <h1 className="page-title">
            Se cerraron las postulaciones por este periodo
          </h1>
          <p className="text-sm text-cato-slate max-w-lg mx-auto leading-relaxed">
            {convocatoria.mensaje ||
              'Las postulaciones para este periodo ya se encuentran cerradas. Quédate atento para la próxima convocatoria o acércate a hablar con Pastoral Universitaria UCB.'}
          </p>
          {convocatoria.fechaInicioConvocatoria && convocatoria.fechaFinConvocatoria && (
            <p className="text-xs text-cato-muted">
              Periodo configurado: del{' '}
              <strong>{convocatoria.fechaInicioConvocatoria.slice(0, 10)}</strong> al{' '}
              <strong>{convocatoria.fechaFinConvocatoria.slice(0, 10)}</strong>.
            </p>
          )}
          <div className="mt-4 p-4 rounded-xl bg-blue-50/70 border border-blue-200/80 text-left max-w-lg mx-auto space-y-2 text-xs text-cato-slate">
            <p className="font-bold text-cato-navy">
              ¿Te gustaría sumarte o tienes alguna consulta?
            </p>
            <p className="leading-relaxed">
              Quédate atento a los canales oficiales para la próxima convocatoria, o acércate
              directamente a conversar con la oficina de <strong>Pastoral Universitaria UCB</strong>:
            </p>
            <div className="pt-1 space-y-1 text-cato-navy font-medium">
              <p className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-cato-gold shrink-0" />
                {contacto['portal.contacto_direccion'] || 'Campus UCB — Calle 2 de Obrajes, Edificio Pastoral'}
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-cato-gold shrink-0" />
                WhatsApp Pastoral: {contacto['portal.contacto_telefono'] || '+591 71523489'}
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-cato-gold shrink-0" />
                {contacto['portal.contacto_correo'] || 'pastoral.lapaz@ucb.edu.bo'}
              </p>
            </div>
          </div>
          <div className="pt-4 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="px-5 py-2.5 rounded-xl bg-cato-navy text-white text-sm font-bold hover:bg-cato-navy-dark transition-colors"
            >
              Volver al Portal Público
            </button>
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="px-5 py-2.5 rounded-xl border border-cato-border bg-white text-cato-navy text-sm font-semibold hover:bg-cato-canvas transition-colors"
            >
              Iniciar Sesión
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto py-8 px-4 sm:px-6">
      {/* Cabecera Institucional */}
      <div className="text-center mb-6">
        <span className="text-xs font-bold text-cato-gold bg-cato-navy px-3 py-1 rounded-full uppercase tracking-wider">
          Convocatoria Gestión {gestionConvocatoria}
        </span>
        <h1 className="page-title mt-2">
          Formulario Oficial de Postulación
        </h1>
        <p className="text-xs sm:text-sm text-cato-muted mt-1">
          Programa Catovoluntarios — Pastoral Universitaria UCB Regional La Paz
        </p>
      </div>

      {/* Stepper de 4 Pasos */}
      <WizardStepper pasoActual={pasoActual} />

      {/* Tarjeta Contenedora del Formulario */}
      <div className="cato-card border border-cato-border shadow-lg">
        <form onSubmit={(e) => e.preventDefault()} className="space-y-6">
          {pasoActual === 1 && (
            <Step1Identificacion
              formData={formData}
              updateField={updateField}
              esRolNoEstudiantil={esRolNoEstudiantil}
              zonaEspecifica={zonaEspecifica}
              setZonaEspecifica={setZonaEspecifica}
            />
          )}

          {pasoActual === 2 && (
            <Step2FiltroAcademico
              formData={formData}
              updateField={updateField}
              alertaSobrecargaAbierta={false}
              setAlertaSobrecargaAbierta={() => {}}
            />
          )}

          {pasoActual === 3 && (
            <Step3PerfilMotivacion formData={formData} updateField={updateField} />
          )}

          {pasoActual === 4 && (
            <Step4Consentimiento
              formData={formData}
              updateField={updateField}
              esMenorDeEdad={esMenorDeEdad}
            />
          )}

          {/* Botones de Navegación del Wizard */}
          <div className="pt-6 border-t border-slate-200 flex items-center justify-between">
            {pasoActual > 1 ? (
              <button
                type="button"
                onClick={retrocederPaso}
                disabled={enviando}
                className="btn-outline text-xs px-4 py-2.5 inline-flex items-center gap-1.5"
              >
                <ArrowLeft className="w-4 h-4" /> Anterior
              </button>
            ) : (
              <div />
            )}

            {pasoActual < 4 ? (
              <button
                key="btn-avanzar-paso"
                type="button"
                onClick={avanzarPaso}
                disabled={pasoActual === 2 && esEstudiante && tieneSobrecarga}
                className={`text-xs px-6 py-2.5 font-bold rounded-lg transition-all inline-flex items-center gap-2 ${
                  pasoActual === 2 && esEstudiante && tieneSobrecarga
                    ? 'bg-slate-300 text-slate-500 cursor-not-allowed'
                    : 'btn-cta'
                }`}
              >
                Continuar al Paso {pasoActual + 1} <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                key="btn-enviar-postulacion"
                type="button"
                onClick={handleEnviarPostulacion}
                disabled={
                  enviando ||
                  Boolean(codigoGenerado) ||
                  (esMenorDeEdad && !formData.autorizacionPadresConfirmada)
                }
                className="btn-cta text-xs px-8 py-2.5 font-bold shadow-md disabled:opacity-50 inline-flex items-center gap-2"
              >
                {enviando ? (
                  'Enviando postulación...'
                ) : (
                  <>
                    <Send className="w-4 h-4" /> Finalizar y Enviar Postulación
                  </>
                )}
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Modal de Éxito al completar */}
      {codigoGenerado && (
        <ModalExitoPostulacion
          codigoPostulacion={codigoGenerado}
          nombres={formData.nombres}
          celular={formData.celular}
          onCerrar={() => {
            setCodigoGenerado(null);
            if (onFinalizar) {
              onFinalizar();
            } else {
              navigate('/');
            }
          }}
        />
      )}

      {/* Modal Reusable de Notificación (Reemplaza native alert) */}
      <NotificationModal
        abierto={notificacion.abierto}
        tipo={notificacion.tipo}
        titulo={notificacion.titulo}
        mensaje={notificacion.mensaje}
        onCerrar={cerrarNotificacion}
      />
    </div>
  );
};

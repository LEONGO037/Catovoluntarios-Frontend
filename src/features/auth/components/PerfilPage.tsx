import React, { useEffect, useState } from 'react';
import {
  User as UserIcon,
  Mail,
  Phone,
  MapPin,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  ShieldCheck,
  Save,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { authService } from '../../../services/auth.service';
import { ROLE_CONFIGS } from '../../../constants/roles';
import { ZONAS_RESIDENCIA } from '../../admision/constants/zonas';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { PasswordRequirementsChecklist } from '../../../components/feedback/PasswordRequirementsChecklist';
import {
  evaluarRequisitosPassword,
  PASSWORD_POLICY_ERROR_TEXT,
} from '../../../utils/password-policy';

function normalizarTexto(valor: string): string {
  return valor
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function resolverZonaInicial(zonaGuardada: string): {
  zona: string;
  especifica: string;
} {
  const z = zonaGuardada.trim();
  if (!z) return { zona: '', especifica: '' };
  if (z.startsWith('Otro:')) {
    return {
      zona: 'Otro (Especificar)',
      especifica: z.replace(/^Otro:\s*/i, ''),
    };
  }

  const exacta = ZONAS_RESIDENCIA.find((op) => normalizarTexto(op) === normalizarTexto(z));
  if (exacta) return { zona: exacta, especifica: '' };

  const normZ = normalizarTexto(z);
  const parcial = ZONAS_RESIDENCIA.find((op) => {
    if (op === 'Otro (Especificar)') return false;
    const normOp = normalizarTexto(op);
    if (normOp.includes(normZ)) return true;
    const tokens = normOp.split(/[/\-(),]+/).map((t) => t.trim()).filter((t) => t.length >= 4);
    return tokens.some((token) => normZ.includes(token));
  });

  if (parcial) return { zona: parcial, especifica: '' };
  return { zona: 'Otro (Especificar)', especifica: z };
}

export const PerfilPage: React.FC = () => {
  const { user, setUserDirectly } = useAuth();

  // Datos personales
  const [nombres, setNombres] = useState(user?.nombres ?? '');
  const [primerApellido, setPrimerApellido] = useState(user?.primerApellido ?? '');
  const [segundoApellido, setSegundoApellido] = useState(user?.segundoApellido ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [telefono, setTelefono] = useState(user?.telefono ?? '');
  const [zonaResidencia, setZonaResidencia] = useState(user?.zonaResidencia ?? '');
  const [zonaEspecifica, setZonaEspecifica] = useState('');
  const [ci, setCi] = useState(user?.ci ?? '');
  const [cargandoPerfil, setCargandoPerfil] = useState(true);
  const [guardandoPerfil, setGuardandoPerfil] = useState(false);
  const [errorPerfil, setErrorPerfil] = useState<string | null>(null);
  const [exitoPerfil, setExitoPerfil] = useState<string | null>(null);

  // Cambio de contraseña
  const [passwordActual, setPasswordActual] = useState('');
  const [nuevaPassword, setNuevaPassword] = useState('');
  const [confirmacionPassword, setConfirmacionPassword] = useState('');
  const [mostrarClaves, setMostrarClaves] = useState(false);
  const [guardandoPassword, setGuardandoPassword] = useState(false);
  const [errorPassword, setErrorPassword] = useState<string | null>(null);
  const [exitoPassword, setExitoPassword] = useState<string | null>(null);

  useEffect(() => {
    let activo = true;
    authService
      .obtenerMiPerfil()
      .then((perfil) => {
        if (!activo) return;
        setNombres(perfil.nombres || '');
        setPrimerApellido(perfil.primerApellido || '');
        setSegundoApellido(perfil.segundoApellido || '');
        setEmail(perfil.email || '');
        setTelefono(perfil.telefono || '');
        const { zona, especifica } = resolverZonaInicial(perfil.zonaResidencia || '');
        setZonaResidencia(zona);
        setZonaEspecifica(especifica);
        setCi(perfil.ci || '');
      })
      .catch(() => {
        // Mantiene datos actuales del contexto si falla carga inicial
      })
      .finally(() => {
        if (activo) setCargandoPerfil(false);
      });
    return () => {
      activo = false;
    };
  }, []);

  const roleConfig = ROLE_CONFIGS[user?.rol || 'VOLUNTARIO'] || ROLE_CONFIGS.VOLUNTARIO;
  const politica = evaluarRequisitosPassword(nuevaPassword);

  const handleGuardarPerfil = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorPerfil(null);
    setExitoPerfil(null);

    if (!nombres.trim() || !primerApellido.trim() || !email.trim()) {
      setErrorPerfil('Nombre, primer apellido y correo electrónico son obligatorios.');
      return;
    }

    const zonaFinal =
      zonaResidencia === 'Otro (Especificar)'
        ? zonaEspecifica.trim()
          ? `Otro: ${zonaEspecifica.trim()}`
          : undefined
        : zonaResidencia.trim() || undefined;

    if (zonaResidencia === 'Otro (Especificar)' && !zonaEspecifica.trim()) {
      setErrorPerfil('Especifica tu zona, barrio o municipio.');
      return;
    }

    setGuardandoPerfil(true);
    try {
      const resp = await authService.actualizarMiPerfil({
        nombres: nombres.trim(),
        primerApellido: primerApellido.trim(),
        segundoApellido: segundoApellido.trim() || undefined,
        email: email.trim().toLowerCase(),
        telefono: telefono.trim() || undefined,
        zonaResidencia: zonaFinal,
      });
      if (resp.user) {
        setUserDirectly(resp.user);
      }
      setExitoPerfil(resp.message || 'Datos personales actualizados correctamente.');
    } catch (err: unknown) {
      setErrorPerfil(
        err instanceof Error ? err.message : 'No se pudieron actualizar tus datos personales.',
      );
    } finally {
      setGuardandoPerfil(false);
    }
  };

  const handleCambiarPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorPassword(null);
    setExitoPassword(null);

    if (!passwordActual) {
      setErrorPassword('Ingresa tu contraseña anterior.');
      return;
    }
    if (!politica.esValida) {
      setErrorPassword(PASSWORD_POLICY_ERROR_TEXT);
      return;
    }
    if (nuevaPassword !== confirmacionPassword) {
      setErrorPassword('Las dos nuevas contraseñas no coinciden.');
      return;
    }
    if (nuevaPassword === passwordActual) {
      setErrorPassword('La nueva contraseña debe ser diferente a la contraseña anterior.');
      return;
    }

    setGuardandoPassword(true);
    try {
      const resp = await authService.cambiarPassword(
        passwordActual,
        nuevaPassword,
        confirmacionPassword,
      );
      setPasswordActual('');
      setNuevaPassword('');
      setConfirmacionPassword('');
      setExitoPassword(resp.message || 'Contraseña actualizada correctamente.');
    } catch (err: unknown) {
      setErrorPassword(
        err instanceof Error ? err.message : 'No se pudo cambiar la contraseña.',
      );
    } finally {
      setGuardandoPassword(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 text-left">
      {/* Encabezado */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span
            className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full border"
            style={{
              backgroundColor: roleConfig.pastelSurfaceHex,
              borderColor: roleConfig.pastelBorderHex,
              color: roleConfig.textHex,
            }}
          >
            <UserIcon className="w-3.5 h-3.5" />
            <span>Mi Perfil — {roleConfig.label}</span>
          </span>
          <h1 className="text-2xl font-extrabold text-cato-navy mt-2">
            Datos Personales y Seguridad
          </h1>
          <p className="text-sm text-cato-muted mt-0.5">
            Consulta y actualiza tu información de contacto o cambia tu contraseña de acceso.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Tarjeta 1: Datos Personales */}
        <div className="cato-card space-y-5">
          <div className="flex items-center justify-between border-b border-cato-border pb-3">
            <div>
              <h2 className="text-lg font-bold text-cato-navy">Datos Personales</h2>
              <p className="text-xs text-cato-muted">
                Información registrada en tu cuenta de Pastoral UCB.
              </p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-cato-canvas border border-cato-border text-cato-slate">
              CI: {ci || '—'}
            </span>
          </div>

          {exitoPerfil && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{exitoPerfil}</span>
            </div>
          )}

          {errorPerfil && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium">
              {errorPerfil}
            </div>
          )}

          {cargandoPerfil ? (
            <p className="text-xs text-cato-muted py-4">Cargando datos personales...</p>
          ) : (
            <form onSubmit={(e) => void handleGuardarPerfil(e)} className="space-y-4">
              <Input
                label="Nombre(s)"
                value={nombres}
                onChange={(e) => setNombres(e.target.value)}
                leftIcon={<UserIcon className="w-4 h-4 text-cato-muted" />}
                required
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input
                  label="Primer Apellido"
                  value={primerApellido}
                  onChange={(e) => setPrimerApellido(e.target.value)}
                  required
                />
                <Input
                  label="Segundo Apellido"
                  value={segundoApellido}
                  onChange={(e) => setSegundoApellido(e.target.value)}
                  placeholder="Opcional"
                />
              </div>

              <Input
                label="Correo electrónico"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                leftIcon={<Mail className="w-4 h-4 text-cato-muted" />}
                required
              />

              <Input
                label="Celular"
                value={telefono}
                onChange={(e) => setTelefono(e.target.value)}
                placeholder="Ej. 71234567"
                leftIcon={<Phone className="w-4 h-4 text-cato-muted" />}
              />

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-cato-slate">
                  Zona de Residencia
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-cato-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <select
                    value={zonaResidencia}
                    onChange={(e) => setZonaResidencia(e.target.value)}
                    className="cato-input pl-9 bg-white text-xs font-medium"
                  >
                    <option value="">Selecciona tu zona...</option>
                    {ZONAS_RESIDENCIA.map((z) => (
                      <option key={z} value={z}>
                        {z}
                      </option>
                    ))}
                  </select>
                </div>

                {zonaResidencia === 'Otro (Especificar)' && (
                  <div className="mt-2">
                    <label className="block text-[11px] font-semibold text-slate-600 uppercase mb-1">
                      Especifica tu zona, barrio o municipio:
                    </label>
                    <input
                      type="text"
                      value={zonaEspecifica}
                      onChange={(e) => setZonaEspecifica(e.target.value)}
                      placeholder="Ej. Mecapaca, Ciudad Satélite Plan 400, etc."
                      className="cato-input text-xs"
                      required
                    />
                  </div>
                )}
              </div>

              <div className="pt-2">
                <Button
                  type="submit"
                  variant="primary"
                  className="w-full"
                  isLoading={guardandoPerfil}
                  leftIcon={<Save className="w-4 h-4" />}
                >
                  Guardar Datos Personales
                </Button>
              </div>
            </form>
          )}
        </div>

        {/* Tarjeta 2: Cambio de Contraseña */}
        <div className="cato-card space-y-5">
          <div className="border-b border-cato-border pb-3 flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-cato-canvas border border-cato-border flex items-center justify-center text-cato-navy">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-cato-navy">Cambiar Contraseña</h2>
              <p className="text-xs text-cato-muted">
                Usa una clave segura de al menos 12 caracteres.
              </p>
            </div>
          </div>

          {exitoPassword && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{exitoPassword}</span>
            </div>
          )}

          {errorPassword && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium">
              {errorPassword}
            </div>
          )}

          <form onSubmit={(e) => void handleCambiarPassword(e)} className="space-y-4">
            <Input
              label="Contraseña anterior"
              type={mostrarClaves ? 'text' : 'password'}
              value={passwordActual}
              onChange={(e) => setPasswordActual(e.target.value)}
              placeholder="Ingresa tu contraseña actual"
              leftIcon={<Lock className="w-4 h-4 text-cato-muted" />}
              required
            />

            <Input
              label="Nueva contraseña"
              type={mostrarClaves ? 'text' : 'password'}
              value={nuevaPassword}
              onChange={(e) => setNuevaPassword(e.target.value)}
              placeholder="Mínimo 12 caracteres"
              leftIcon={<Lock className="w-4 h-4 text-cato-muted" />}
              required
            />

            <Input
              label="Confirmar nueva contraseña"
              type={mostrarClaves ? 'text' : 'password'}
              value={confirmacionPassword}
              onChange={(e) => setConfirmacionPassword(e.target.value)}
              placeholder="Repite la nueva contraseña"
              leftIcon={<Lock className="w-4 h-4 text-cato-muted" />}
              required
            />

            <PasswordRequirementsChecklist
              password={nuevaPassword}
              confirmPassword={confirmacionPassword}
            />

            <button
              type="button"
              onClick={() => setMostrarClaves(!mostrarClaves)}
              className="inline-flex items-center gap-1.5 text-xs text-cato-slate hover:text-cato-navy font-medium"
            >
              {mostrarClaves ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span>{mostrarClaves ? 'Ocultar contraseñas' : 'Mostrar contraseñas'}</span>
            </button>

            <div className="pt-1">
              <Button
                type="submit"
                variant="primary"
                className="w-full"
                isLoading={guardandoPassword}
                disabled={
                  !passwordActual ||
                  !politica.esValida ||
                  nuevaPassword !== confirmacionPassword
                }
              >
                Actualizar Contraseña
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

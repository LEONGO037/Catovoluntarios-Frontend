import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, ShieldCheck, LogOut, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { authService } from '../../../services/auth.service';
import { getDefaultRouteForRole, ROLE_CONFIGS } from '../../../constants/roles';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { PasswordRequirementsChecklist } from '../../../components/feedback/PasswordRequirementsChecklist';
import {
  evaluarRequisitosPassword,
  PASSWORD_POLICY_ERROR_TEXT,
} from '../../../utils/password-policy';

export const CambiarPasswordInicialPage: React.FC = () => {
  const { user, setUserDirectly, logout } = useAuth();
  const navigate = useNavigate();

  const [passwordActual, setPasswordActual] = useState('');
  const [nuevaPassword, setNuevaPassword] = useState('');
  const [confirmacion, setConfirmacion] = useState('');
  const [mostrarClaves, setMostrarClaves] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!user) return null;

  const roleConfig = ROLE_CONFIGS[user.rol] || ROLE_CONFIGS.VOLUNTARIO;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!passwordActual) {
      setError('Ingresa la contraseña temporal que recibiste en tu correo.');
      return;
    }
    if (!evaluarRequisitosPassword(nuevaPassword).esValida) {
      setError(PASSWORD_POLICY_ERROR_TEXT);
      return;
    }
    if (nuevaPassword === passwordActual) {
      setError('Tu nueva contraseña debe ser distinta a la temporal.');
      return;
    }
    if (nuevaPassword !== confirmacion) {
      setError('La confirmación no coincide con la nueva contraseña.');
      return;
    }

    setCargando(true);
    try {
      await authService.cambiarPasswordInicial(passwordActual, nuevaPassword);
      setUserDirectly({ ...user, debeCambiarPassword: false });
      navigate(getDefaultRouteForRole(user.rol), { replace: true });
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : 'No se pudo actualizar tu contraseña. Verifica la clave temporal e intenta nuevamente.',
      );
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="min-h-screen bg-cato-canvas flex flex-col">
      <div
        className="h-1.5 w-full transition-colors"
        style={{ backgroundColor: roleConfig.pastelStripHex }}
      />
      <div className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-md bg-white rounded-2xl border border-cato-border shadow-card p-6 sm:p-8 space-y-6">
          <div className="text-center space-y-2">
            <div
              className="w-14 h-14 rounded-2xl mx-auto flex items-center justify-center border"
              style={{
                backgroundColor: roleConfig.pastelSurfaceHex,
                borderColor: roleConfig.pastelBorderHex,
                color: roleConfig.textHex,
              }}
            >
              <ShieldCheck className="w-7 h-7" />
            </div>
            <h1 className="text-xl font-extrabold text-cato-navy">
              Actualiza tu contraseña
            </h1>
            <p className="text-sm text-cato-muted leading-relaxed">
              Hola <strong>{user.nombres}</strong>, por seguridad debes cambiar tu contraseña temporal antes de ingresar al sistema.
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium bg-cato-canvas border border-cato-border text-cato-slate">
              <span>Cuenta:</span>
              <strong>{user.email}</strong>
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Contraseña temporal actual"
              type={mostrarClaves ? 'text' : 'password'}
              value={passwordActual}
              onChange={(e) => setPasswordActual(e.target.value)}
              placeholder="La clave recibida en tu correo"
              leftIcon={<Lock className="w-4 h-4 text-cato-muted" />}
              required
            />

            <Input
              label="Nueva contraseña personal"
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
              value={confirmacion}
              onChange={(e) => setConfirmacion(e.target.value)}
              placeholder="Repite tu nueva contraseña"
              leftIcon={<Lock className="w-4 h-4 text-cato-muted" />}
              required
            />

            <PasswordRequirementsChecklist
              password={nuevaPassword}
              confirmPassword={confirmacion}
            />

            <button
              type="button"
              onClick={() => setMostrarClaves(!mostrarClaves)}
              className="inline-flex items-center gap-1.5 text-xs text-cato-slate hover:text-cato-navy font-medium"
            >
              {mostrarClaves ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span>{mostrarClaves ? 'Ocultar contraseñas' : 'Mostrar contraseñas'}</span>
            </button>

            <div className="pt-2 space-y-2.5">
              <Button type="submit" variant="primary" className="w-full" isLoading={cargando}>
                Guardar nueva contraseña e ingresar
              </Button>
              <button
                type="button"
                onClick={() => {
                  logout();
                  navigate('/login', { replace: true });
                }}
                className="w-full inline-flex items-center justify-center gap-1.5 text-xs text-cato-muted hover:text-cato-navy py-2"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Cerrar sesión</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

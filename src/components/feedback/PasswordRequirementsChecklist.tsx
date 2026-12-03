import React from 'react';
import { CheckCircle2, Circle } from 'lucide-react';
import { evaluarRequisitosPassword } from '../../utils/password-policy';

interface PasswordRequirementsChecklistProps {
  password: string;
  confirmPassword?: string;
}

export const PasswordRequirementsChecklist: React.FC<
  PasswordRequirementsChecklistProps
> = ({ password, confirmPassword }) => {
  const status = evaluarRequisitosPassword(password);

  const items = [
    { label: 'Mínimo 12 caracteres', ok: status.minLength },
    { label: 'Al menos una letra mayúscula (A-Z)', ok: status.hasUpper },
    { label: 'Al menos una letra minúscula (a-z)', ok: status.hasLower },
    { label: 'Al menos un número (0-9)', ok: status.hasNumber },
    { label: 'Al menos un carácter especial (!@#$%^&*...)', ok: status.hasSpecial },
  ];

  const mostrarCoincidencia = confirmPassword !== undefined && (password.length > 0 || confirmPassword.length > 0);
  const coinciden = password.length > 0 && password === confirmPassword;

  return (
    <div className="p-3.5 rounded-xl bg-cato-canvas border border-cato-border space-y-2">
      <p className="text-[11px] font-bold uppercase tracking-wider text-cato-slate">
        Requisitos de seguridad de la contraseña
      </p>
      <ul className="space-y-1.5">
        {items.map((item) => (
          <li
            key={item.label}
            className={`flex items-center gap-2 text-xs transition-colors ${
              item.ok ? 'text-emerald-700 font-semibold' : 'text-cato-muted'
            }`}
          >
            {item.ok ? (
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            ) : (
              <Circle className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            )}
            <span>{item.label}</span>
          </li>
        ))}
        {mostrarCoincidencia && (
          <li
            className={`flex items-center gap-2 text-xs pt-1 border-t border-cato-border transition-colors ${
              coinciden ? 'text-emerald-700 font-semibold' : 'text-rose-600 font-medium'
            }`}
          >
            {coinciden ? (
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            ) : (
              <Circle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
            )}
            <span>
              {coinciden
                ? 'Las contraseñas nuevas coinciden'
                : 'Las contraseñas nuevas aún no coinciden'}
            </span>
          </li>
        )}
      </ul>
    </div>
  );
};

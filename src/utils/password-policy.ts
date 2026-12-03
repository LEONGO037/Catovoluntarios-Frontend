export interface PasswordPolicyStatus {
  minLength: boolean;
  hasUpper: boolean;
  hasLower: boolean;
  hasNumber: boolean;
  hasSpecial: boolean;
  esValida: boolean;
}

export function evaluarRequisitosPassword(password: string): PasswordPolicyStatus {
  const minLength = password.length >= 12;
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasNumber = /\d/.test(password);
  const hasSpecial = /[^A-Za-z0-9]/.test(password);

  return {
    minLength,
    hasUpper,
    hasLower,
    hasNumber,
    hasSpecial,
    esValida: minLength && hasUpper && hasLower && hasNumber && hasSpecial,
  };
}

export const PASSWORD_POLICY_ERROR_TEXT =
  'La contraseña debe tener al menos 12 caracteres, una mayúscula, una minúscula, un número y un carácter especial.';

import type { User, LoginResponse } from '../types/auth.types';
import { apiClient } from './api.client';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface ForgotPasswordResponse {
  success: boolean;
  message: string;
  resetToken?: string;
}

export interface ResetPasswordResponse {
  success: boolean;
  message: string;
}

export interface PerfilUsuario {
  id: number;
  tipoDocumento: string;
  ci: string;
  ciComplemento?: string;
  ciExpedido?: string;
  email: string;
  rol: User['rol'];
  nombres: string;
  primerApellido: string;
  segundoApellido?: string;
  telefono?: string;
  zonaResidencia?: string;
  carrera?: string;
  debeCambiarPassword?: boolean;
  proyectoAsignadoId?: number;
  proyectoNombre?: string;
}

export interface UpdatePerfilPayload {
  nombres: string;
  primerApellido: string;
  segundoApellido?: string;
  email: string;
  telefono?: string;
  zonaResidencia?: string;
}

export const authService = {
  login({ email, password }: LoginCredentials): Promise<LoginResponse> {
    return apiClient.post('/auth/login', { email: email.trim().toLowerCase(), password });
  },

  forgotPassword(email: string): Promise<ForgotPasswordResponse> {
    return apiClient.post('/auth/forgot-password', { email: email.trim().toLowerCase() });
  },

  resetPassword(token: string, newPassword: string): Promise<ResetPasswordResponse> {
    return apiClient.post('/auth/reset-password', { token, newPassword });
  },

  cambiarPasswordInicial(
    passwordActual: string,
    nuevaPassword: string,
  ): Promise<{ success: boolean; debeCambiarPassword: boolean; message: string }> {
    return apiClient.post('/auth/cambiar-password-inicial', {
      passwordActual,
      nuevaPassword,
    });
  },

  obtenerMiPerfil(): Promise<PerfilUsuario> {
    return apiClient.get('/auth/mi-perfil');
  },

  actualizarMiPerfil(
    payload: UpdatePerfilPayload,
  ): Promise<{ success: boolean; message: string; user: User }> {
    return apiClient.patch('/auth/mi-perfil', payload);
  },

  cambiarPassword(
    passwordActual: string,
    nuevaPassword: string,
    confirmacionPassword: string,
  ): Promise<{ success: boolean; debeCambiarPassword: boolean; message: string }> {
    return apiClient.post('/auth/cambiar-password', {
      passwordActual,
      nuevaPassword,
      confirmacionPassword,
    });
  },

  async getProfile(): Promise<User> {
    const saved = localStorage.getItem('catovoluntarios_user');
    if (saved) {
      return JSON.parse(saved) as User;
    }
    throw new Error('No hay sesión activa');
  },
};

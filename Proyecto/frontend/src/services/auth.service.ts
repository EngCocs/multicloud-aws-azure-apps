// src/services/auth.service.ts
import { API_ENDPOINTS } from './api';

export interface RegistroData {
  nombre_completo: string;
  correo: string;
  dpi: string;
  username: string;
  cognito_id?: string;
  password_hash: string;
  foto_perfil_url: string;
  foto_perfil_base64?: string;
}

export interface RegistroResponse {
  message: string;
  usuario_id?: number;
  cognito_id?: string;
  correo?: string;
  requires_confirmation?: boolean;
}

export interface VerificarCorreoData {
  correo: string;
  codigo: string;
}

export interface VerificarCorreoResponse {
  message: string;
}

export interface LoginData {
  username: string;
  password: string;
}

export interface LoginResponse {
  message: string;
  usuario_id: number;
  username?: string;
  nombre_completo?: string;
  correo?: string;
  id_token?: string;
  access_token?: string;
  refresh_token?: string;
  token_type?: string;
  expires_in?: number;
  face_id?: string;
  similarity?: number;
}

export interface LoginFacialData {
  image_base64: string;
}

class AuthService {
  private async handleResponse<T>(response: Response): Promise<T> {
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Error en la petición');
    }
    return response.json();
  }

  async register(userData: RegistroData): Promise<RegistroResponse> {
    try {
      const response = await fetch(API_ENDPOINTS.registro, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      });
      return this.handleResponse<RegistroResponse>(response);
    } catch (error) {
      console.error('Error en registro:', error);
      throw error;
    }
  }

  async login(credentials: LoginData): Promise<LoginResponse> {
    try {
      console.log('Enviando login:', { username: credentials.username });
      
      const response = await fetch(API_ENDPOINTS.login, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(credentials),
      });
      
      const data = await this.handleResponse<LoginResponse>(response);
      
      // Guardar datos en localStorage
      localStorage.setItem('usuario_id', data.usuario_id.toString());
      localStorage.setItem('username', data.username || credentials.username);
      localStorage.setItem('isAuthenticated', 'true');

      if (data.id_token) {
        localStorage.setItem('id_token', data.id_token);
      }
      if (data.access_token) {
        localStorage.setItem('access_token', data.access_token);
      }
      if (data.refresh_token) {
        localStorage.setItem('refresh_token', data.refresh_token);
      }
      
      // Guardar el objeto completo del usuario SIN duplicar usuario_id
      const usuarioData = {
        usuario_id: data.usuario_id,
        username: data.username || credentials.username,
        nombre_completo: data.nombre_completo || '',
        correo: data.correo || credentials.username,
      };
      localStorage.setItem('usuario', JSON.stringify(usuarioData));
      
      console.log('Login exitoso, usuario_id:', data.usuario_id);
      console.log('Datos guardados en localStorage:', usuarioData);
      
      return data;
    } catch (error) {
      console.error('Error en login:', error);
      throw error;
    }
  }

  async loginFacial(payload: LoginFacialData): Promise<LoginResponse> {
    try {
      const response = await fetch(API_ENDPOINTS.loginFacial, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await this.handleResponse<LoginResponse>(response);

      localStorage.setItem('usuario_id', data.usuario_id.toString());
      localStorage.setItem('username', data.username || data.correo || '');
      localStorage.setItem('isAuthenticated', 'true');

      const usuarioData = {
        usuario_id: data.usuario_id,
        username: data.username || data.correo || '',
        nombre_completo: data.nombre_completo || '',
        correo: data.correo || '',
      };
      localStorage.setItem('usuario', JSON.stringify(usuarioData));

      return data;
    } catch (error) {
      console.error('Error en login facial:', error);
      throw error;
    }
  }

  async verifyEmail(data: VerificarCorreoData): Promise<VerificarCorreoResponse> {
    try {
      const response = await fetch(API_ENDPOINTS.verificar, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      return this.handleResponse<VerificarCorreoResponse>(response);
    } catch (error) {
      console.error('Error verificando correo:', error);
      throw error;
    }
  }

  logout(): void {
    localStorage.removeItem('usuario_id');
    localStorage.removeItem('username');
    localStorage.removeItem('isAuthenticated');
    localStorage.removeItem('rememberMe');
    localStorage.removeItem('usuario');
    localStorage.removeItem('id_token');
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
  }

  isAuthenticated(): boolean {
    return localStorage.getItem('isAuthenticated') === 'true';
  }

  getCurrentUserId(): string | null {
    return localStorage.getItem('usuario_id');
  }

  getCurrentUsername(): string | null {
    return localStorage.getItem('username');
  }

  getCurrentUser(): any | null {
    const usuario = localStorage.getItem('usuario');
    return usuario ? JSON.parse(usuario) : null;
  }
}

export const authService = new AuthService();
export default authService;
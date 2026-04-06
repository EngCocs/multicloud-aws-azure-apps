// src/services/auth.service.ts
import { API_ENDPOINTS } from './api';

export interface RegistroData {
  nombre_completo: string;
  correo: string;
  dpi: string;
  username: string;
  cognito_id: string;
  password_hash: string;
  foto_perfil_url: string;
}

export interface RegistroResponse {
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
      localStorage.setItem('username', credentials.username);
      localStorage.setItem('isAuthenticated', 'true');
      
      // Guardar el objeto completo del usuario SIN duplicar usuario_id
      const usuarioData = {
        usuario_id: data.usuario_id,
        username: credentials.username,
        nombre_completo: data.nombre_completo || '',
        correo: data.correo || credentials.username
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

  logout(): void {
    localStorage.removeItem('usuario_id');
    localStorage.removeItem('username');
    localStorage.removeItem('isAuthenticated');
    localStorage.removeItem('rememberMe');
    localStorage.removeItem('usuario');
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
// src/services/perfil.service.ts
import API_BASE_URL from './api';
import { authService } from './auth.service';

export interface PerfilData {
  usuario_id: number;
  nombre_completo: string;
  correo: string;
  dpi: string;
  foto_perfil_url: string;
  username: string;
  cognito_id: string;
}

export interface ActualizarPerfilData {
  nombre_completo?: string;
  dpi?: string;
  foto_perfil_url?: string;
  password: string;
}

class PerfilService {
  async obtenerPerfil(usuarioId: number): Promise<PerfilData> {
    try {
      const response = await fetch(`${API_BASE_URL}/perfil/${usuarioId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Error al obtener perfil');
      }
      
      return response.json();
    } catch (error) {
      console.error('Error obteniendo perfil:', error);
      throw error;
    }
  }

  async actualizarPerfil(usuarioId: number, data: ActualizarPerfilData): Promise<{ message: string }> {
    try {
      const response = await fetch(`${API_BASE_URL}/perfil/${usuarioId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Error al actualizar perfil');
      }
      
      return response.json();
    } catch (error) {
      console.error('Error actualizando perfil:', error);
      throw error;
    }
  }

  async subirFotoPerfil(file: File): Promise<string> {
    const formData = new FormData();
    formData.append('foto', file);
    
    const response = await fetch(`${API_BASE_URL}/upload/foto-perfil`, {
      method: 'POST',
      body: formData,
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Error al subir imagen');
    }
    
    const data = await response.json();
    // Ajusta según la respuesta de tu backend
    return data.url || data.ruta || `http://localhost:5000${data.ruta}`;
  }
}

export const perfilService = new PerfilService();
export default perfilService;
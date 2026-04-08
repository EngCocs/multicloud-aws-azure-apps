// src/services/perfil.service.ts
import API_BASE_URL from './api';
import uploadService from './upload.service';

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

  /**
   * Sube una foto de perfil a AWS S3
   * @param file - Archivo de imagen
   * @returns URL pública de la imagen en S3
   */
  async subirFotoPerfil(file: File): Promise<string> {
    try {
      // Usar uploadService con tipo 'perfil'
      const url = await uploadService.subirImagen(file, 'perfil');
      console.log('Foto de perfil subida a AWS:', url);
      return url;
    } catch (error) {
      console.error('Error subiendo foto de perfil a AWS:', error);
      throw new Error('No se pudo subir la foto de perfil');
    }
  }
}

export const perfilService = new PerfilService();
export default perfilService;
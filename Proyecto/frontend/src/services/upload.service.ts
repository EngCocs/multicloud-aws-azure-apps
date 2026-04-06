// src/services/upload.service.ts
import API_BASE_URL from './api';

class UploadService {
  async subirImagen(file: File, tipo: 'perfil' | 'publicacion' = 'perfil'): Promise<string> {
    const formData = new FormData();
    formData.append('foto', file);
    
    const endpoint = tipo === 'perfil' ? '/upload/foto-perfil' : '/upload/publicacion';
    
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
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

export const uploadService = new UploadService();
export default uploadService;
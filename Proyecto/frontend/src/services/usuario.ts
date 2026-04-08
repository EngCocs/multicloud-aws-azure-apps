// src/services/usuario.ts
import API_BASE_URL from './api';

export interface Usuario {
  usuario_id: number;
  username: string;
  correo: string;
  nombre_completo: string;
  foto_perfil_url: string;
}

class UsuarioService {
  async obtenerUsuarioPorId(usuarioId: number): Promise<Usuario> {
    try {
      console.log(`Obteniendo usuario ${usuarioId} desde ${API_BASE_URL}/usuarios/${usuarioId}`);
      
      const response = await fetch(`${API_BASE_URL}/usuarios/${usuarioId}`, {
        method: 'GET',
        headers: { 
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('Error response:', errorText);
        throw new Error(`Error ${response.status}: ${errorText}`);
      }
      
      const data = await response.json();
      console.log('Usuario obtenido:', data);
      return data;
    } catch (error) {
      console.error('Error obteniendo usuario:', error);
      throw error;
    }
  }

  async obtenerUsuarios(search?: string): Promise<Usuario[]> {
    try {
      const url = search 
        ? `${API_BASE_URL}/usuarios?search=${encodeURIComponent(search)}`
        : `${API_BASE_URL}/usuarios`;
      const response = await fetch(url, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });
      if (!response.ok) throw new Error('Error obteniendo usuarios');
      return response.json();
    } catch (error) {
      console.error('Error obteniendo usuarios:', error);
      throw error;
    }
  }
}

export default new UsuarioService();
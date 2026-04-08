// src/services/amigos.service.ts - Actualizado con logs
import API_BASE_URL from './api';

export interface Usuario {
  usuario_id: number;
  username: string;
  nombre_completo: string;
  foto_perfil_url: string;
}

export interface Solicitud {
  solicitud_id: number;
  emisor_id: number;
  receptor_id: number;
  estado: string;
  fecha_solicitud: string;
  usuario_nombre?: string;
  usuario_foto?: string;
}

export interface Amigo {
  amigo_id: number;
  fecha_amistad: string;
  amigo_nombre?: string;
  amigo_foto?: string;
  username?: string;
}

class AmigosService {
  private baseURL = API_BASE_URL;

  private async handleResponse<T>(response: Response): Promise<T> {
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Error en la petición');
    }
    return response.json();
  }

  async obtenerUsuariosSugeridos(usuarioId: number): Promise<Usuario[]> {
    try {
      console.log('Obteniendo usuarios sugeridos para:', usuarioId);
      const response = await fetch(`${this.baseURL}/usuarios?usuario_id=${usuarioId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      const data = await this.handleResponse<Usuario[]>(response);
      console.log('Usuarios sugeridos recibidos:', data);
      return data;
    } catch (error) {
      console.error('Error obteniendo usuarios sugeridos:', error);
      throw error;
    }
  }

  async enviarSolicitud(emisorId: number, receptorId: number): Promise<{ message: string; solicitud_id: number }> {
    try {
      console.log('Enviando solicitud:', { emisorId, receptorId });
      const response = await fetch(`${this.baseURL}/usuarios/solicitud`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          emisor_id: emisorId,
          receptor_id: receptorId
        }),
      });
      
      return await this.handleResponse<{ message: string; solicitud_id: number }>(response);
    } catch (error) {
      console.error('Error enviando solicitud:', error);
      throw error;
    }
  }

  async obtenerSolicitudesPendientes(usuarioId: number): Promise<Solicitud[]> {
    try {
      console.log('Obteniendo solicitudes pendientes para:', usuarioId);
      const response = await fetch(`${this.baseURL}/usuarios/solicitudes?usuario_id=${usuarioId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      const data = await this.handleResponse<Solicitud[]>(response);
      console.log('Solicitudes recibidas:', data);
      return data;
    } catch (error) {
      console.error('Error obteniendo solicitudes:', error);
      throw error;
    }
  }

  async responderSolicitud(solicitudId: number, estado: 'aceptada' | 'rechazada'): Promise<{ message: string }> {
    try {
      console.log('Respondiendo solicitud:', { solicitudId, estado });
      const response = await fetch(`${this.baseURL}/usuarios/solicitud/${solicitudId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ estado }),
      });
      
      return await this.handleResponse<{ message: string }>(response);
    } catch (error) {
      console.error('Error respondiendo solicitud:', error);
      throw error;
    }
  }

  async obtenerAmigos(usuarioId: number): Promise<Amigo[]> {
    try {
      console.log('Obteniendo amigos para:', usuarioId);
      const response = await fetch(`${this.baseURL}/usuarios/amigos?usuario_id=${usuarioId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      const data = await this.handleResponse<Amigo[]>(response);
      console.log('Amigos recibidos:', data);
      return data;
    } catch (error) {
      console.error('Error obteniendo amigos:', error);
      throw error;
    }
  }

  async eliminarAmigo(usuarioId: number, amigoId: number): Promise<{ message: string }> {
    try {
      console.log('Eliminando amigo:', { usuarioId, amigoId });
      const response = await fetch(`${this.baseURL}/usuarios/amigos/${amigoId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ usuario_id: usuarioId }),
      });
      
      return await this.handleResponse<{ message: string }>(response);
    } catch (error) {
      console.error('Error eliminando amigo:', error);
      throw error;
    }
  }
}

export const amigosService = new AmigosService();
export default amigosService;
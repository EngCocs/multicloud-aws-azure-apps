// src/services/publicaciones.ts
import API_BASE_URL from './api';

export interface Publicacion {
  publicacion_id: number;
  usuario_id: number;
  imagen_url: string;
  descripcion: string;
  fecha_publicacion: string;
  etiquetas: string[];
  usuario_nombre?: string;
  usuario_foto?: string;
  comentarios?: Comentario[];
}

export interface Comentario {
  comentario_id: number;
  publicacion_id: number;
  usuario_id: number;
  contenido: string;
  fecha_comentario: string;
  usuario_nombre?: string;
  usuario_foto?: string;
}

export interface CrearPublicacionData {
  usuario_id: number;
  imagen_url: string;
  descripcion: string;
  etiquetas: string[];
  imagen_base64?: string;
}

class PublicacionesService {
  private baseURL = API_BASE_URL;

  private async handleResponse<T>(response: Response): Promise<T> {
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Error en la petición');
    }
    return response.json();
  }

  // Obtener SOLO las publicaciones de un usuario específico (para "Mis Publicaciones")
  async obtenerPublicaciones(usuarioId: number): Promise<Publicacion[]> {
    try {
      const response = await fetch(`${this.baseURL}/publicaciones?usuario_id=${usuarioId}`);
      const data = await this.handleResponse<Publicacion[]>(response);
      return data.map(pub => ({
        ...pub,
        etiquetas: pub.etiquetas || []
      }));
    } catch (error) {
      console.error('Error obteniendo publicaciones:', error);
      throw error;
    }
  }

  // Obtener feed (publicaciones propias + de amigos) - para el inicio
  async obtenerFeed(usuarioId: number): Promise<Publicacion[]> {
    try {
      const response = await fetch(`${this.baseURL}/publicaciones/feed?usuario_id=${usuarioId}`);
      const data = await this.handleResponse<Publicacion[]>(response);
      return data.map(pub => ({
        ...pub,
        etiquetas: pub.etiquetas || []
      }));
    } catch (error) {
      console.error('Error obteniendo feed:', error);
      throw error;
    }
  }

  async crearPublicacion(data: CrearPublicacionData): Promise<{ message: string; publicacion_id: number }> {
    try {
      const response = await fetch(`${this.baseURL}/publicaciones`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
      return this.handleResponse<{ message: string; publicacion_id: number }>(response);
    } catch (error) {
      console.error('Error creando publicación:', error);
      throw error;
    }
  }

  async detectarEtiquetas(imagenBase64: string): Promise<string[]> {
    try {
      const response = await fetch(`${this.baseURL}/publicaciones/etiquetas`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ imagen_base64: imagenBase64 }),
      });

      const data = await this.handleResponse<{ etiquetas: string[] }>(response);
      return data.etiquetas || [];
    } catch (error) {
      console.error('Error detectando etiquetas:', error);
      throw error;
    }
  }

  async agregarComentario(publicacionId: number, data: { usuario_id: number; contenido: string }): Promise<{ message: string }> {
    try {
      const response = await fetch(`${this.baseURL}/publicaciones/${publicacionId}/comentarios`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
      return this.handleResponse<{ message: string }>(response);
    } catch (error) {
      console.error('Error agregando comentario:', error);
      throw error;
    }
  }

  async filtrarPublicacionesPorEtiqueta(etiqueta: string): Promise<Publicacion[]> {
    try {
      const response = await fetch(`${this.baseURL}/publicaciones/filtrar?etiqueta=${encodeURIComponent(etiqueta)}`);
      const data = await this.handleResponse<Publicacion[]>(response);
      return data.map(pub => ({
        ...pub,
        etiquetas: pub.etiquetas || []
      }));
    } catch (error) {
      console.error('Error filtrando publicaciones:', error);
      throw error;
    }
  }

  async eliminarPublicacion(publicacionId: number): Promise<void> {
    try {
      const response = await fetch(`${this.baseURL}/publicaciones/${publicacionId}`, {
        method: 'DELETE',
      });
      await this.handleResponse(response);
    } catch (error) {
      console.error('Error eliminando publicación:', error);
      throw error;
    }
  }
}

export default new PublicacionesService();
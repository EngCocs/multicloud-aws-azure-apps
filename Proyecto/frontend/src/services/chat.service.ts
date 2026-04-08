// src/services/chat.service.ts
import API_BASE_URL from './api';

export interface Mensaje {
  mensaje_id: number;
  emisor_id: number;
  receptor_id: number;
  contenido: string;
  leido: boolean;
  fecha_envio: string;
}

class ChatService {
  private baseURL = API_BASE_URL;

  async obtenerMensajes(emisorId: number, receptorId: number): Promise<Mensaje[]> {
    try {
      const response = await fetch(`${this.baseURL}/chat/mensajes?emisor_id=${emisorId}&receptor_id=${receptorId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Error al obtener mensajes');
      }

      return response.json();
    } catch (error) {
      console.error('Error obteniendo mensajes:', error);
      throw error;
    }
  }
}

export const chatService = new ChatService();
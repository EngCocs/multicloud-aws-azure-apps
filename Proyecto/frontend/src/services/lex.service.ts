import { API_ENDPOINTS } from './api';

interface LexChatRequest {
  message: string;
  session_id: string;
}

interface LexChatResponse {
  message: string;
  session_id: string;
  intent?: string | null;
  error?: string;
}

export const lexService = {
  async enviarMensaje(payload: LexChatRequest): Promise<LexChatResponse> {
    const response = await fetch(API_ENDPOINTS.lexChat, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'No se pudo contactar al asistente virtual');
    }

    return data;
  }
};

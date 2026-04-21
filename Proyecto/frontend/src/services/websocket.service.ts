// src/services/websocket.service.ts
import { io, Socket } from 'socket.io-client';

export interface MensajeWebSocket {
  mensaje_id: number;
  emisor_id: number;
  receptor_id: number;
  contenido: string;
  fecha_envio: string;
}

class WebSocketService {
  private socket: Socket | null = null;
  private usuarioId: number | null = null;

  conectar(usuarioId: number): void {
    this.usuarioId = usuarioId;
    this.socket = io('http://balanceadorsemi1proyecto-1570459161.us-east-2.elb.amazonaws.com', {
      transports: ['websocket'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    this.socket.on('connect', () => {
      console.log('✅ Conectado al WebSocket');
      this.socket?.emit('registrar_usuario', { usuario_id: usuarioId });
    });

    this.socket.on('disconnect', () => {
      console.log('❌ Desconectado del WebSocket');
    });

    this.socket.on('connect_error', (error) => {
      console.error('Error de conexión WebSocket:', error);
    });
  }

  desconectar(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  enviarMensaje(emisorId: number, receptorId: number, contenido: string): void {
    if (this.socket) {
      this.socket.emit('enviar_mensaje', {
        emisor_id: emisorId,
        receptor_id: receptorId,
        contenido: contenido,
      });
    } else {
      console.error('WebSocket no conectado');
    }
  }

  onNuevoMensaje(callback: (mensaje: MensajeWebSocket) => void): void {
    if (this.socket) {
      this.socket.on('nuevo_mensaje', callback);
    }
  }

  offNuevoMensaje(): void {
    if (this.socket) {
      this.socket.off('nuevo_mensaje');
    }
  }

  isConnected(): boolean {
    return this.socket?.connected || false;
  }
}

export const websocketService = new WebSocketService();
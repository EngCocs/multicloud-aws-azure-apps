// src/services/websocket.service.ts
import { io, Socket } from 'socket.io-client';
import { BehaviorSubject, Observable } from 'rxjs';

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
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 10;
  private connectionStatus = new BehaviorSubject<boolean>(false);
  
  // ✅ NUEVO: guardar el callback para re-registrarlo en cada reconexión
  private mensajeCallback: ((mensaje: MensajeWebSocket) => void) | null = null;

  public connectionStatus$ = this.connectionStatus.asObservable();

  conectar(usuarioId: number): void {
    if (this.socket?.connected && this.usuarioId === usuarioId) {
      return;
    }
    if (this.socket) {
      this.desconectar();
    }

    this.usuarioId = usuarioId;
    
    this.socket = io('http://semi1balanceadorproyecto-30309830.us-east-2.elb.amazonaws.com', {
      transports: ['websocket'],
      upgrade: false,
      reconnection: true,
      reconnectionAttempts: this.maxReconnectAttempts,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      randomizationFactor: 0.5,
      timeout: 20000,
      withCredentials: true,
      forceNew: true,
      autoConnect: true
    });

    this.setupEventHandlers();
  }

  private setupEventHandlers(): void {
    if (!this.socket) return;

    // ✅ Un solo handler 'connect' (estaba duplicado)
    this.socket.on('connect', () => {
      console.log('✅ Conectado exitosamente');
      this.reconnectAttempts = 0;
      this.connectionStatus.next(true);
      
      if (this.usuarioId) {
        this.registrarUsuario();
      }

      // ✅ CLAVE: re-registrar el listener de mensajes en cada conexión/reconexión
      this.bindMensajeListener();
    });

    // ✅ También en reconexión explícita
    this.socket.io.on('reconnect', (attemptNumber) => {
      console.log(`🔄 Reconexión exitosa (Intento ${attemptNumber})`);
      if (this.usuarioId) {
        setTimeout(() => {
          this.registrarUsuario();
          this.bindMensajeListener(); // ✅
        }, 100);
      }
    });

    this.socket.io.on('reconnect_attempt', (attempt) => {
      this.reconnectAttempts = attempt;
    });

    this.socket.on('connect_error', (error) => {
      console.error('⚠️ Error de conexión WebSocket:', error.message);
      this.connectionStatus.next(false);
      
      if (error.message.includes('websocket')) {
        setTimeout(() => {
          if (this.usuarioId && !this.socket?.connected) {
            this.socket?.connect();
          }
        }, 3000);
      }
    });

    this.socket.on('disconnect', (reason) => {
      console.warn('❌ Desconectado:', reason);
      this.connectionStatus.next(false);
      
      if (reason === 'io server disconnect' || reason === 'transport close') {
        setTimeout(() => {
          if (this.usuarioId && !this.socket?.connected) {
            this.socket?.connect();
          }
        }, 1000);
      }
    });
  }

  // ✅ NUEVO: método separado para registrar/re-registrar el listener
  private bindMensajeListener(): void {
    if (!this.socket || !this.mensajeCallback) return;
    
    // Limpiar primero para evitar duplicados
    this.socket.off('nuevo_mensaje');
    
    this.socket.on('nuevo_mensaje', (mensaje: MensajeWebSocket) => {
      console.log('📩 Mensaje recibido:', mensaje);
      if (this.usuarioId && 
          (mensaje.receptor_id === this.usuarioId || mensaje.emisor_id === this.usuarioId)) {
        this.mensajeCallback!(mensaje);
      }
    });
  }

  private registrarUsuario(): void {
    if (this.socket?.connected && this.usuarioId) {
      this.socket.emit('registrar_usuario', { usuario_id: this.usuarioId }, (response: any) => {
        if (response?.error) {
          console.error('❌ Error al registrar usuario:', response.error);
        }
      });
    }
  }

  onNuevoMensaje(callback: (mensaje: MensajeWebSocket) => void): void {
    // ✅ Guardar el callback para usarlo en reconexiones futuras
    this.mensajeCallback = callback;
    
    // Si el socket ya está conectado, registrar inmediatamente
    // Si no, se registrará cuando llegue el evento 'connect'
    if (this.socket?.connected) {
      this.bindMensajeListener();
    }
  }

  offNuevoMensaje(): void {
    this.mensajeCallback = null;
    this.socket?.off('nuevo_mensaje');
  }

  // ... resto de métodos sin cambios
  desconectar(): void {
    if (this.socket) {
      this.socket.removeAllListeners();
      this.socket.io.removeAllListeners();
      this.socket.disconnect();
      this.socket = null;
      this.usuarioId = null;
      this.mensajeCallback = null; // ✅ limpiar también el callback
      this.connectionStatus.next(false);
    }
  }

  enviarMensaje(emisorId: number, receptorId: number, contenido: string): Promise<boolean> {
    return new Promise((resolve) => {
      if (!this.socket?.connected) {
        if (this.usuarioId) {
          this.conectar(this.usuarioId);
          
          const checkConnection = setInterval(() => {
            if (this.socket?.connected) {
              clearInterval(checkConnection);
              this.enviarMensajeConCallback(emisorId, receptorId, contenido, resolve);
            }
          }, 500);
          
          setTimeout(() => {
            clearInterval(checkConnection);
            resolve(false);
          }, 5000);
        } else {
          resolve(false);
        }
        return;
      }
      
      this.enviarMensajeConCallback(emisorId, receptorId, contenido, resolve);
    });
  }

  private enviarMensajeConCallback(
    emisorId: number, receptorId: number, 
    contenido: string, resolve: (value: boolean) => void
  ): void {
    this.socket?.emit('enviar_mensaje', {
      emisor_id: emisorId,
      receptor_id: receptorId,
      contenido: contenido,
    }, (ack: any) => {
      if (ack?.error) {
        resolve(false);
      } else {
        resolve(true);
      }
    });
  }

  isConnected(): boolean {
    return this.socket?.connected || false;
  }

  ensureConnection(): void {
    if (!this.socket?.connected && this.usuarioId) {
      this.conectar(this.usuarioId);
    }
  }
}

export const websocketService = new WebSocketService();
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
  
  // Observable para el estado de conexión
  public connectionStatus$ = this.connectionStatus.asObservable();

  conectar(usuarioId: number): void {
    // Si ya está conectado con el mismo usuario, no hacer nada
    if (this.socket?.connected && this.usuarioId === usuarioId) {
      console.log('ℹ️ WebSocket ya conectado para usuario:', usuarioId);
      return;
    }

    // Si hay una conexión previa, cerrarla limpiamente
    if (this.socket) {
      this.desconectar();
    }

    this.usuarioId = usuarioId;
    
    console.log('🔄 Iniciando conexión WebSocket para usuario:', usuarioId);
    
    // Configuración optimizada para AWS Load Balancer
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
      autoConnect: true  // Asegurar que se conecte automáticamente
    });

    this.setupEventHandlers();
  }

  private setupEventHandlers(): void {
    if (!this.socket) return;

    // Evento de conexión exitosa
    this.socket.on('connect', () => {
      console.log('✅ Conectado exitosamente vía WebSocket Directo');
      this.reconnectAttempts = 0;
      this.connectionStatus.next(true);
      
      // Registrar usuario inmediatamente después de conectar
      if (this.usuarioId) {
        this.registrarUsuario();
      }
    });

    // Evento de conexión exitosa (socket.io específico)
    this.socket.on('connect', () => {
      console.log('✅ Conectado exitosamente vía WebSocket Directo');
      this.reconnectAttempts = 0;
      this.connectionStatus.next(true);
      
      // Registrar usuario inmediatamente después de conectar
      if (this.usuarioId) {
        this.registrarUsuario();
      }
    });

    // Evento de reconexión exitosa
    this.socket.io.on('reconnect', (attemptNumber) => {
      console.log(`🔄 Reconexión exitosa (Intento ${attemptNumber})`);
      if (this.usuarioId) {
        // Pequeño delay para asegurar que la conexión esté establecida
        setTimeout(() => this.registrarUsuario(), 100);
      }
    });

    // Evento de intento de reconexión
    this.socket.io.on('reconnect_attempt', (attempt) => {
      console.log(`🔄 Intento de reconexión ${attempt}/${this.maxReconnectAttempts}`);
      this.reconnectAttempts = attempt;
    });

    // Evento de error de conexión
    this.socket.on('connect_error', (error) => {
      console.error('⚠️ Error de conexión WebSocket:', error.message);
      this.connectionStatus.next(false);
      
      // Intentar reconexión manual si es necesario
      if (error.message.includes('websocket')) {
        console.log('🔄 Error con WebSocket, reintentando...');
        setTimeout(() => {
          if (this.usuarioId && !this.socket?.connected) {
            this.socket?.connect();
          }
        }, 3000);
      }
    });

    // Evento de desconexión
    this.socket.on('disconnect', (reason) => {
      console.warn('❌ Desconectado del servidor:', reason);
      this.connectionStatus.next(false);
      
      // Reconexión automática para ciertos casos
      if (reason === 'io server disconnect' || reason === 'transport close') {
        setTimeout(() => {
          if (this.usuarioId && !this.socket?.connected) {
            console.log('🔄 Reintentando conexión...');
            this.socket?.connect();
          }
        }, 1000);
      }
    });
  }

  private registrarUsuario(): void {
    if (this.socket?.connected && this.usuarioId) {
      console.log('📝 Registrando usuario en WebSocket:', this.usuarioId);
      this.socket.emit('registrar_usuario', { usuario_id: this.usuarioId }, (response: any) => {
        if (response && response.error) {
          console.error('❌ Error al registrar usuario:', response.error);
        } else {
          console.log('✅ Usuario registrado exitosamente');
        }
      });
    }
  }

  desconectar(): void {
    if (this.socket) {
      console.log('🔌 Cerrando conexión voluntariamente...');
      // Limpiar todos los event listeners
      this.socket.removeAllListeners();
      this.socket.io.removeAllListeners();
      this.socket.disconnect();
      this.socket = null;
      this.usuarioId = null;
      this.connectionStatus.next(false);
    }
  }

  enviarMensaje(emisorId: number, receptorId: number, contenido: string): Promise<boolean> {
    return new Promise((resolve) => {
      if (!this.socket?.connected) {
        console.error('❌ Error: El socket no está conectado');
        
        // Intentar reconectar antes de enviar
        if (this.usuarioId) {
          console.log('🔄 Intentando reconectar antes de enviar mensaje...');
          this.conectar(this.usuarioId);
          
          // Esperar conexión y reintentar
          const checkConnection = setInterval(() => {
            if (this.socket?.connected) {
              clearInterval(checkConnection);
              this.enviarMensajeConCallback(emisorId, receptorId, contenido, resolve);
            }
          }, 500);
          
          // Timeout después de 5 segundos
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

  private enviarMensajeConCallback(emisorId: number, receptorId: number, contenido: string, resolve: (value: boolean) => void): void {
    this.socket?.emit('enviar_mensaje', {
      emisor_id: emisorId,
      receptor_id: receptorId,
      contenido: contenido,
    }, (ack: any) => {
      if (ack && ack.error) {
        console.error('❌ Error al enviar mensaje:', ack.error);
        resolve(false);
      } else {
        console.log('📨 Mensaje enviado exitosamente:', { emisorId, receptorId, contenido });
        resolve(true);
      }
    });
  }

  onNuevoMensaje(callback: (mensaje: MensajeWebSocket) => void): void {
    if (this.socket) {
      // Remover listener anterior para evitar duplicados
      this.socket.off('nuevo_mensaje');
      
      // Registrar nuevo listener
      this.socket.on('nuevo_mensaje', (mensaje: MensajeWebSocket) => {
        console.log('📩 Mensaje recibido:', mensaje);
        
        // Verificar que el mensaje sea para el usuario actual
        if (this.usuarioId && (mensaje.receptor_id === this.usuarioId || mensaje.emisor_id === this.usuarioId)) {
          callback(mensaje);
        }
      });
    }
  }

  offNuevoMensaje(): void {
    this.socket?.off('nuevo_mensaje');
  }

  isConnected(): boolean {
    return this.socket?.connected || false;
  }

  // Método para verificar y restaurar conexión
  ensureConnection(): void {
    if (!this.socket?.connected && this.usuarioId) {
      console.log('🔄 Restaurando conexión WebSocket...');
      this.conectar(this.usuarioId);
    }
  }
}

export const websocketService = new WebSocketService();
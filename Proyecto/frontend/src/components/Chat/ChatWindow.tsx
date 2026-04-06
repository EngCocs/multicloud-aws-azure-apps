// src/components/Chat/ChatWindow.tsx
import React, { useState, useRef, useEffect } from 'react';
import { X, Send, Minimize2 } from 'lucide-react';
import { websocketService } from '../../services/websocket.service';
import { chatService } from '../../services/chat.service';
import { authService } from '../../services/auth.service';

interface Amigo {
  amigo_id: number;
  amigo_nombre: string;
  amigo_foto: string;
  username: string;
}

interface MensajeUI {
  id: number;
  esPropio: boolean;
  texto: string;
  fecha: string;
}

interface ChatWindowProps {
  amigo: Amigo;
  onCerrar: () => void;
  onMinimizar: () => void;
}

const ChatWindow: React.FC<ChatWindowProps> = ({ amigo, onCerrar, onMinimizar }) => {
  const [mensajes, setMensajes] = useState<MensajeUI[]>([]);
  const [nuevoMensaje, setNuevoMensaje] = useState('');
  const [cargando, setCargando] = useState(true);
  const [usuarioId, setUsuarioId] = useState<number | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const id = authService.getCurrentUserId();
    if (id) {
      setUsuarioId(parseInt(id));
    }
  }, []);

  useEffect(() => {
    if (usuarioId && amigo && amigo.amigo_id) {
      cargarMensajes();
    }
  }, [usuarioId, amigo]);

  useEffect(() => {
    const handleNuevoMensaje = (mensaje: any) => {
      if (usuarioId && amigo && 
          ((mensaje.emisor_id === amigo.amigo_id && mensaje.receptor_id === usuarioId) ||
           (mensaje.emisor_id === usuarioId && mensaje.receptor_id === amigo.amigo_id))) {
        setMensajes(prev => [...prev, {
          id: mensaje.mensaje_id,
          esPropio: mensaje.emisor_id === usuarioId,
          texto: mensaje.contenido,
          fecha: new Date(mensaje.fecha_envio).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }]);
      }
    };

    websocketService.onNuevoMensaje(handleNuevoMensaje);
    
    return () => {
      websocketService.offNuevoMensaje();
    };
  }, [amigo, usuarioId]);

  useEffect(() => {
    scrollToBottom();
  }, [mensajes]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const cargarMensajes = async () => {
    if (!usuarioId || !amigo || !amigo.amigo_id) {
      setCargando(false);
      return;
    }
    
    setCargando(true);
    try {
      const mensajesAPI = await chatService.obtenerMensajes(usuarioId, amigo.amigo_id);
      const mensajesUI: MensajeUI[] = mensajesAPI.map(m => ({
        id: m.mensaje_id,
        esPropio: m.emisor_id === usuarioId,
        texto: m.contenido,
        fecha: new Date(m.fecha_envio).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }));
      setMensajes(mensajesUI);
    } catch (error) {
      console.error('Error cargando mensajes:', error);
    } finally {
      setCargando(false);
    }
  };

  const handleEnviarMensaje = () => {
    if (!nuevoMensaje.trim() || !usuarioId || !amigo || !amigo.amigo_id) return;

    websocketService.enviarMensaje(usuarioId, amigo.amigo_id, nuevoMensaje);

    const nuevoMensajeObj: MensajeUI = {
      id: Date.now(),
      esPropio: true,
      texto: nuevoMensaje,
      fecha: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMensajes(prev => [...prev, nuevoMensajeObj]);
    setNuevoMensaje('');
  };

  return (
    <div className="w-96 h-[500px] bg-gradient-to-b from-black to-red-950/90 rounded-xl border border-red-500/30 shadow-2xl flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b border-red-500/30 bg-red-950/30 rounded-t-xl">
        <div className="flex items-center space-x-2">
          <img
            src={amigo?.amigo_foto || 'https://via.placeholder.com/32'}
            alt={amigo?.amigo_nombre}
            className="w-8 h-8 rounded-full object-cover"
          />
          <div>
            <h3 className="text-white font-semibold text-sm">{amigo?.amigo_nombre || 'Usuario'}</h3>
            <p className="text-gray-400 text-xs">@{amigo?.username || 'username'}</p>
          </div>
        </div>
        <div className="flex items-center space-x-1">
          <button
            onClick={onMinimizar}
            className="text-gray-400 hover:text-white transition p-1"
          >
            <Minimize2 className="w-4 h-4" />
          </button>
          <button
            onClick={onCerrar}
            className="text-gray-400 hover:text-red-400 transition p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Mensajes */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {cargando ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-red-500 mx-auto"></div>
          </div>
        ) : mensajes.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-400 text-sm">No hay mensajes aún</p>
            <p className="text-gray-500 text-xs">¡Envía el primer mensaje!</p>
          </div>
        ) : (
          mensajes.map((mensaje, index) => (
            <div
              key={mensaje.id || index}
              className={`flex ${mensaje.esPropio ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] rounded-lg p-2 ${
                  mensaje.esPropio
                    ? 'bg-gradient-to-r from-red-600 to-orange-600 text-white'
                    : 'bg-black/50 border border-red-500/30 text-gray-300'
                }`}
              >
                <p className="text-sm">{mensaje.texto}</p>
                <p className="text-[10px] mt-1 opacity-70 text-right">{mensaje.fecha}</p>
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-3 border-t border-red-500/30">
        <div className="flex space-x-2">
          <input
            type="text"
            value={nuevoMensaje}
            onChange={(e) => setNuevoMensaje(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleEnviarMensaje()}
            placeholder="Escribe un mensaje..."
            className="flex-1 px-3 py-2 bg-black/50 border border-red-500/30 rounded-lg text-white text-sm placeholder-gray-500 focus:outline-none focus:border-red-500"
          />
          <button
            onClick={handleEnviarMensaje}
            className="bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 text-white p-2 rounded-lg transition"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatWindow;
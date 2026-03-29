// src/pages/Users/Chat.tsx
import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Send, Search, User, MessageCircle } from 'lucide-react';
import MenuUsuario from '../../components/Users/MenuUsuario';

interface Mensaje {
  id: string;
  emisor: string;
  texto: string;
  fecha: Date;
}

interface ChatUsuario {
  id: string;
  nombre: string;
  fotoPerfil: string;
  ultimoMensaje?: string;
  ultimoMensajeFecha?: Date;
}

const Chat: React.FC = () => {
  const navigate = useNavigate();
  const [chatSeleccionado, setChatSeleccionado] = useState<string | null>(null);
  const [busqueda, setBusqueda] = useState('');
  const [nuevoMensaje, setNuevoMensaje] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Datos de ejemplo - Reemplazar con WebSocket real
  const [chats, setChats] = useState<ChatUsuario[]>([
    { id: '1', nombre: 'Carlos López', fotoPerfil: 'https://via.placeholder.com/40', ultimoMensaje: 'Hola, ¿cómo estás?', ultimoMensajeFecha: new Date() },
    { id: '2', nombre: 'María Pérez', fotoPerfil: 'https://via.placeholder.com/40', ultimoMensaje: 'Nos vemos luego', ultimoMensajeFecha: new Date() },
    { id: '3', nombre: 'Pedro Ramírez', fotoPerfil: 'https://via.placeholder.com/40', ultimoMensaje: '¡Qué bien!', ultimoMensajeFecha: new Date() },
  ]);

  const [mensajes, setMensajes] = useState<Record<string, Mensaje[]>>({
    '1': [
      { id: 'm1', emisor: 'Carlos López', texto: 'Hola, ¿cómo estás?', fecha: new Date() },
      { id: 'm2', emisor: 'Tú', texto: 'Todo bien, ¿y tú?', fecha: new Date() },
    ],
    '2': [
      { id: 'm3', emisor: 'María Pérez', texto: 'Nos vemos luego', fecha: new Date() },
    ],
    '3': [
      { id: 'm4', emisor: 'Pedro Ramírez', texto: '¡Qué bien!', fecha: new Date() },
    ],
  });

  useEffect(() => {
    scrollToBottom();
  }, [mensajes, chatSeleccionado]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleLogout = () => {
    navigate('/');
  };

  const handleEnviarMensaje = () => {
    if (!nuevoMensaje.trim() || !chatSeleccionado) return;

    const nuevoMensajeObj: Mensaje = {
      id: Date.now().toString(),
      emisor: 'Tú',
      texto: nuevoMensaje,
      fecha: new Date()
    };

    setMensajes(prev => ({
      ...prev,
      [chatSeleccionado]: [...(prev[chatSeleccionado] || []), nuevoMensajeObj]
    }));

    // Actualizar último mensaje en la lista de chats
    setChats(prev => prev.map(chat => 
      chat.id === chatSeleccionado 
        ? { ...chat, ultimoMensaje: nuevoMensaje, ultimoMensajeFecha: new Date() }
        : chat
    ));

    setNuevoMensaje('');
  };

  const chatsFiltrados = chats.filter(chat =>
    chat.nombre.toLowerCase().includes(busqueda.toLowerCase())
  );

  const chatActual = chats.find(c => c.id === chatSeleccionado);
  const mensajesActuales = chatSeleccionado ? mensajes[chatSeleccionado] || [] : [];

  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-black to-red-950/30">
      <MenuUsuario onLogout={handleLogout} />
      
      <div className="ml-64">
        <div className="h-screen flex">
          {/* Lista de chats */}
          <div className="w-80 border-r border-red-500/30 flex flex-col">
            {/* Header */}
            <div className="p-4 border-b border-red-500/30">
              <h1 className="text-xl font-bold text-white mb-3">Chats</h1>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  placeholder="Buscar amigos..."
                  className="w-full pl-9 pr-3 py-2 bg-black/50 border border-red-500/30 rounded-lg text-white text-sm focus:outline-none focus:border-red-500"
                />
              </div>
            </div>

            {/* Lista */}
            <div className="flex-1 overflow-y-auto">
              {chatsFiltrados.length === 0 ? (
                <div className="text-center py-12">
                  <MessageCircle className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                  <p className="text-gray-400 text-sm">No hay conversaciones</p>
                </div>
              ) : (
                chatsFiltrados.map((chat) => (
                  <button
                    key={chat.id}
                    onClick={() => setChatSeleccionado(chat.id)}
                    className={`w-full p-4 flex items-center space-x-3 transition hover:bg-red-950/20 ${
                      chatSeleccionado === chat.id ? 'bg-red-950/30 border-l-4 border-red-500' : ''
                    }`}
                  >
                    <img src={chat.fotoPerfil} alt={chat.nombre} className="w-12 h-12 rounded-full object-cover" />
                    <div className="flex-1 text-left">
                      <h4 className="text-white font-medium text-sm">{chat.nombre}</h4>
                      {chat.ultimoMensaje && (
                        <p className="text-gray-400 text-xs truncate">{chat.ultimoMensaje}</p>
                      )}
                    </div>
                    {chat.ultimoMensajeFecha && (
                      <span className="text-gray-500 text-[10px]">
                        {new Date(chat.ultimoMensajeFecha).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    )}
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Área de chat */}
          {chatSeleccionado ? (
            <div className="flex-1 flex flex-col">
              {/* Header del chat */}
              <div className="p-4 border-b border-red-500/30 flex items-center space-x-3">
                <img src={chatActual?.fotoPerfil} alt={chatActual?.nombre} className="w-10 h-10 rounded-full object-cover" />
                <h2 className="text-white font-semibold">{chatActual?.nombre}</h2>
              </div>

              {/* Mensajes */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {mensajesActuales.map((mensaje) => (
                  <div
                    key={mensaje.id}
                    className={`flex ${mensaje.emisor === 'Tú' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[70%] rounded-lg p-3 ${
                        mensaje.emisor === 'Tú'
                          ? 'bg-gradient-to-r from-red-600 to-orange-600 text-white'
                          : 'bg-black/50 border border-red-500/30 text-gray-300'
                      }`}
                    >
                      {mensaje.emisor !== 'Tú' && (
                        <p className="text-xs text-red-400 mb-1">{mensaje.emisor}</p>
                      )}
                      <p className="text-sm">{mensaje.texto}</p>
                      <p className="text-[10px] mt-1 opacity-70 text-right">
                        {new Date(mensaje.fecha).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              {/* Input de mensaje */}
              <div className="p-4 border-t border-red-500/30">
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={nuevoMensaje}
                    onChange={(e) => setNuevoMensaje(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleEnviarMensaje()}
                    placeholder="Escribe un mensaje..."
                    className="flex-1 px-4 py-2 bg-black/50 border border-red-500/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-red-500"
                  />
                  <button
                    onClick={handleEnviarMensaje}
                    className="bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 text-white p-2 rounded-lg transition"
                  >
                    <Send className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <MessageCircle className="w-16 h-16 text-gray-600 mx-auto mb-3" />
                <p className="text-gray-400">Selecciona un chat para comenzar a conversar</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Chat;
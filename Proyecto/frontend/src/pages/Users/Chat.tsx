// src/pages/Users/Chat.tsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, UserPlus, MessageCircle, Trash2 } from 'lucide-react';
import MenuUsuario from '../../components/Users/MenuUsuario';
import BuscadorAmigos from '../../components/Chat/BuscadorAmigos';
import ChatWindow from '../../components/Chat/ChatWindow';
import { websocketService } from '../../services/websocket.service';
import { authService } from '../../services/auth.service';

interface Amigo {
  amigo_id: number;
  amigo_nombre: string;
  amigo_foto: string;
  username: string;
  ultimoMensaje?: string;
  ultimoMensajeFecha?: string;
}

interface ChatActivo {
  amigo: Amigo;
  id: number;
  minimizado: boolean;
}

const Chat: React.FC = () => {
  const navigate = useNavigate();
  const [chatsActivos, setChatsActivos] = useState<ChatActivo[]>([]);
  const [historialChats, setHistorialChats] = useState<Amigo[]>([]);
  const [mostrarBuscador, setMostrarBuscador] = useState(false);
  const [usuarioId, setUsuarioId] = useState<number | null>(null);
  const [busquedaHistorial, setBusquedaHistorial] = useState('');

  useEffect(() => {
    const id = authService.getCurrentUserId();
    if (!id) {
      navigate('/login');
      return;
    }
    setUsuarioId(parseInt(id));
    
    const historialGuardado = localStorage.getItem(`chats_historial_${id}`);
    if (historialGuardado) {
      try {
        const historial = JSON.parse(historialGuardado);
        setHistorialChats(historial);
      } catch (e) {
        console.error('Error cargando historial:', e);
      }
    }
    
    websocketService.conectar(parseInt(id));
    
    websocketService.onNuevoMensaje((mensaje) => {
      actualizarHistorialConMensaje(mensaje);
    });
    
    return () => {
      websocketService.desconectar();
    };
  }, []);

  useEffect(() => {
    if (usuarioId && historialChats.length > 0) {
      localStorage.setItem(`chats_historial_${usuarioId}`, JSON.stringify(historialChats));
    }
  }, [historialChats, usuarioId]);

  const actualizarHistorialConMensaje = (mensaje: any) => {
    if (!usuarioId) return;
    
    const amigoId = mensaje.emisor_id === usuarioId ? mensaje.receptor_id : mensaje.emisor_id;
    
    setHistorialChats(prev => {
      const existe = prev.find(a => a.amigo_id === amigoId);
      const nuevoAmigo = {
        amigo_id: amigoId,
        amigo_nombre: `Usuario ${amigoId}`,
        amigo_foto: 'https://via.placeholder.com/40',
        username: `user${amigoId}`,
        ultimoMensaje: mensaje.contenido,
        ultimoMensajeFecha: new Date().toISOString()
      };
      
      if (existe) {
        return prev.map(a => 
          a.amigo_id === amigoId 
            ? { ...a, ultimoMensaje: mensaje.contenido, ultimoMensajeFecha: new Date().toISOString() }
            : a
        );
      } else {
        return [nuevoAmigo, ...prev];
      }
    });
  };

  const handleAbrirChat = (amigo: Amigo) => {
    const existe = chatsActivos.find(chat => chat.amigo.amigo_id === amigo.amigo_id);
    if (!existe) {
      setChatsActivos(prev => [...prev, { amigo, id: Date.now(), minimizado: false }]);
    } else {
      setChatsActivos(prev => prev.map(chat => 
        chat.amigo.amigo_id === amigo.amigo_id 
          ? { ...chat, minimizado: false }
          : chat
      ));
    }
    
    setHistorialChats(prev => {
      const existe = prev.find(a => a.amigo_id === amigo.amigo_id);
      if (!existe) {
        return [amigo, ...prev];
      }
      return prev;
    });
    
    setMostrarBuscador(false);
  };

  const handleCerrarChat = (chatId: number) => {
    setChatsActivos(prev => prev.filter(chat => chat.id !== chatId));
  };

  const handleMinimizarChat = (chatId: number) => {
    setChatsActivos(prev => prev.map(chat => 
      chat.id === chatId ? { ...chat, minimizado: true } : chat
    ));
  };

  const handleRestaurarChat = (amigo: Amigo) => {
    setChatsActivos(prev => [...prev, { amigo, id: Date.now(), minimizado: false }]);
  };

  const handleEliminarHistorial = (amigoId: number) => {
    setHistorialChats(prev => prev.filter(a => a.amigo_id !== amigoId));
    setChatsActivos(prev => prev.filter(chat => chat.amigo.amigo_id !== amigoId));
  };

  const handleLogout = () => {
    authService.logout();
    navigate('/');
  };

  const historialFiltrado = historialChats.filter(amigo =>
    amigo.amigo_nombre.toLowerCase().includes(busquedaHistorial.toLowerCase()) ||
    amigo.username.toLowerCase().includes(busquedaHistorial.toLowerCase())
  );

  const chatsActivosVisibles = chatsActivos.filter(chat => !chat.minimizado);
  const chatsMinimizados = chatsActivos.filter(chat => chat.minimizado);

  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-black to-red-950/30">
      <MenuUsuario onLogout={handleLogout} />
      
      <div className="ml-64">
        <div className="container mx-auto px-6 py-8">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-white">Chats</h1>
              <p className="text-gray-400 text-sm">Conecta con tus amigos en tiempo real</p>
            </div>
            <button
              onClick={() => setMostrarBuscador(true)}
              className="flex items-center space-x-2 bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 text-white px-4 py-2 rounded-lg transition"
            >
              <UserPlus className="w-5 h-5" />
              <span>Nueva conversación</span>
            </button>
          </div>

          {/* Buscador de historial */}
          <div className="relative mb-6">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={busquedaHistorial}
              onChange={(e) => setBusquedaHistorial(e.target.value)}
              placeholder="Buscar en el historial de chats..."
              className="w-full pl-10 pr-3 py-2 bg-black/50 border border-red-500/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-red-500"
            />
          </div>

          {/* Lista de chats del historial */}
          <div className="mb-8">
            <h2 className="text-lg font-semibold text-white mb-4">Conversaciones recientes</h2>
            <div className="space-y-2">
              {historialFiltrado.length === 0 ? (
                <div className="text-center py-8 bg-black/20 rounded-lg">
                  <MessageCircle className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                  <p className="text-gray-400">No hay conversaciones recientes</p>
                  <button
                    onClick={() => setMostrarBuscador(true)}
                    className="mt-4 text-red-400 hover:text-red-300 text-sm"
                  >
                    Iniciar nueva conversación
                  </button>
                </div>
              ) : (
                historialFiltrado.map((amigo) => (
                  <div
                    key={amigo.amigo_id}
                    className="bg-black/40 backdrop-blur-sm border border-red-500/20 rounded-lg p-3 flex items-center justify-between hover:bg-red-950/20 transition cursor-pointer"
                    onClick={() => handleRestaurarChat(amigo)}
                  >
                    <div className="flex items-center space-x-3">
                      <img
                        src={amigo.amigo_foto || 'https://via.placeholder.com/40'}
                        alt={amigo.amigo_nombre}
                        className="w-10 h-10 rounded-full object-cover"
                      />
                      <div>
                        <h4 className="text-white font-medium text-sm">{amigo.amigo_nombre}</h4>
                        <p className="text-gray-500 text-xs">@{amigo.username}</p>
                        {amigo.ultimoMensaje && (
                          <p className="text-gray-400 text-xs truncate max-w-[200px]">
                            {amigo.ultimoMensaje}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      {amigo.ultimoMensajeFecha && (
                        <span className="text-gray-500 text-[10px]">
                          {new Date(amigo.ultimoMensajeFecha).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      )}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEliminarHistorial(amigo.amigo_id);
                        }}
                        className="text-gray-500 hover:text-red-400 transition p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Chats minimizados (barra inferior) */}
          {chatsMinimizados.length > 0 && (
            <div className="fixed bottom-0 right-4 flex space-x-2 z-50">
              {chatsMinimizados.map((chat) => (
                <div
                  key={chat.id}
                  onClick={() => handleRestaurarChat(chat.amigo)}
                  className="bg-gradient-to-r from-red-600 to-orange-600 rounded-t-lg cursor-pointer shadow-xl"
                >
                  <div className="flex items-center space-x-2 px-3 py-2">
                    <img
                      src={chat.amigo.amigo_foto || 'https://via.placeholder.com/32'}
                      alt={chat.amigo.amigo_nombre}
                      className="w-6 h-6 rounded-full"
                    />
                    <span className="text-white text-sm font-medium">{chat.amigo.amigo_nombre}</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Ventanas de chat activas */}
          <div className="fixed bottom-4 right-4 flex flex-col-reverse items-end gap-4 z-40">
            {chatsActivosVisibles.map((chat) => (
              <ChatWindow
                key={chat.id}
                amigo={chat.amigo}
                onCerrar={() => handleCerrarChat(chat.id)}
                onMinimizar={() => handleMinimizarChat(chat.id)}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Modal de búsqueda de amigos */}
      {mostrarBuscador && (
        <BuscadorAmigos
          onSeleccionarAmigo={handleAbrirChat}
          onCerrar={() => setMostrarBuscador(false)}
        />
      )}
    </div>
  );
};

export default Chat;
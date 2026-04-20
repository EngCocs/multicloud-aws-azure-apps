// src/pages/Users/Principal.tsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { PlusCircle, Sparkles, Bot, X, Send } from 'lucide-react';
import MenuUsuario from '../../components/Users/MenuUsuario';
import PublicacionCard from '../../components/Users/PublicacionCard';
import FiltrosPublicaciones from '../../components/Users/FiltrosPublicaciones';
import ModalCrearPublicacion from '../../components/Users/ModalCrearPublicacion';
import publicacionesService from '../../services/publicaciones';
import type { Publicacion } from '../../services/publicaciones';
import { authService } from '../../services/auth.service';
import uploadService from '../../services/upload.service';
import { lexService } from '../../services/lex.service';

const Principal: React.FC = () => {
  const navigate = useNavigate();
  const [showModal, setShowModal] = useState(false);
  const [showChatbot, setShowChatbot] = useState(false);
  const [filtroSeleccionado, setFiltroSeleccionado] = useState('Todos');
  const [mensajeChatbot, setMensajeChatbot] = useState('');
  const [enviandoChatbot, setEnviandoChatbot] = useState(false);
  const [conversacion, setConversacion] = useState<{ tipo: 'user' | 'bot'; mensaje: string }[]>([
    { tipo: 'bot', mensaje: '¡Hola! Soy el asistente virtual de la Facultad de Ingeniería. ¿En qué puedo ayudarte?' }
  ]);

  // Estados para datos reales
  const [publicaciones, setPublicaciones] = useState<Publicacion[]>([]);
  const [cargando, setCargando] = useState(true);
  const [usuarioActual, setUsuarioActual] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  // Obtener usuario actual del authService
  useEffect(() => {
    const userId = authService.getCurrentUserId();
    const username = authService.getCurrentUsername();
    
    if (userId) {
      setUsuarioActual({
        usuario_id: parseInt(userId),
        username: username
      });
    } else {
      navigate('/login');
    }
  }, [navigate]);

  // Cargar publicaciones al iniciar
  useEffect(() => {
    if (usuarioActual?.usuario_id) {
      cargarPublicaciones();
    }
  }, [usuarioActual]);

  // Cargar publicaciones del feed (propias + de amigos)
  const cargarPublicaciones = async () => {
    if (!usuarioActual?.usuario_id) return;
    
    setCargando(true);
    setError(null);
    try {
      // Usar obtenerFeed en lugar de obtenerPublicaciones
      const data = await publicacionesService.obtenerFeed(usuarioActual.usuario_id);
      
      // Si no hay datos o es un array vacío
      if (!data || data.length === 0) {
        setPublicaciones([]);
        setCargando(false);
        return;
      }
      
      setPublicaciones(data);
    } catch (err: any) {
      console.error('Error cargando publicaciones:', err);
      setError(err.message || 'Error al cargar las publicaciones');
    } finally {
      setCargando(false);
    }
  };

  // Función para subir imagen a AWS
  const subirImagen = async (imagen: File): Promise<string> => {
    try {
      // Usar AWS para subir la imagen (tipo 'publicacion')
      const url = await uploadService.subirImagen(imagen, 'publicacion');
      console.log('Imagen subida a AWS:', url);
      return url;
    } catch (error) {
      console.error('Error subiendo imagen a AWS:', error);
      throw new Error('No se pudo subir la imagen');
    }
  };

  const fileToBase64 = async (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        const base64 = result?.split(',')[1];
        if (!base64) {
          reject(new Error('No se pudo convertir la imagen a base64'));
          return;
        }
        resolve(base64);
      };
      reader.onerror = () => reject(new Error('Error leyendo la imagen'));
      reader.readAsDataURL(file);
    });
  };

  const handleCrearPublicacion = async (imagen: File, descripcion: string, etiquetas: string[]) => {
    if (!usuarioActual?.usuario_id) return;

    try {
      const imagenBase64 = await fileToBase64(imagen);
      const imagenUrl = await subirImagen(imagen);
      
      await publicacionesService.crearPublicacion({
        usuario_id: usuarioActual.usuario_id,
        imagen_url: imagenUrl,
        descripcion: descripcion,
        etiquetas: etiquetas,
        imagen_base64: imagenBase64,
      });
      
      await cargarPublicaciones();
      setShowModal(false);
    } catch (error) {
      console.error('Error creando publicación:', error);
      alert('Error al crear la publicación');
    }
  };

  const handleLike = async (publicacionId: string) => {
    console.log('Like en publicación:', publicacionId);
  };

const handleComment = async (publicacionId: string, texto: string) => {
  console.log('publicacionId recibido:', publicacionId);
  console.log('texto recibido:', texto);
  
  if (!usuarioActual?.usuario_id) return;
  
  try {
    await publicacionesService.agregarComentario(parseInt(publicacionId), {
      usuario_id: usuarioActual.usuario_id,
      contenido: texto
    });
    
    await cargarPublicaciones();
  } catch (error) {
    console.error('Error agregando comentario:', error);
    alert('Error al agregar comentario');
  }
};

  const handleTranslate = (texto: string, idioma: string) => {
    console.log('Traducir:', texto, 'a', idioma);
  };

  const handleFiltrarPorEtiqueta = async (etiqueta: string) => {
    setFiltroSeleccionado(etiqueta);
    
    if (etiqueta === 'Todos') {
      await cargarPublicaciones();
    } else {
      setCargando(true);
      try {
        const filtradas = await publicacionesService.filtrarPublicacionesPorEtiqueta(etiqueta);
        setPublicaciones(filtradas);
      } catch (error) {
        console.error('Error filtrando:', error);
      } finally {
        setCargando(false);
      }
    }
  };

  const todasEtiquetas = Array.from(
    new Set(publicaciones.flatMap(p => p.etiquetas || []))
  );

  const handleLogout = () => {
    authService.logout();
    navigate('/');
  };

  const handleEnviarMensaje = async (texto?: string) => {
    const contenido = (texto ?? mensajeChatbot).trim();
    if (!contenido || !usuarioActual?.usuario_id || enviandoChatbot) return;

    setConversacion(prev => [...prev, { tipo: 'user', mensaje: contenido }]);
    setMensajeChatbot('');
    setEnviandoChatbot(true);

    try {
      const respuesta = await lexService.enviarMensaje({
        message: contenido,
        session_id: `user-${usuarioActual.usuario_id}`
      });

      setConversacion(prev => [
        ...prev,
        { tipo: 'bot', mensaje: respuesta.message || 'No recibí respuesta de Lex.' }
      ]);
    } catch (err: any) {
      setConversacion(prev => [
        ...prev,
        {
          tipo: 'bot',
          mensaje: err?.message || 'No pude conectarme al asistente virtual. Intenta de nuevo.'
        }
      ]);
    } finally {
      setEnviandoChatbot(false);
    }
  };

  const handleEnviarPreguntaRapida = (pregunta: string) => {
    handleEnviarMensaje(pregunta);
  };

  if (cargando && publicaciones.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-black via-black to-red-950/30 flex items-center justify-center">
        <div className="text-white text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-500 mx-auto mb-4"></div>
          <p>Cargando publicaciones...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-black to-red-950/30">
      <MenuUsuario onLogout={handleLogout} />
      
      <div className="ml-64">
        <div className="container mx-auto px-6 py-8">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-white">Inicio</h1>
              <p className="text-gray-400 text-sm">Publicaciones de tus amigos</p>
            </div>
            
            <div className="flex space-x-3">
              <button
                onClick={() => setShowChatbot(true)}
                className="flex items-center space-x-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-4 py-2 rounded-lg transition shadow-lg shadow-purple-600/30"
              >
                <Bot className="w-5 h-5" />
                  <span>Asistente Virtual</span>
              </button>
              
              <button
                onClick={() => setShowModal(true)}
                className="flex items-center space-x-2 bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 text-white px-4 py-2 rounded-lg transition"
              >
                <PlusCircle className="w-5 h-5" />
                <span>Crear publicación</span>
              </button>
            </div>
          </div>

          {/* Filtros */}
          {todasEtiquetas.length > 0 && (
            <FiltrosPublicaciones
              etiquetas={todasEtiquetas}
              filtroSeleccionado={filtroSeleccionado}
              onFiltroChange={handleFiltrarPorEtiqueta}
            />
          )}

          {/* Error */}
          {error && (
            <div className="bg-red-500/10 border border-red-500/50 rounded-lg p-4 mb-6">
              <p className="text-red-400">{error}</p>
              <button 
                onClick={cargarPublicaciones}
                className="mt-2 text-red-400 hover:text-red-300 text-sm"
              >
                Intentar nuevamente
              </button>
            </div>
          )}

          {/* Publicaciones */}
          <div className="space-y-6">
            {publicaciones.length === 0 && !cargando ? (
              <div className="text-center py-12">
                <Sparkles className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                <p className="text-gray-400">No hay publicaciones para mostrar</p>
                <button
                  onClick={() => setShowModal(true)}
                  className="mt-4 text-red-400 hover:text-red-300"
                >
                  ¡Sé el primero en publicar!
                </button>
              </div>
            ) : (
              publicaciones.map((publicacion) => (
                <PublicacionCard
                  key={publicacion.publicacion_id}
                  id={publicacion.publicacion_id.toString()}
                  usuario={publicacion.usuario_nombre || `Usuario ${publicacion.usuario_id}`}
                  fotoPerfil={publicacion.usuario_foto || 'https://via.placeholder.com/40'}
                  imagen={publicacion.imagen_url}
                  descripcion={publicacion.descripcion || ''}
                  fecha={publicacion.fecha_publicacion}
                  etiquetas={publicacion.etiquetas || []}
                  comentarios={(publicacion.comentarios || []).map(c => ({
                    id: c.comentario_id.toString(),
                    usuario: c.usuario_nombre || `Usuario ${c.usuario_id}`,
                    texto: c.contenido,
                    fecha: c.fecha_comentario
                  }))}
                  onLike={() => handleLike(publicacion.publicacion_id.toString())}
                 onComment={(id, texto) => handleComment(id, texto)}
                  onTranslate={handleTranslate}
                />
              ))
            )}
          </div>
        </div>
      </div>

      {/* Modal de Chatbot */}
      {showChatbot && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-gradient-to-br from-black to-purple-950/50 rounded-xl border border-purple-500/30 w-full max-w-md max-h-[600px] flex flex-col">
            <div className="flex items-center justify-between p-4 border-b border-purple-500/30">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-gradient-to-br from-purple-600 to-pink-600 rounded-lg flex items-center justify-center">
                  <Bot className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="text-white font-semibold">Asistente Virtual</h3>
                  <p className="text-gray-400 text-xs">Facultad de Ingeniería</p>
                </div>
              </div>
              <button onClick={() => setShowChatbot(false)} className="text-gray-400 hover:text-red-400 transition">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {conversacion.map((msg, index) => (
                <div key={index} className={`flex ${msg.tipo === 'user' ? 'justify-end' : 'justify-start'}`}>
                  {msg.tipo === 'bot' && (
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center mr-2 flex-shrink-0">
                      <Bot className="w-4 h-4 text-white" />
                    </div>
                  )}
                  <div className={`max-w-[80%] rounded-lg p-3 ${
                    msg.tipo === 'user'
                      ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white'
                      : 'bg-black/50 border border-purple-500/30 text-gray-300'
                  }`}>
                    <p className="text-sm">{msg.mensaje}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="px-4 py-2 border-t border-purple-500/30">
              <p className="text-xs text-gray-400 mb-2">Preguntas frecuentes:</p>
              <div className="flex flex-wrap gap-2">
                <button onClick={() => handleEnviarPreguntaRapida('¿Cuál es el horario de atención?')} className="text-xs bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 px-2 py-1 rounded-full transition">Horario</button>
                <button onClick={() => handleEnviarPreguntaRapida('¿Dónde está ubicada la facultad?')} className="text-xs bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 px-2 py-1 rounded-full transition">Ubicación</button>
                <button onClick={() => handleEnviarPreguntaRapida('¿Cómo obtengo acceso a la página de ingeniería?')} className="text-xs bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 px-2 py-1 rounded-full transition">Acceso</button>
                <button onClick={() => handleEnviarPreguntaRapida('¿Cómo puedo recuperar la clave de mi usuario de ingeniería?')} className="text-xs bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 px-2 py-1 rounded-full transition">Recuperar</button>
                <button onClick={() => handleEnviarPreguntaRapida('¿Cómo me asigno cursos si soy de primer ingreso?')} className="text-xs bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 px-2 py-1 rounded-full transition">Primer Ingreso</button>
              </div>
            </div>

            <div className="p-4 border-t border-purple-500/30">
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={mensajeChatbot}
                  onChange={(e) => setMensajeChatbot(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleEnviarMensaje()}
                  placeholder="Escribe tu pregunta..."
                  className="flex-1 px-4 py-2 bg-black/50 border border-purple-500/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-purple-500"
                />
                <button onClick={() => handleEnviarMensaje()} disabled={enviandoChatbot} className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 disabled:opacity-60 text-white p-2 rounded-lg transition">
                  <Send className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal para crear publicación */}
      <ModalCrearPublicacion
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onCreate={handleCrearPublicacion}
      />
    </div>
  );
};

export default Principal;
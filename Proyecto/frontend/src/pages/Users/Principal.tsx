// src/pages/Users/Principal.tsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PlusCircle, Sparkles, Bot, X, Send } from 'lucide-react';
import MenuUsuario from '../../components/Users/MenuUsuario';
import PublicacionCard from '../../components/Users/PublicacionCard';
import FiltrosPublicaciones from '../../components/Users/FiltrosPublicaciones';
import ModalCrearPublicacion from '../../components/Users/ModalCrearPublicacion';

interface Publicacion {
  id: string;
  usuario: string;
  fotoPerfil: string;
  imagen: string;
  descripcion: string;
  fecha: string;
  etiquetas: string[];
  comentarios: Comentario[];
}

interface Comentario {
  id: string;
  usuario: string;
  texto: string;
  fecha: string;
}

const Principal: React.FC = () => {
  const navigate = useNavigate();
  const [showModal, setShowModal] = useState(false);
  const [showChatbot, setShowChatbot] = useState(false);
  const [filtroSeleccionado, setFiltroSeleccionado] = useState('Todos');
  const [mensajeChatbot, setMensajeChatbot] = useState('');
  const [conversacion, setConversacion] = useState<{ tipo: 'user' | 'bot'; mensaje: string }[]>([
    { tipo: 'bot', mensaje: '¡Hola! Soy el asistente virtual de la Facultad de Ingeniería. ¿En qué puedo ayudarte?' }
  ]);

  // Datos de ejemplo - Reemplazar con datos reales de la API
  const [publicaciones, setPublicaciones] = useState<Publicacion[]>([
    {
      id: '1',
      usuario: 'Ana García',
      fotoPerfil: 'https://via.placeholder.com/40',
      imagen: 'https://via.placeholder.com/600x400',
      descripcion: '¡Hermoso día para programar! ☀️',
      fecha: new Date().toISOString(),
      etiquetas: ['programacion', 'desarrollo', 'tecnologia'],
      comentarios: [
        {
          id: 'c1',
          usuario: 'Carlos López',
          texto: '¡Qué buena vibra!',
          fecha: new Date().toISOString()
        }
      ]
    },
    {
      id: '2',
      usuario: 'María Pérez',
      fotoPerfil: 'https://via.placeholder.com/40',
      imagen: 'https://via.placeholder.com/600x400',
      descripcion: 'Nuevo proyecto en AWS',
      fecha: new Date().toISOString(),
      etiquetas: ['aws', 'cloud', 'tecnologia'],
      comentarios: []
    }
  ]);

  // Preguntas frecuentes para el chatbot
  const preguntasFrecuentes = [
    { pregunta: '¿Cuál es el horario de atención?', respuesta: 'La facultad atiende de lunes a viernes de 8:00 a 18:00 horas.' },
    { pregunta: '¿Dónde está ubicada la facultad?', respuesta: 'La Facultad de Ingeniería está ubicada en la zona 12, Ciudad Universitaria.' },
    { pregunta: '¿Cómo solicito un curso?', respuesta: 'Debes ingresar al sistema de registro académico con tu carnet y contraseña.' },
    { pregunta: '¿Cuándo son las inscripciones?', respuesta: 'Las inscripciones son en enero y julio de cada año.' },
    { pregunta: '¿Dónde puedo ver mi pensum?', respuesta: 'Puedes consultar el pensum en la página web de la facultad.' },
  ];

  const handleEnviarMensaje = () => {
    if (!mensajeChatbot.trim()) return;

    // Agregar mensaje del usuario
    setConversacion(prev => [...prev, { tipo: 'user', mensaje: mensajeChatbot }]);

    // Simular respuesta del bot (esto luego se conectará con Lex)
    setTimeout(() => {
      let respuesta = 'Lo siento, no tengo información sobre eso. ¿Podrías preguntar algo relacionado con la facultad?';
      
      // Buscar respuesta en preguntas frecuentes
      const preguntaLower = mensajeChatbot.toLowerCase();
      for (const item of preguntasFrecuentes) {
        if (preguntaLower.includes(item.pregunta.toLowerCase().replace('¿', '').replace('?', ''))) {
          respuesta = item.respuesta;
          break;
        }
      }

      // Respuestas adicionales por palabras clave
      if (preguntaLower.includes('horario') || preguntaLower.includes('horarios')) {
        respuesta = 'El horario de atención de la facultad es de lunes a viernes de 8:00 a 18:00 horas.';
      } else if (preguntaLower.includes('ubicación') || preguntaLower.includes('donde queda')) {
        respuesta = 'La Facultad de Ingeniería está ubicada en la zona 12, Ciudad Universitaria, edificio T-4.';
      } else if (preguntaLower.includes('dpi') || preguntaLower.includes('carnet')) {
        respuesta = 'Para trámites académicos necesitas presentar tu carnet de estudiante o DPI vigente.';
      } else if (preguntaLower.includes('pensum') || preguntaLower.includes('materias')) {
        respuesta = 'El pensum de cada carrera está disponible en: ingenieria.usac.edu.gt/pensum';
      } else if (preguntaLower.includes('beca') || preguntaLower.includes('becas')) {
        respuesta = 'Las becas se gestionan en el Departamento de Bienestar Estudiantil, edificio T-8.';
      } else if (preguntaLower.includes('laboratorio') || preguntaLower.includes('lab')) {
        respuesta = 'Los laboratorios están abiertos de 7:00 a 20:00 horas. Debes reservar con anticipación.';
      } else if (preguntaLower.includes('catedrático') || preguntaLower.includes('profesor')) {
        respuesta = 'Los horarios de consulta con catedráticos se publican en la cartelera de cada departamento.';
      }

      setConversacion(prev => [...prev, { tipo: 'bot', mensaje: respuesta }]);
    }, 500);

    setMensajeChatbot('');
  };

  const handleEnviarPreguntaRapida = (pregunta: string) => {
    setMensajeChatbot(pregunta);
    setTimeout(() => handleEnviarMensaje(), 100);
  };

  // Obtener todas las etiquetas únicas
  const todasEtiquetas = Array.from(
    new Set(publicaciones.flatMap(p => p.etiquetas))
  );

  // Filtrar publicaciones por etiqueta
  const publicacionesFiltradas = filtroSeleccionado === 'Todos'
    ? publicaciones
    : publicaciones.filter(p => p.etiquetas.includes(filtroSeleccionado));

  const handleLogout = () => {
    navigate('/');
  };

  const handleLike = (id: string) => {
    console.log('Like en publicación:', id);
  };

  const handleComment = (id: string, texto: string) => {
    console.log('Comentario en publicación:', id, texto);
  };

  const handleTranslate = (texto: string, idioma: string) => {
    console.log('Traducir:', texto, 'a', idioma);
  };

  const handleCreatePublicacion = (imagen: File, descripcion: string) => {
    console.log('Nueva publicación:', imagen, descripcion);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-black to-red-950/30">
      <MenuUsuario onLogout={handleLogout} />
      
      {/* Contenido principal */}
      <div className="ml-64">
        <div className="container mx-auto px-6 py-8">
          {/* Header con botón de Lex */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-white">Inicio</h1>
              <p className="text-gray-400 text-sm">Publicaciones de tus amigos</p>
            </div>
            
            <div className="flex space-x-3">
              {/* Botón de Amazon Lex */}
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
          <FiltrosPublicaciones
            etiquetas={todasEtiquetas}
            filtroSeleccionado={filtroSeleccionado}
            onFiltroChange={setFiltroSeleccionado}
          />

          {/* Publicaciones */}
          <div className="space-y-6">
            {publicacionesFiltradas.length === 0 ? (
              <div className="text-center py-12">
                <Sparkles className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                <p className="text-gray-400">No hay publicaciones con esta etiqueta</p>
              </div>
            ) : (
              publicacionesFiltradas.map((publicacion) => (
                <PublicacionCard
                  key={publicacion.id}
                  id={publicacion.id}
                  usuario={publicacion.usuario}
                  fotoPerfil={publicacion.fotoPerfil}
                  imagen={publicacion.imagen}
                  descripcion={publicacion.descripcion}
                  fecha={publicacion.fecha}
                  etiquetas={publicacion.etiquetas}
                  comentarios={publicacion.comentarios}
                  onLike={handleLike}
                  onComment={handleComment}
                  onTranslate={handleTranslate}
                />
              ))
            )}
          </div>
        </div>
      </div>

      {/* Modal de Amazon Lex - Chatbot */}
      {showChatbot && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-gradient-to-br from-black to-purple-950/50 rounded-xl border border-purple-500/30 w-full max-w-md max-h-[600px] flex flex-col">
            {/* Header */}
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
              <button
                onClick={() => setShowChatbot(false)}
                className="text-gray-400 hover:text-red-400 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Área de mensajes */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {conversacion.map((msg, index) => (
                <div
                  key={index}
                  className={`flex ${msg.tipo === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {msg.tipo === 'bot' && (
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center mr-2 flex-shrink-0">
                      <Bot className="w-4 h-4 text-white" />
                    </div>
                  )}
                  <div
                    className={`max-w-[80%] rounded-lg p-3 ${
                      msg.tipo === 'user'
                        ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white'
                        : 'bg-black/50 border border-purple-500/30 text-gray-300'
                    }`}
                  >
                    <p className="text-sm">{msg.mensaje}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Preguntas rápidas */}
            <div className="px-4 py-2 border-t border-purple-500/30">
              <p className="text-xs text-gray-400 mb-2">Preguntas frecuentes:</p>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => handleEnviarPreguntaRapida('¿Cuál es el horario de atención?')}
                  className="text-xs bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 px-2 py-1 rounded-full transition"
                >
                  Horario
                </button>
                <button
                  onClick={() => handleEnviarPreguntaRapida('¿Dónde está ubicada la facultad?')}
                  className="text-xs bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 px-2 py-1 rounded-full transition"
                >
                  Ubicación
                </button>
                <button
                  onClick={() => handleEnviarPreguntaRapida('¿Cómo solicito un curso?')}
                  className="text-xs bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 px-2 py-1 rounded-full transition"
                >
                  Inscripciones
                </button>
                <button
                  onClick={() => handleEnviarPreguntaRapida('¿Dónde puedo ver mi pensum?')}
                  className="text-xs bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 px-2 py-1 rounded-full transition"
                >
                  Pensum
                </button>
                <button
                  onClick={() => handleEnviarPreguntaRapida('¿Hay becas disponibles?')}
                  className="text-xs bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 px-2 py-1 rounded-full transition"
                >
                  Becas
                </button>
              </div>
            </div>

            {/* Input de mensaje */}
            <div className="p-4 border-t border-purple-500/30">
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={mensajeChatbot}
                  onChange={(e) => setMensajeChatbot(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleEnviarMensaje()}
                  placeholder="Escribe tu pregunta..."
                  className="flex-1 px-4 py-2 bg-black/50 border border-purple-500/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-purple-500"
                />
                <button
                  onClick={handleEnviarMensaje}
                  className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white p-2 rounded-lg transition"
                >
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
        onCreate={handleCreatePublicacion}
      />
    </div>
  );
};

export default Principal;
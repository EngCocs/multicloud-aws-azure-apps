// src/components/Users/PublicacionCard.tsx
import React, { useState } from 'react';
import { Heart, MessageCircle, Globe, ThumbsUp, ThumbsDown, Languages } from 'lucide-react';

interface Comentario {
  id: string;
  usuario: string;
  texto: string;
  fecha: string;
}

interface PublicacionCardProps {
  id: string;
  usuario: string;
  fotoPerfil: string;
  imagen: string;
  descripcion: string;
  fecha: string;
  etiquetas: string[];
  comentarios: Comentario[];
  onLike: (id: string) => void;
  onComment: (id: string, comentario: string) => void;
  onTranslate: (texto: string, idioma: string) => void;
}

const PublicacionCard: React.FC<PublicacionCardProps> = ({
  id,
  usuario,
  fotoPerfil,
  imagen,
  descripcion,
  fecha,
  etiquetas,
  comentarios,
  onLike,
  onComment,
  onTranslate
}) => {
  const [liked, setLiked] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [nuevoComentario, setNuevoComentario] = useState('');
  const [showTranslate, setShowTranslate] = useState(false);
  const [descripcionTraducida, setDescripcionTraducida] = useState('');
  const [idiomaSeleccionado, setIdiomaSeleccionado] = useState('');

  const idiomas = [
    { codigo: 'en', nombre: 'Inglés' },
    { codigo: 'fr', nombre: 'Francés' },
    { codigo: 'pt', nombre: 'Portugués' }
  ];

  const handleLike = () => {
    setLiked(!liked);
    onLike(id);
  };

  const handleComment = () => {
    if (nuevoComentario.trim()) {
      onComment(id, nuevoComentario);
      setNuevoComentario('');
    }
  };

  const handleTranslate = () => {
    if (idiomaSeleccionado) {
      onTranslate(descripcion, idiomaSeleccionado);
      setShowTranslate(false);
    }
  };

  return (
    <div className="bg-black/40 backdrop-blur-sm border border-red-500/20 rounded-xl overflow-hidden hover:border-red-500/50 transition">
      {/* Header */}
      <div className="flex items-center space-x-3 p-4 border-b border-red-500/20">
        <img
          src={fotoPerfil}
          alt={usuario}
          className="w-10 h-10 rounded-full object-cover border border-red-500/30"
        />
        <div>
          <h4 className="text-white font-semibold text-sm">{usuario}</h4>
          <p className="text-gray-500 text-xs">{new Date(fecha).toLocaleDateString()}</p>
        </div>
      </div>

      {/* Imagen */}
      <div className="relative">
        <img src={imagen} alt="Publicación" className="w-full object-cover max-h-96" />
        
        {/* Etiquetas */}
        <div className="absolute bottom-2 left-2 flex gap-1">
          {etiquetas.slice(0, 3).map((tag, index) => (
            <span key={index} className="bg-black/70 text-red-400 text-xs px-2 py-1 rounded-full">
              #{tag}
            </span>
          ))}
        </div>
      </div>

      {/* Descripción */}
      <div className="p-4 border-b border-red-500/20">
        <div className="flex justify-between items-start">
          <p className="text-gray-300 text-sm">{descripcionTraducida || descripcion}</p>
          <div className="relative">
            <button
              onClick={() => setShowTranslate(!showTranslate)}
              className="text-red-400 hover:text-red-300 transition p-1"
              title="Traducir"
            >
              <Languages className="w-4 h-4" />
            </button>
            
            {showTranslate && (
              <div className="absolute right-0 mt-2 bg-black/90 border border-red-500/30 rounded-lg p-3 z-10 w-48">
                <select
                  value={idiomaSeleccionado}
                  onChange={(e) => setIdiomaSeleccionado(e.target.value)}
                  className="w-full bg-black/50 border border-red-500/30 rounded-lg text-white text-sm p-2 mb-2"
                >
                  <option value="">Seleccionar idioma</option>
                  {idiomas.map(idioma => (
                    <option key={idioma.codigo} value={idioma.codigo}>{idioma.nombre}</option>
                  ))}
                </select>
                <button
                  onClick={handleTranslate}
                  className="w-full bg-gradient-to-r from-red-600 to-orange-600 text-white text-xs py-1 rounded-lg"
                >
                  Traducir
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Acciones */}
      <div className="flex items-center justify-between p-4 border-b border-red-500/20">
        <div className="flex space-x-4">
          <button
            onClick={handleLike}
            className={`flex items-center space-x-1 transition ${liked ? 'text-red-500' : 'text-gray-400 hover:text-red-400'}`}
          >
            <Heart className="w-5 h-5" fill={liked ? 'currentColor' : 'none'} />
            <span className="text-xs">Me gusta</span>
          </button>
          <button
            onClick={() => setShowComments(!showComments)}
            className="flex items-center space-x-1 text-gray-400 hover:text-red-400 transition"
          >
            <MessageCircle className="w-5 h-5" />
            <span className="text-xs">{comentarios.length} comentarios</span>
          </button>
        </div>
      </div>

      {/* Comentarios */}
      {showComments && (
        <div className="p-4 space-y-3">
          {comentarios.map((comentario) => (
            <div key={comentario.id} className="flex space-x-2">
              <div className="flex-1 bg-black/30 rounded-lg p-2">
                <div className="flex justify-between items-start">
                  <span className="text-red-400 text-xs font-semibold">{comentario.usuario}</span>
                  <span className="text-gray-500 text-[10px]">{new Date(comentario.fecha).toLocaleDateString()}</span>
                </div>
                <p className="text-gray-300 text-xs mt-1">{comentario.texto}</p>
              </div>
            </div>
          ))}
          
          {/* Nuevo comentario */}
          <div className="flex space-x-2 mt-2">
            <input
              type="text"
              value={nuevoComentario}
              onChange={(e) => setNuevoComentario(e.target.value)}
              placeholder="Escribe un comentario..."
              className="flex-1 bg-black/50 border border-red-500/30 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-red-500"
            />
            <button
              onClick={handleComment}
              className="bg-gradient-to-r from-red-600 to-orange-600 text-white px-3 py-2 rounded-lg text-sm"
            >
              Enviar
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default PublicacionCard;
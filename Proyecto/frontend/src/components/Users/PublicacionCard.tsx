// src/components/Users/PublicacionCard.tsx
import React, { useState } from 'react';
import { Heart, MessageCircle, Languages, Send, X } from 'lucide-react';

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
  onComment: (id: string, texto: string) => void;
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
  const [idioma, setIdioma] = useState('en');
  const [textoTraducido, setTextoTraducido] = useState<string | null>(null);
  const [traduciendo, setTraduciendo] = useState(false);

  const handleLike = () => {
    setLiked(!liked);
    onLike(id);
  };

const handleComment = () => {
  if (nuevoComentario.trim()) {
    console.log('Enviando - id:', id, 'texto:', nuevoComentario);
    onComment(id, nuevoComentario);  // ← Primero id, luego texto
    setNuevoComentario('');
  }
};


  const handleTranslate = async () => {
    setTraduciendo(true);
    try {
      const response = await fetch('https://wx2fyad0md.execute-api.us-east-1.amazonaws.com/prod/procesar', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          texto: descripcion,
          idioma: idioma
        }),
      });
      
      if (!response.ok) {
        throw new Error('Error en la traducción');
      }
      
      const data = await response.json();
      setTextoTraducido(data.texto_traducido);
      setShowTranslate(false);
    } catch (error) {
      console.error('Error traduciendo:', error);
      setTextoTraducido(`[Error al traducir] ${descripcion}`);
      setShowTranslate(false);
    } finally {
      setTraduciendo(false);
    }
  };

  const formatDate = (fechaStr: string) => {
    const fecha = new Date(fechaStr);
    const ahora = new Date();
    const diff = Math.floor((ahora.getTime() - fecha.getTime()) / 1000);
    
    if (diff < 60) return 'hace unos segundos';
    if (diff < 3600) return `hace ${Math.floor(diff / 60)} minutos`;
    if (diff < 86400) return `hace ${Math.floor(diff / 3600)} horas`;
    return fecha.toLocaleDateString();
  };

  return (
    <div className="bg-black/50 rounded-xl border border-red-500/30 overflow-hidden">
      {/* Header */}
      <div className="flex items-center p-4 space-x-3">
        <img
          src={fotoPerfil}
          alt={usuario}
          className="w-10 h-10 rounded-full object-cover"
        />
        <div>
          <h3 className="text-white font-semibold">{usuario}</h3>
          <p className="text-gray-400 text-xs">{formatDate(fecha)}</p>
        </div>
      </div>

      {/* Imagen */}
      <img
        src={imagen}
        alt="Publicación"
        className="w-full max-h-[500px] object-cover"
      />

      {/* Descripción */}
      <div className="p-4">
        <p className="text-gray-300">
          {textoTraducido || descripcion}
        </p>
        
        {/* Etiquetas */}
        {etiquetas.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-2">
            {etiquetas.map((etiqueta) => (
              <span
                key={etiqueta}
                className="text-red-400 text-sm hover:text-red-300 cursor-pointer"
                onClick={() => console.log('Filtrar por:', etiqueta)}
              >
                #{etiqueta}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Acciones */}
      <div className="flex items-center justify-between px-4 pb-2 border-t border-red-500/30 pt-2">
        <div className="flex space-x-4">
          <button
            onClick={handleLike}
            className={`flex items-center space-x-1 transition ${
              liked ? 'text-red-500' : 'text-gray-400 hover:text-red-500'
            }`}
          >
            <Heart className={`w-5 h-5 ${liked ? 'fill-red-500' : ''}`} />
            <span className="text-sm">Like</span>
          </button>
          
          <button
            onClick={() => setShowComments(!showComments)}
            className="flex items-center space-x-1 text-gray-400 hover:text-blue-500 transition"
          >
            <MessageCircle className="w-5 h-5" />
            <span className="text-sm">Comentar</span>
          </button>
          
          <button
            onClick={() => setShowTranslate(!showTranslate)}
            className="flex items-center space-x-1 text-gray-400 hover:text-green-500 transition"
          >
            <Languages className="w-5 h-5" />
            <span className="text-sm">Traducir</span>
          </button>
        </div>
      </div>

      {/* Traductor */}
      {showTranslate && (
        <div className="px-4 pb-2">
          <div className="bg-black/50 rounded-lg p-3 border border-green-500/30">
            <div className="flex justify-between items-center mb-2">
              <span className="text-green-400 text-sm">Traducir a:</span>
              <button onClick={() => setShowTranslate(false)}>
                <X className="w-4 h-4 text-gray-400" />
              </button>
            </div>
            <select
              value={idioma}
              onChange={(e) => setIdioma(e.target.value)}
              className="w-full px-2 py-1 bg-black/50 border border-green-500/30 rounded text-white text-sm mb-2"
            >
              <option value="en">Inglés</option>
              <option value="es">Español</option>
              <option value="fr">Francés</option>
              <option value="de">Alemán</option>
              <option value="pt">Portugués</option>
            </select>
            <button
              onClick={handleTranslate}
              disabled={traduciendo}
              className="w-full bg-green-600/20 hover:bg-green-600/30 text-green-400 py-1 rounded transition text-sm disabled:opacity-50"
            >
              {traduciendo ? 'Traduciendo...' : 'Traducir'}
            </button>
          </div>
        </div>
      )}

      {/* Comentarios */}
      {showComments && (
        <div className="px-4 pb-4">
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {comentarios.map((comentario) => (
              <div key={comentario.id} className="bg-black/30 rounded-lg p-2">
                <div className="flex items-center space-x-2">
                  <span className="text-white text-sm font-semibold">{comentario.usuario}</span>
                  <span className="text-gray-500 text-xs">{formatDate(comentario.fecha)}</span>
                </div>
                <p className="text-gray-300 text-sm mt-1">{comentario.texto}</p>
              </div>
            ))}
            {comentarios.length === 0 && (
              <p className="text-gray-500 text-sm text-center">No hay comentarios aún</p>
            )}
          </div>
          
          {/* Input para nuevo comentario */}
          <div className="flex mt-3 space-x-2">
            <input
              type="text"
              value={nuevoComentario}
              onChange={(e) => setNuevoComentario(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleComment()}
              placeholder="Escribe un comentario..."
              className="flex-1 px-3 py-1 bg-black/50 border border-red-500/30 rounded-lg text-white placeholder-gray-500 text-sm focus:outline-none focus:border-red-500"
            />
            <button
              onClick={handleComment}
              disabled={!nuevoComentario.trim()}
              className="bg-red-600/20 hover:bg-red-600/30 text-red-300 p-1 rounded-lg transition disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default PublicacionCard;
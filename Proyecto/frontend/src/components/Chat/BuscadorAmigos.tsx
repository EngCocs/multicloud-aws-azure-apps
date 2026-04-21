// src/components/Chat/BuscadorAmigos.tsx
import React, { useState, useEffect } from 'react';
import { Search, UserPlus, MessageCircle, X, Loader2 } from 'lucide-react';
import { authService } from '../../services/auth.service';

interface Amigo {
  amigo_id: number;
  amigo_nombre: string;
  amigo_foto: string;
  username: string;
}

interface BuscadorAmigosProps {
  onSeleccionarAmigo: (amigo: Amigo) => void;
  onCerrar: () => void;
}

const BuscadorAmigos: React.FC<BuscadorAmigosProps> = ({ onSeleccionarAmigo, onCerrar }) => {
  const [busqueda, setBusqueda] = useState('');
  const [resultados, setResultados] = useState<Amigo[]>([]);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  const [seleccionando, setSeleccionando] = useState<number | null>(null);
  const [usuarioId, setUsuarioId] = useState<number | null>(null);

  useEffect(() => {
    const id = authService.getCurrentUserId();
    if (id) {
      setUsuarioId(parseInt(id));
    }
  }, []);

  useEffect(() => {
    if (busqueda.trim().length >= 2) {
      const timeoutId = setTimeout(() => {
        buscarAmigos();
      }, 500);
      return () => clearTimeout(timeoutId);
    } else if (busqueda.trim().length === 0) {
      setResultados([]);
    }
  }, [busqueda]);

  const buscarAmigos = async () => {
    if (!usuarioId || busqueda.trim().length < 2) return;

    setCargando(true);
    setError('');

    try {
      // Usar el nuevo endpoint para buscar SOLO amigos
      const response = await fetch(`http://balanceadorsemi1proyecto-1570459161.us-east-2.elb.amazonaws.com/api/usuarios/buscar-amigos?q=${encodeURIComponent(busqueda)}&usuario_id=${usuarioId}`);
      
      if (!response.ok) {
        throw new Error('Error al buscar amigos');
      }

      const data = await response.json();
      console.log('Amigos encontrados:', data);
      
      // Mapear los datos correctamente
      const amigosMapeados: Amigo[] = data.map((item: any) => ({
        amigo_id: item.amigo_id,
        amigo_nombre: item.amigo_nombre,
        amigo_foto: item.amigo_foto || 'https://via.placeholder.com/40',
        username: item.username
      }));
      
      setResultados(amigosMapeados);
    } catch (err: any) {
      console.error('Error buscando amigos:', err);
      setError(err.message || 'Error al buscar amigos');
    } finally {
      setCargando(false);
    }
  };

  const handleSeleccionar = (amigo: Amigo) => {
    console.log('Seleccionando amigo:', amigo);
    setSeleccionando(amigo.amigo_id);
    setTimeout(() => {
      onSeleccionarAmigo(amigo);
    }, 300);
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
      <div className="bg-gradient-to-br from-black to-red-950/50 rounded-xl border border-red-500/30 w-full max-w-md">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-red-500/30">
          <div>
            <h3 className="text-white font-semibold">Iniciar conversación</h3>
            <p className="text-gray-400 text-xs">Busca entre tus amigos</p>
          </div>
          <button
            onClick={onCerrar}
            className="text-gray-400 hover:text-red-400 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Input de búsqueda */}
        <div className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar por nombre o usuario..."
              className="w-full pl-10 pr-3 py-2 bg-black/50 border border-red-500/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-red-500"
              autoFocus
            />
          </div>
        </div>

        {/* Resultados */}
        <div className="max-h-96 overflow-y-auto p-4 pt-0 space-y-2">
          {cargando && (
            <div className="text-center py-8">
              <Loader2 className="w-8 h-8 text-red-500 animate-spin mx-auto mb-2" />
              <p className="text-gray-400 text-sm">Buscando amigos...</p>
            </div>
          )}

          {error && (
            <div className="text-center py-8">
              <p className="text-red-400 text-sm">{error}</p>
            </div>
          )}

          {!cargando && busqueda.trim().length >= 2 && resultados.length === 0 && (
            <div className="text-center py-8">
              <UserPlus className="w-12 h-12 text-gray-600 mx-auto mb-3" />
              <p className="text-gray-400 text-sm">No se encontraron amigos</p>
              <p className="text-gray-500 text-xs mt-1">Intenta con otro nombre</p>
            </div>
          )}

          {resultados.map((amigo) => (
            <div
              key={amigo.amigo_id}
              className="bg-black/40 backdrop-blur-sm border border-red-500/20 rounded-lg p-3 flex items-center justify-between hover:bg-red-950/20 transition group"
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
                </div>
              </div>
              <button
                onClick={() => handleSeleccionar(amigo)}
                disabled={seleccionando === amigo.amigo_id}
                className="flex items-center space-x-1 bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 text-white px-3 py-1.5 rounded-lg text-sm transition disabled:opacity-50"
              >
                {seleccionando === amigo.amigo_id ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <MessageCircle className="w-4 h-4" />
                )}
                <span>{seleccionando === amigo.amigo_id ? 'Abriendo...' : 'Chat'}</span>
              </button>
            </div>
          ))}
        </div>

        {/* Sugerencia */}
        {!cargando && busqueda.trim().length === 0 && (
          <div className="p-4 border-t border-red-500/30">
            <p className="text-gray-500 text-xs text-center">
              Escribe al menos 2 caracteres para buscar entre tus amigos
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default BuscadorAmigos;
// src/pages/Users/MisPublicaciones.tsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trash2, ImageIcon } from 'lucide-react';
import MenuUsuario from '../../components/Users/MenuUsuario';
import { authService } from '../../services/auth.service';
import publicacionesService from '../../services/publicaciones';
import type { Publicacion } from '../../services/publicaciones';

const MisPublicaciones: React.FC = () => {
  const navigate = useNavigate();
  const [publicaciones, setPublicaciones] = useState<Publicacion[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [usuarioId, setUsuarioId] = useState<number | null>(null);

  useEffect(() => {
    const id = authService.getCurrentUserId();
    if (!id) {
      navigate('/login');
      return;
    }
    setUsuarioId(parseInt(id));
  }, [navigate]);

  useEffect(() => {
    if (usuarioId) {
      cargarMisPublicaciones();
    }
  }, [usuarioId]);

  const cargarMisPublicaciones = async () => {
    if (!usuarioId) return;
    
    setCargando(true);
    setError(null);
    
    try {
      const data = await publicacionesService.obtenerPublicaciones(usuarioId);
      setPublicaciones(data);
    } catch (err: any) {
      console.error('Error cargando publicaciones:', err);
      setError(err.message || 'Error al cargar tus publicaciones');
    } finally {
      setCargando(false);
    }
  };

  const handleEliminarPublicacion = async (publicacionId: number) => {
    if (!confirm('¿Estás seguro de que deseas eliminar esta publicación?')) return;
    
    try {
      await publicacionesService.eliminarPublicacion(publicacionId);
      await cargarMisPublicaciones();
    } catch (err: any) {
      console.error('Error eliminando publicación:', err);
      setError(err.message || 'Error al eliminar la publicación');
      setTimeout(() => setError(null), 3000);
    }
  };

  const handleLogout = () => {
    authService.logout();
    navigate('/');
  };

  const formatFecha = (fecha: string) => {
    const date = new Date(fecha);
    return date.toLocaleDateString('es-ES', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (cargando) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-black via-black to-red-950/30 flex items-center justify-center">
        <div className="text-white text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-500 mx-auto mb-4"></div>
          <p>Cargando tus publicaciones...</p>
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
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-white">Mis Publicaciones</h1>
            <p className="text-gray-400 text-sm">Gestiona tus publicaciones</p>
          </div>

          {/* Error */}
          {error && (
            <div className="mb-4 p-3 bg-red-500/20 border border-red-500/50 rounded-lg text-red-300 text-sm">
              {error}
            </div>
          )}

          {/* Lista de publicaciones */}
          {publicaciones.length === 0 ? (
            <div className="text-center py-12">
              <ImageIcon className="w-16 h-16 text-gray-600 mx-auto mb-3" />
              <p className="text-gray-400">No tienes publicaciones aún</p>
              <button
                onClick={() => navigate('/principal')}
                className="mt-4 text-red-400 hover:text-red-300"
              >
                Crear mi primera publicación
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {publicaciones.map((publicacion) => (
                <div
                  key={publicacion.publicacion_id}
                  className="bg-black/40 backdrop-blur-sm border border-red-500/20 rounded-xl overflow-hidden hover:border-red-500/40 transition"
                >
                  {/* Imagen */}
                  <div className="relative">
                    <img
                      src={publicacion.imagen_url}
                      alt={publicacion.descripcion || 'Publicación'}
                      className="w-full h-96 object-cover"
                    />
                    {/* Botón eliminar */}
                    <div className="absolute top-4 right-4">
                      <button
                        onClick={() => handleEliminarPublicacion(publicacion.publicacion_id)}
                        className="bg-black/60 hover:bg-red-600 text-white p-2 rounded-lg transition backdrop-blur-sm"
                        title="Eliminar"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  
                  {/* Contenido */}
                  <div className="p-4">
                    {publicacion.descripcion && (
                      <p className="text-white mb-3">{publicacion.descripcion}</p>
                    )}
                    
                    {/* Etiquetas */}
                    {publicacion.etiquetas && publicacion.etiquetas.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-3">
                        {publicacion.etiquetas.map((etiqueta, index) => (
                          <span
                            key={index}
                            className="text-xs bg-red-600/20 text-red-400 px-2 py-1 rounded-full"
                          >
                            #{etiqueta}
                          </span>
                        ))}
                      </div>
                    )}
                    
                    {/* Fecha */}
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500">
                        Publicado el {formatFecha(publicacion.fecha_publicacion)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MisPublicaciones;
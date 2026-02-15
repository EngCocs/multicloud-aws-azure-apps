// frontend/src/Views/client/MiLista.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../../components/client/Header';
import MenuClient from '../../components/client/MenuClient';
import ConfirmModal from '../../components/client/ConfirmModal'; // Importar el modal
import playlistService from '../../services/playlistService';
import authService from '../../services/authService';

const MiLista = () => {
  const [activeView] = useState('lista');
  const [miLista, setMiLista] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [removingId, setRemovingId] = useState(null);
  const [notification, setNotification] = useState({ show: false, message: '', type: '' });
  
  // Estado para el modal de confirmación
  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    pelicula: null
  });
  
  const navigate = useNavigate();
  const currentUser = authService.getCurrentUser();

  // Función para mostrar notificaciones
  const showNotification = (message, type) => {
    setNotification({ show: true, message, type });
    setTimeout(() => {
      setNotification(prev => ({ ...prev, show: false }));
    }, 3000);
  };

  // Función para cargar la lista
  const loadPlaylist = useCallback(async () => {
    if (!currentUser?.id_usuario) return;
    
    try {
      setLoading(true);
      setError('');
      const data = await playlistService.getUserPlaylist(currentUser.id_usuario);
      
      const formattedData = data.map((item) => ({
        id: item.id_pelicula,
        id_pelicula: item.id_pelicula,
        titulo: item.titulo,
        director: item.director || 'Director no especificado',
        anio: item.anio || 'Año no disponible',
        url: item.url,
        poster: item.poster || 'https://via.placeholder.com/300x450/6b46c1/ffffff?text=No+Image',
        fechaAgregada: item.fecha
      }));
      
      setMiLista(prev => {
        if (JSON.stringify(prev) === JSON.stringify(formattedData)) {
          return prev;
        }
        return formattedData;
      });
    } catch (error) {
      console.error('Error cargando lista:', error);
      setError('Error al cargar tu lista de reproducción');
      showNotification('Error al cargar la lista', 'error');
    } finally {
      setLoading(false);
    }
  }, [currentUser?.id_usuario]);

  // Efecto principal
  useEffect(() => {
    if (!currentUser) {
      navigate('/login');
      return;
    }
    
    let isMounted = true;
    
    const fetchData = async () => {
      if (isMounted) {
        await loadPlaylist();
      }
    };
    
    fetchData();
    
    return () => {
      isMounted = false;
    };
  }, [currentUser?.id_usuario, navigate, loadPlaylist]);

  // Abrir modal de confirmación
// Abrir modal de confirmación
const openConfirmModal = (pelicula) => {
  console.log('🔍 DEBUG - Abriendo modal para película:', pelicula);
  console.log('  - id:', pelicula.id);
  console.log('  - id_pelicula:', pelicula.id_pelicula);
  console.log('  - titulo:', pelicula.titulo);
  
  setConfirmModal({
    isOpen: true,
    pelicula
  });
};

  // Cerrar modal
  const closeConfirmModal = () => {
    setConfirmModal({
      isOpen: false,
      pelicula: null
    });
  };

  // Eliminar de la lista
  const handleRemoveFromList = async () => {
    const pelicula = confirmModal.pelicula;
    if (!currentUser || !pelicula) return;

    try {
      setRemovingId(pelicula.id);
      closeConfirmModal();
      
      await playlistService.removeFromPlaylist(currentUser.id_usuario, pelicula.id_pelicula);
      
      setMiLista(prev => prev.filter(p => p.id !== pelicula.id));
      showNotification(` "${pelicula.titulo}" eliminada de tu lista`, 'success');
      
    } catch (error) {
      console.error('Error eliminando:', error);
      showNotification(error.error || 'Error al eliminar la película', 'error');
    } finally {
      setRemovingId(null);
    }
  };

  // Ir a cartelera
  const goToCartelera = () => {
    navigate('/cliente/cartelera');
  };

  // Formatear fecha
  const formatDate = (dateString) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('es-ES', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });
    } catch (e) {
      return 'Fecha no disponible';
    }
  };

  // Si no hay usuario autenticado
  if (!currentUser) {
    return null;
  }

  // Pantalla de carga
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-950 via-purple-900 to-black flex items-center justify-center">
        <div className="text-center">
          <div className="w-20 h-20 border-4 border-purple-500 border-t-pink-500 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white text-xl">Cargando tu lista...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-950 via-purple-900 to-black relative overflow-hidden">
      {/* Modal de confirmación */}
      <ConfirmModal
        isOpen={confirmModal.isOpen}
        onClose={closeConfirmModal}
        onConfirm={handleRemoveFromList}
        title="Eliminar de mi lista"
        message="¿Estás seguro de que deseas eliminar esta película de tu lista?"
        itemName={confirmModal.pelicula?.titulo}
      />

      {/* Notificación */}
      {notification.show && (
        <div className={`fixed top-4 right-4 z-50 px-6 py-3 rounded-lg shadow-xl transform transition-all animate-slide-in ${
          notification.type === 'success' ? 'bg-green-500' : 'bg-red-500'
        } text-white`}>
          {notification.message}
        </div>
      )}

      {/* Elementos decorativos de fondo */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-pink-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-indigo-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
      </div>

      <Header />
      
      <div className="flex relative z-10">
        <MenuClient activeView={activeView} />
        
        <main className="flex-1 p-6 md:p-8">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold text-white drop-shadow-md">Mi Lista de Reproducción</h2>
              <p className="text-purple-200 mt-2">Tus películas guardadas para ver más tarde</p>
            </div>
            <span className="bg-purple-600/30 text-white px-4 py-2 rounded-lg border border-purple-500/50">
              {miLista.length} {miLista.length === 1 ? 'película' : 'películas'}
            </span>
          </div>
          
          {/* Error */}
          {error && (
            <div className="mb-6 p-4 bg-red-500/20 border border-red-500/50 rounded-lg text-red-200">
              {error}
            </div>
          )}
          
          {/* Lista de películas */}
          {miLista.length > 0 ? (
            <div className="space-y-4">
              {miLista.map((pelicula) => (
                <div 
                  key={pelicula.id} 
                  className="bg-gradient-to-r from-purple-900/50 to-purple-800/30 backdrop-blur-sm rounded-xl p-4 border border-purple-500/30 hover:border-pink-500/50 transition shadow-lg hover:shadow-xl hover:shadow-purple-600/20"
                >
                  <div className="flex items-center gap-4">
                    <img 
                      src={pelicula.poster} 
                      alt={pelicula.titulo} 
                      className="w-20 h-20 object-cover rounded-lg"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = `https://via.placeholder.com/300x450/6b46c1/ffffff?text=${encodeURIComponent(pelicula.titulo)}`;
                      }}
                    />
                    <div className="flex-1">
                      <div className="flex flex-col md:flex-row md:items-start md:justify-between">
                        <div>
                          <h3 className="text-lg font-bold text-white">{pelicula.titulo}</h3>
                          <p className="text-purple-200 text-sm">
                            {pelicula.director} • {pelicula.anio}
                          </p>
                          <p className="text-purple-300 text-xs mt-1">
                            Agregada: {formatDate(pelicula.fechaAgregada)}
                          </p>
                        </div>
                        <div className="flex gap-2 mt-3 md:mt-0">
                          <a 
                            href={pelicula.url} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition transform hover:scale-105"
                          >
                            Ver ahora
                          </a>
                          <button 
                            className="bg-red-600/20 hover:bg-red-600/40 text-red-400 px-4 py-2 rounded-lg text-sm font-medium border border-red-500/30 transition transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                            onClick={() => openConfirmModal(pelicula)}
                            disabled={removingId === pelicula.id}
                          >
                            {removingId === pelicula.id ? (
                              <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                              </svg>
                            ) : (
                              'Eliminar'
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-gradient-to-br from-purple-900/50 to-purple-800/30 backdrop-blur-sm rounded-2xl p-12 text-center border border-purple-500/30">
              <div className="text-purple-300 text-7xl mb-4 animate-pulse">🎬</div>
              <h3 className="text-2xl font-bold text-white mb-2">Tu lista está vacía</h3>
              <p className="text-purple-200 mb-6">Explora la cartelera y agrega películas a tu lista</p>
              <button 
                onClick={goToCartelera}
                className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-6 py-3 rounded-lg font-medium transition transform hover:scale-105 shadow-lg"
              >
                Ir a la cartelera
              </button>
            </div>
          )}
        </main>
      </div>

      <style>{`
        @keyframes blob {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
        }
        @keyframes slide-in {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animate-slide-in {
          animation: slide-in 0.3s ease-out;
        }
        .animate-fadeIn {
          animation: fadeIn 0.2s ease-out;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
      `}</style>
    </div>
  );
};

export default MiLista;
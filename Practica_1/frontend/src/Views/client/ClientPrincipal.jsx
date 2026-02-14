// frontend/src/Views/client/ClientPrincipal.jsx
import React, { useState, useEffect } from 'react';
import Header from '../../components/client/Header';
import MenuClient from '../../components/client/MenuClient';
import movieService from '../../services/movieService';
import playlistService from '../../services/playlistService';
import authService from '../../services/authService';

const ClientPrincipal = () => {
  const [activeView] = useState('cartelera');
  const [peliculas, setPeliculas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('todos'); // 'todos', 'disponibles', 'proximos'
  const [addingMovie, setAddingMovie] = useState(null);
  const [notification, setNotification] = useState({ show: false, message: '', type: '' });

  const currentUser = authService.getCurrentUser();

  // Cargar películas al montar el componente
  useEffect(() => {
    loadMovies();
  }, []);

  const loadMovies = async () => {
    try {
      setLoading(true);
      const data = await movieService.getAllMovies();
      setPeliculas(data);
    } catch (error) {
      setError('Error al cargar las películas');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToPlaylist = async (pelicula) => {
    if (!currentUser) {
      showNotification('Debes iniciar sesión', 'error');
      return;
    }

    try {
      setAddingMovie(pelicula.id);
      await playlistService.addToPlaylist(currentUser.id_usuario, pelicula.id);
      showNotification(`"${pelicula.titulo}" añadida a tu lista`, 'success');
    } catch (error) {
      if (error.error?.includes('ya está en la lista')) {
        showNotification(`"${pelicula.titulo}" ya está en tu lista`, 'warning');
      } else {
        showNotification('Error al agregar la película', 'error');
      }
    } finally {
      setAddingMovie(null);
    }
  };

  const showNotification = (message, type) => {
    setNotification({ show: true, message, type });
    setTimeout(() => {
      setNotification({ show: false, message: '', type: '' });
    }, 3000);
  };

  const filteredPeliculas = peliculas.filter(pelicula => {
    if (filter === 'disponibles') return pelicula.estado === 'Disponible';
    if (filter === 'proximos') return pelicula.estado === 'Proximo estreno';
    return true;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-950 via-purple-900 to-black flex items-center justify-center">
        <div className="text-center">
          <div className="w-20 h-20 border-4 border-purple-500 border-t-pink-500 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white text-xl">Cargando películas...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-950 via-purple-900 to-black relative overflow-hidden">
      {/* Elementos decorativos de fondo */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-pink-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
      </div>

      {/* Notificación */}
      {notification.show && (
        <div className={`fixed top-4 right-4 z-50 px-6 py-3 rounded-lg shadow-xl transform transition-all animate-slide-in ${
          notification.type === 'success' ? 'bg-green-500' :
          notification.type === 'warning' ? 'bg-yellow-500' : 'bg-red-500'
        } text-white`}>
          {notification.message}
        </div>
      )}

      <Header />
      
      <div className="flex relative z-10 min-h-screen">
        <MenuClient activeView={activeView} />
        
        <main className="flex-1 p-6 md:p-8 overflow-y-auto">
          {/* Hero section */}
          <div className="relative rounded-3xl overflow-hidden mb-10 group">
            <div className="absolute inset-0 bg-gradient-to-r from-purple-900/90 via-purple-800/80 to-black/90"></div>
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
            <img 
              src="https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&h=400&q=80" 
              alt="Hero" 
              className="w-full h-56 md:h-72 object-cover opacity-40 group-hover:opacity-50 transition duration-700"
            />
            <div className="absolute inset-0 flex items-center px-8 md:px-12">
              <div className="max-w-2xl">
                <h2 className="text-3xl md:text-4xl font-bold text-white mb-4 drop-shadow-lg">
                  Bienvenido {currentUser?.nombre || 'a CloudCinema'}
                </h2>
                <p className="text-purple-200 text-lg mb-6 drop-shadow max-w-xl">
                  Descubre las mejores películas y series en un solo lugar. {peliculas.length} películas disponibles.
                </p>
                <button className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-8 py-3 rounded-lg font-medium transition transform hover:scale-105 shadow-lg shadow-purple-600/30">
                  Explorar catálogo completo
                </button>
              </div>
            </div>
          </div>

          {/* Encabezado de cartelera */}
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-6">
            <div>
              <h2 className="text-3xl font-bold text-white drop-shadow-md flex items-center gap-2">
                <span className="bg-gradient-to-r from-purple-500 to-pink-500 w-1.5 h-8 rounded-full inline-block"></span>
                Cartelera
              </h2>
              <p className="text-purple-200 mt-2 ml-3">
                {filteredPeliculas.length} películas encontradas
              </p>
            </div>
            <div className="mt-4 md:mt-0 flex gap-2">
              <button 
                onClick={() => setFilter('todos')}
                className={`px-4 py-2 rounded-lg text-sm border transition ${
                  filter === 'todos' 
                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white border-transparent' 
                    : 'bg-purple-800/30 hover:bg-purple-700/50 text-white border-purple-500/30'
                }`}
              >
                Todos
              </button>
              <button 
                onClick={() => setFilter('disponibles')}
                className={`px-4 py-2 rounded-lg text-sm border transition ${
                  filter === 'disponibles' 
                    ? 'bg-gradient-to-r from-green-600 to-emerald-600 text-white border-transparent' 
                    : 'bg-purple-800/30 hover:bg-purple-700/50 text-white border-purple-500/30'
                }`}
              >
                Disponibles
              </button>
              <button 
                onClick={() => setFilter('proximos')}
                className={`px-4 py-2 rounded-lg text-sm border transition ${
                  filter === 'proximos' 
                    ? 'bg-gradient-to-r from-yellow-600 to-amber-600 text-white border-transparent' 
                    : 'bg-purple-800/30 hover:bg-purple-700/50 text-white border-purple-500/30'
                }`}
              >
                Próximos estrenos
              </button>
            </div>
          </div>
          
          {/* Grid de películas */}
          {filteredPeliculas.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-purple-200 text-xl">No hay películas en esta categoría</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredPeliculas.map((pelicula) => (
                <div 
                  key={pelicula.id} 
                  className="bg-gradient-to-br from-purple-900/60 via-purple-800/40 to-purple-900/60 backdrop-blur-sm rounded-xl overflow-hidden border border-purple-500/30 hover:border-pink-500/50 transition-all duration-300 shadow-xl hover:shadow-2xl hover:shadow-purple-600/20 hover:-translate-y-1"
                >
                  <div className="relative group/image">
                    <img 
                      src={pelicula.poster || 'https://via.placeholder.com/300x450/6b46c1/ffffff?text=No+Image'} 
                      alt={pelicula.titulo} 
                      className="w-full h-64 object-cover group-hover/image:scale-105 transition duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover/image:opacity-100 transition"></div>
                    <div className={`absolute top-3 right-3 px-3 py-1.5 rounded-full text-xs font-bold shadow-lg ${
                      pelicula.estado === 'Disponible' 
                        ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white' 
                        : 'bg-gradient-to-r from-yellow-500 to-amber-600 text-white'
                    }`}>
                      {pelicula.estado === 'Disponible' ? 'Disponible' : 'Próximo estreno'}
                    </div>
                  </div>
                  
                  <div className="p-5">
                    <h3 className="text-xl font-bold text-white mb-2 line-clamp-1">{pelicula.titulo}</h3>
                    <p className="text-purple-200 text-sm mb-1 flex items-center gap-1">
                      <span className="font-semibold text-white">Director:</span> 
                      <span className="truncate">{pelicula.director}</span>
                    </p>
                    <p className="text-purple-200 text-sm mb-4">
                      <span className="font-semibold text-white">Año:</span> {pelicula.anio}
                    </p>
                    
                    <div className="flex gap-3">
                      <a 
                        href={pelicula.url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-4 py-2.5 rounded-lg text-sm font-medium text-center transition transform hover:scale-105 shadow-lg shadow-purple-600/30"
                      >
                        Ver trailer
                      </a>
                      
                      {pelicula.estado === 'Disponible' ? (
                        <button 
                          className="bg-purple-800/60 hover:bg-purple-700 text-white px-4 py-2.5 rounded-lg text-sm font-medium border border-purple-500/50 transition transform hover:scale-105 backdrop-blur-sm disabled:opacity-50 disabled:cursor-not-allowed"
                          onClick={() => handleAddToPlaylist(pelicula)}
                          disabled={addingMovie === pelicula.id}
                        >
                          {addingMovie === pelicula.id ? (
                            <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                            </svg>
                          ) : (
                            '+ Agregar'
                          )}
                        </button>
                      ) : (
                        <button 
                          disabled
                          className="bg-gray-800/50 text-gray-400 px-4 py-2.5 rounded-lg text-sm font-medium cursor-not-allowed border border-gray-600/30"
                        >
                          Próximamente
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Mensaje de error */}
          {error && (
            <div className="mt-8 text-center text-red-400">
              {error}
            </div>
          )}
        </main>
      </div>

      {/* Estilos para animaciones */}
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
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animate-slide-in {
          animation: slide-in 0.3s ease-out;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .line-clamp-1 {
          display: -webkit-box;
          -webkit-line-clamp: 1;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      `}</style>
    </div>
  );
};

export default ClientPrincipal;
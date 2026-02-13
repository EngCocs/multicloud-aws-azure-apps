import React from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../../components/client/Header';
import MenuClient from '../../components/client/MenuClient';

const MiLista = () => {
  const [activeView] = React.useState('lista');
  const navigate = useNavigate();

  const miLista = [
    { 
      id: 1, 
      titulo: 'Dune: Parte 2', 
      director: 'Denis Villeneuve', 
      año: '2024',
      url: 'https://youtube.com/watch?v=123',
      poster: 'https://via.placeholder.com/300x450/6b46c1/ffffff?text=Dune+2',
      fechaAgregada: '2026-02-10'
    },
    { 
      id: 2, 
      titulo: 'Oppenheimer', 
      director: 'Christopher Nolan', 
      año: '2023',
      url: 'https://youtube.com/watch?v=456',
      poster: 'https://via.placeholder.com/300x450/6b46c1/ffffff?text=Oppenheimer',
      fechaAgregada: '2026-02-09'
    },
    { 
      id: 3, 
      titulo: 'Poor Things', 
      director: 'Yorgos Lanthimos', 
      año: '2023',
      url: 'https://youtube.com/watch?v=789',
      poster: 'https://via.placeholder.com/300x450/6b46c1/ffffff?text=Poor+Things',
      fechaAgregada: '2026-02-08'
    },
    { 
      id: 4, 
      titulo: 'The Batman', 
      director: 'Matt Reeves', 
      año: '2022',
      url: 'https://youtube.com/watch?v=101',
      poster: 'https://via.placeholder.com/300x450/6b46c1/ffffff?text=The+Batman',
      fechaAgregada: '2026-02-07'
    },
  ];

  const handleRemoveFromList = (titulo) => {
    alert(`❌ "${titulo}" eliminada de tu lista`);
  };

  const goToCartelera = () => {
    navigate('/cliente/cartelera');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-950 via-purple-900 to-black relative overflow-hidden">
      {/* Elementos decorativos de fondo */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-pink-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-indigo-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
        <div className="absolute top-0 left-0 right-0 h-96 bg-gradient-to-b from-purple-800/30 to-transparent"></div>
        <div className="absolute bottom-0 left-0 right-0 h-96 bg-gradient-to-t from-black to-transparent"></div>
      </div>

      <Header />
      
      <div className="flex relative z-10">
        <MenuClient activeView={activeView} />
        
        <main className="flex-1 p-6 md:p-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold text-white drop-shadow-md">Mi Lista de Reproducción</h2>
              <p className="text-purple-200 mt-2">Tus películas guardadas para ver más tarde</p>
            </div>
            <span className="bg-purple-600/30 text-white px-4 py-2 rounded-lg border border-purple-500/50">
              {miLista.length} {miLista.length === 1 ? 'película' : 'películas'}
            </span>
          </div>
          
          {miLista.length > 0 ? (
            <div className="space-y-4">
              {miLista.map((pelicula) => (
                <div key={pelicula.id} className="bg-gradient-to-r from-purple-900/50 to-purple-800/30 backdrop-blur-sm rounded-xl p-4 border border-purple-500/30 hover:border-pink-500/50 transition shadow-lg hover:shadow-xl hover:shadow-purple-600/20">
                  <div className="flex items-center gap-4">
                    <img 
                      src={pelicula.poster} 
                      alt={pelicula.titulo} 
                      className="w-20 h-20 object-cover rounded-lg"
                    />
                    <div className="flex-1">
                      <div className="flex flex-col md:flex-row md:items-start md:justify-between">
                        <div>
                          <h3 className="text-lg font-bold text-white">{pelicula.titulo}</h3>
                          <p className="text-purple-200 text-sm">
                            {pelicula.director} • {pelicula.año}
                          </p>
                          <p className="text-purple-300 text-xs mt-1">
                            Agregada: {new Date(pelicula.fechaAgregada).toLocaleDateString('es-ES', {
                              day: 'numeric',
                              month: 'long',
                              year: 'numeric'
                            })}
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
                            className="bg-red-600/20 hover:bg-red-600/40 text-red-400 px-4 py-2 rounded-lg text-sm font-medium border border-red-500/30 transition transform hover:scale-105"
                            onClick={() => handleRemoveFromList(pelicula.titulo)}
                          >
                            Eliminar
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

      <style jsx>{`
        @keyframes blob {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
        }
        .animate-blob {
          animation: blob 7s infinite;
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
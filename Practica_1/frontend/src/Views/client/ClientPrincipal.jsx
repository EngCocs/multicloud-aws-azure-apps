import React, { useState } from 'react';
import Header from '../../components/client/Header';
import MenuClient from '../../components/client/MenuClient';

const ClientPrincipal = () => {
  const [activeView] = useState('cartelera');

  const peliculas = [
    { 
      id: 1, 
      titulo: 'Dune: Parte 2', 
      director: 'Denis Villeneuve', 
      año: '2024', 
      estado: 'Disponible',
      url: 'https://youtube.com/watch?v=123',
      poster: 'https://via.placeholder.com/300x450/6b46c1/ffffff?text=Dune+2'
    },
    { 
      id: 2, 
      titulo: 'Oppenheimer', 
      director: 'Christopher Nolan', 
      año: '2023', 
      estado: 'Disponible',
      url: 'https://youtube.com/watch?v=456',
      poster: 'https://via.placeholder.com/300x450/6b46c1/ffffff?text=Oppenheimer'
    },
    { 
      id: 3, 
      titulo: 'Poor Things', 
      director: 'Yorgos Lanthimos', 
      año: '2023', 
      estado: 'Disponible',
      url: 'https://youtube.com/watch?v=789',
      poster: 'https://via.placeholder.com/300x450/6b46c1/ffffff?text=Poor+Things'
    },
    { 
      id: 4, 
      titulo: 'The Batman', 
      director: 'Matt Reeves', 
      año: '2022', 
      estado: 'Disponible',
      url: 'https://youtube.com/watch?v=101',
      poster: 'https://via.placeholder.com/300x450/6b46c1/ffffff?text=The+Batman'
    },
    { 
      id: 5, 
      titulo: 'Avatar 3', 
      director: 'James Cameron', 
      año: '2025', 
      estado: 'Próximo estreno',
      url: 'https://youtube.com/watch?v=102',
      poster: 'https://via.placeholder.com/300x450/6b46c1/ffffff?text=Avatar+3'
    },
    { 
      id: 6, 
      titulo: 'Deadpool 3', 
      director: 'Shawn Levy', 
      año: '2024', 
      estado: 'Próximo estreno',
      url: 'https://youtube.com/watch?v=103',
      poster: 'https://via.placeholder.com/300x450/6b46c1/ffffff?text=Deadpool+3'
    },
    { 
      id: 7, 
      titulo: 'Gladiator 2', 
      director: 'Ridley Scott', 
      año: '2024', 
      estado: 'Próximo estreno',
      url: 'https://youtube.com/watch?v=104',
      poster: 'https://via.placeholder.com/300x450/6b46c1/ffffff?text=Gladiator+2'
    },
    { 
      id: 8, 
      titulo: 'Furiosa', 
      director: 'George Miller', 
      año: '2024', 
      estado: 'Disponible',
      url: 'https://youtube.com/watch?v=105',
      poster: 'https://via.placeholder.com/300x450/6b46c1/ffffff?text=Furiosa'
    },
    { 
      id: 9, 
      titulo: 'Kung Fu Panda 4', 
      director: 'Mike Mitchell', 
      año: '2024', 
      estado: 'Disponible',
      url: 'https://youtube.com/watch?v=106',
      poster: 'https://via.placeholder.com/300x450/6b46c1/ffffff?text=Kung+Fu+Panda+4'
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-950 via-purple-900 to-black relative overflow-hidden">
      {/* Elementos decorativos de fondo */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-pink-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-indigo-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
        
        {/* Efectos de gradiente adicionales */}
        <div className="absolute top-0 left-0 right-0 h-96 bg-gradient-to-b from-purple-800/30 to-transparent"></div>
        <div className="absolute bottom-0 left-0 right-0 h-96 bg-gradient-to-t from-black to-transparent"></div>
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-purple-500/10 rounded-full filter blur-3xl"></div>
        <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-pink-500/10 rounded-full filter blur-3xl"></div>
      </div>

      <Header />
      
      <div className="flex relative z-10 min-h-screen">
        <MenuClient activeView={activeView} />
        
        <main className="flex-1 p-6 md:p-8 overflow-y-auto">
          {/* Hero section */}
          <div className="relative rounded-3xl overflow-hidden mb-10 group">
            <div className="absolute inset-0 bg-gradient-to-r from-purple-900/90 via-purple-800/80 to-black/90"></div>
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
            <img 
              src="https://via.placeholder.com/1200x400/1a1a1a/ffffff?text=CloudCinema+-+Tu+plataforma+de+streaming" 
              alt="Hero" 
              className="w-full h-56 md:h-72 object-cover opacity-40 group-hover:opacity-50 transition duration-700"
            />
            <div className="absolute inset-0 flex items-center px-8 md:px-12">
              <div className="max-w-2xl">
                <h2 className="text-3xl md:text-4xl font-bold text-white mb-4 drop-shadow-lg">
                  Bienvenido a CloudCinema
                </h2>
                <p className="text-purple-200 text-lg mb-6 drop-shadow max-w-xl">
                  Descubre las mejores películas y series en un solo lugar. Estrenos, clásicos y mucho más.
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
                Explora las películas disponibles y próximos estrenos
              </p>
            </div>
            <div className="mt-4 md:mt-0 flex gap-2">
              <button className="px-4 py-2 bg-purple-800/30 hover:bg-purple-700/50 text-white rounded-lg text-sm border border-purple-500/30 transition">
                Todos
              </button>
              <button className="px-4 py-2 bg-purple-800/30 hover:bg-purple-700/50 text-white rounded-lg text-sm border border-purple-500/30 transition">
                Disponibles
              </button>
              <button className="px-4 py-2 bg-purple-800/30 hover:bg-purple-700/50 text-white rounded-lg text-sm border border-purple-500/30 transition">
                Próximos estrenos
              </button>
            </div>
          </div>
          
          {/* Grid de películas */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {peliculas.map((pelicula) => (
              <div 
                key={pelicula.id} 
                className="bg-gradient-to-br from-purple-900/60 via-purple-800/40 to-purple-900/60 backdrop-blur-sm rounded-xl overflow-hidden border border-purple-500/30 hover:border-pink-500/50 transition-all duration-300 shadow-xl hover:shadow-2xl hover:shadow-purple-600/20 hover:-translate-y-1"
              >
                <div className="relative group/image">
                  <img 
                    src={pelicula.poster} 
                    alt={pelicula.titulo} 
                    className="w-full h-64 object-cover group-hover/image:scale-105 transition duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover/image:opacity-100 transition"></div>
                  <div className={`absolute top-3 right-3 px-3 py-1.5 rounded-full text-xs font-bold shadow-lg ${
                    pelicula.estado === 'Disponible' 
                      ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white' 
                      : 'bg-gradient-to-r from-yellow-500 to-amber-600 text-white'
                  }`}>
                    {pelicula.estado}
                  </div>
                  {pelicula.estado === 'Disponible' && (
                    <div className="absolute bottom-3 left-3 bg-black/60 backdrop-blur-sm text-white text-xs px-2 py-1 rounded-full border border-white/20">
                      ★ 8.5
                    </div>
                  )}
                </div>
                
                <div className="p-5">
                  <h3 className="text-xl font-bold text-white mb-2 line-clamp-1">{pelicula.titulo}</h3>
                  <p className="text-purple-200 text-sm mb-1 flex items-center gap-1">
                    <span className="font-semibold text-white">Director:</span> 
                    <span className="truncate">{pelicula.director}</span>
                  </p>
                  <p className="text-purple-200 text-sm mb-4">
                    <span className="font-semibold text-white">Año:</span> {pelicula.año}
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
                        className="bg-purple-800/60 hover:bg-purple-700 text-white px-4 py-2.5 rounded-lg text-sm font-medium border border-purple-500/50 transition transform hover:scale-105 backdrop-blur-sm"
                        onClick={() => alert(`✅ "${pelicula.titulo}" ha sido añadida a tu lista de reproducción`)}
                      >
                        + Agregar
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

          {/* Mensaje de carga de más películas */}
          <div className="mt-12 text-center">
            <button className="px-8 py-3 bg-gradient-to-r from-purple-600/30 to-pink-600/30 hover:from-purple-600/50 hover:to-pink-600/50 text-white rounded-lg font-medium border border-purple-500/50 transition backdrop-blur-sm">
              Cargar más películas
            </button>
          </div>
        </main>
      </div>

      {/* Estilos para animaciones */}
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
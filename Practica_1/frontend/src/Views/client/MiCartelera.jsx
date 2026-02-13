import React from 'react';
import Header from '../../components/client/Header';
import MenuClient from '../../components/client/MenuClient';

const MiCartelera = () => {
  const [activeView] = React.useState('cartelera');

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
  ];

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
              <h2 className="text-3xl font-bold text-white drop-shadow-md">Cartelera</h2>
              <p className="text-purple-200 mt-2">Explora las películas disponibles y próximos estrenos</p>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {peliculas.map((pelicula) => (
              <div key={pelicula.id} className="bg-gradient-to-br from-purple-900/50 to-purple-800/30 backdrop-blur-sm rounded-xl overflow-hidden border border-purple-500/30 hover:border-pink-500/50 transition shadow-xl hover:shadow-2xl hover:shadow-purple-600/20">
                <div className="relative">
                  <img 
                    src={pelicula.poster} 
                    alt={pelicula.titulo} 
                    className="w-full h-64 object-cover"
                  />
                  <div className={`absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-bold ${
                    pelicula.estado === 'Disponible' 
                      ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white' 
                      : 'bg-gradient-to-r from-yellow-500 to-amber-600 text-white'
                  }`}>
                    {pelicula.estado}
                  </div>
                </div>
                
                <div className="p-5">
                  <h3 className="text-xl font-bold text-white mb-2">{pelicula.titulo}</h3>
                  <p className="text-purple-200 text-sm mb-1">
                    <span className="font-semibold text-white">Director:</span> {pelicula.director}
                  </p>
                  <p className="text-purple-200 text-sm mb-4">
                    <span className="font-semibold text-white">Año:</span> {pelicula.año}
                  </p>
                  
                  <div className="flex gap-3">
                    <a 
                      href={pelicula.url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-4 py-2 rounded-lg text-sm font-medium text-center transition transform hover:scale-105"
                    >
                      Ver trailer
                    </a>
                    
                    {pelicula.estado === 'Disponible' ? (
                      <button 
                        className="bg-purple-800/50 hover:bg-purple-700 text-white px-4 py-2 rounded-lg text-sm font-medium border border-purple-500/50 transition transform hover:scale-105"
                        onClick={() => alert(`✅ "${pelicula.titulo}" añadida a tu lista de reproducción`)}
                      >
                        + Agregar
                      </button>
                    ) : (
                      <button 
                        disabled
                        className="bg-gray-700/50 text-gray-400 px-4 py-2 rounded-lg text-sm font-medium cursor-not-allowed"
                      >
                        Próximamente
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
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

export default MiCartelera;
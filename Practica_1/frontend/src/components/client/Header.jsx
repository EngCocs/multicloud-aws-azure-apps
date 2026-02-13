import React from 'react';
import { FaSearch, FaBell, FaUserCircle } from 'react-icons/fa';

const Header = () => {
  return (
    <header className="relative bg-gradient-to-r from-purple-950 via-purple-900 to-black border-b border-purple-700/30 shadow-2xl">
      {/* Elementos decorativos de fondo */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-20 -right-20 w-60 h-60 bg-purple-600 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob-slow"></div>
        <div className="absolute -bottom-20 -left-20 w-60 h-60 bg-pink-600 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob-slow animation-delay-2000"></div>
      </div>

      <div className="container mx-auto px-6 py-4 relative z-10">
        <div className="flex items-center justify-between">
          {/* Logo y título */}
          <div className="flex items-center gap-3 group">
            <div className="w-10 h-10 bg-gradient-to-br from-white to-purple-100 rounded-xl flex items-center justify-center shadow-lg shadow-purple-600/30 transform group-hover:scale-110 transition">
              <svg className="w-5 h-5 text-purple-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-white to-purple-200 bg-clip-text text-transparent drop-shadow-lg">
              CloudCinema
            </h1>
          </div>

          {/* Barra de búsqueda */}
          <div className="hidden md:flex items-center bg-black/30 backdrop-blur-md rounded-lg px-4 py-2 w-96 border border-purple-500/30 focus-within:border-pink-500 focus-within:shadow-lg focus-within:shadow-pink-600/20 transition">
            <FaSearch className="text-purple-300 mr-2" />
            <input
              type="text"
              placeholder="Buscar películas, series..."
              className="bg-transparent w-full text-white placeholder-purple-300 focus:outline-none"
            />
          </div>

          {/* Notificaciones y perfil */}
          <div className="flex items-center gap-4">
            <button className="text-purple-300 hover:text-white transition relative group">
              <FaBell className="text-xl transform group-hover:scale-110 transition" />
              <span className="absolute -top-1 -right-1 bg-gradient-to-r from-pink-500 to-rose-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center shadow-lg shadow-pink-600/50">
                3
              </span>
            </button>
            
            <div className="flex items-center gap-2 group cursor-pointer">
              <FaUserCircle className="text-3xl text-purple-300 group-hover:text-white transition transform group-hover:scale-110" />
              <span className="text-white hidden md:block group-hover:text-pink-300 transition drop-shadow-md">
                Usuario Cliente
              </span>
            </div>
          </div>
        </div>

        {/* Barra de búsqueda móvil */}
        <div className="md:hidden mt-4 flex items-center bg-black/30 backdrop-blur-md rounded-lg px-4 py-2 border border-purple-500/30 focus-within:border-pink-500 transition">
          <FaSearch className="text-purple-300 mr-2" />
          <input
            type="text"
            placeholder="Buscar películas, series..."
            className="bg-transparent w-full text-white placeholder-purple-300 focus:outline-none"
          />
        </div>
      </div>
    </header>
  );
};

export default Header;
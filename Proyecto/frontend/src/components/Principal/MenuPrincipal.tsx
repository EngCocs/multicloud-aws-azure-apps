// src/components/Principal/MenuPrincipal.tsx
import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Flame, Home, LogIn, UserPlus } from 'lucide-react';

const MenuPrincipal: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="fixed top-0 w-full z-50 bg-black/90 backdrop-blur-md border-b border-red-500/30">
      <div className="container mx-auto px-6 py-3">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <div 
            className="flex items-center space-x-2 cursor-pointer group"
            onClick={() => navigate('/')}
          >
            <div className="relative">
              <div className="absolute inset-0 bg-red-600 rounded-lg blur-md animate-pulse"></div>
              <div className="relative w-8 h-8 bg-gradient-to-br from-red-500 to-orange-600 rounded-lg flex items-center justify-center">
                <Flame className="w-5 h-5 text-white" />
              </div>
            </div>
            <span className="text-white font-bold text-xl tracking-tight">
              <span className="text-red-500 drop-shadow-[0_0_8px_rgba(239,68,68,0.5)]">Semi</span>Social
            </span>
          </div>

          {/* Navigation Links */}
          <div className="flex items-center space-x-6">
            <button
              onClick={() => navigate('/')}
              className={`flex items-center space-x-2 transition text-sm uppercase tracking-wide ${
                isActive('/') 
                  ? 'text-red-500 drop-shadow-[0_0_4px_rgba(239,68,68,0.5)]' 
                  : 'text-gray-300 hover:text-red-400'
              }`}
            >
              <Home className="w-4 h-4" />
              <span>Inicio</span>
            </button>

            <button
              onClick={() => navigate('/login')}
              className={`flex items-center space-x-2 transition text-sm uppercase tracking-wide ${
                isActive('/login') 
                  ? 'text-red-500 drop-shadow-[0_0_4px_rgba(239,68,68,0.5)]' 
                  : 'text-gray-300 hover:text-red-400'
              }`}
            >
              <LogIn className="w-4 h-4" />
              <span>Login</span>
            </button>

            <button
              onClick={() => navigate('/registro')}
              className={`flex items-center space-x-2 transition text-sm uppercase tracking-wide ${
                isActive('/registro') 
                  ? 'text-red-500 drop-shadow-[0_0_4px_rgba(239,68,68,0.5)]' 
                  : 'text-gray-300 hover:text-red-400'
              }`}
            >
              <UserPlus className="w-4 h-4" />
              <span>Registro</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default MenuPrincipal;
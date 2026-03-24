import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FaTasks, FaCloud } from 'react-icons/fa';

const MenuPrincipal: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav className="bg-gradient-to-r from-blue-600 to-blue-800 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo y nombre de la aplicación */}
          <div className="flex items-center">
            <Link to="/" className="flex-shrink-0 flex items-center group">
              <div className="relative">
                <FaTasks className="h-6 w-6 text-white absolute -top-1 -left-1" />
                <FaCloud className="h-6 w-6 text-white absolute top-2 left-3" />
                <div className="w-12 h-8"></div> {/* Espaciador para los iconos */}
              </div>
              <span className="ml-8 text-white text-xl font-semibold group-hover:text-blue-200 transition-colors">
                TaskFlow + CloudDrive
              </span>
            </Link>
            
            {/* Menú de navegación para desktop */}
            <div className="hidden md:ml-6 md:flex md:space-x-8">
              <Link to="/" className="text-white hover:bg-blue-700 px-3 py-2 rounded-md text-sm font-medium transition duration-150">
                Inicio
              </Link>
              <Link to="/login" className="text-white hover:bg-blue-700 px-3 py-2 rounded-md text-sm font-medium transition duration-150">
                Login
              </Link>
              <Link to="/registro" className="text-white hover:bg-blue-700 px-3 py-2 rounded-md text-sm font-medium transition duration-150">
                Registro
              </Link>
            </div>
          </div>

          {/* Botón de menú para móvil */}
          <div className="flex items-center md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-white hover:bg-blue-700 focus:outline-none transition duration-150"
            >
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                {isOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Menú móvil desplegable */}
      {isOpen && (
        <div className="md:hidden">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            <Link to="/" className="text-white hover:bg-blue-700 block px-3 py-2 rounded-md text-base font-medium transition duration-150">
              Inicio
            </Link>
            <Link to="/login" className="text-white hover:bg-blue-700 block px-3 py-2 rounded-md text-base font-medium transition duration-150">
              Login
            </Link>
            <Link to="/registro" className="text-white hover:bg-blue-700 block px-3 py-2 rounded-md text-base font-medium transition duration-150">
              Registro
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
};

export default MenuPrincipal;
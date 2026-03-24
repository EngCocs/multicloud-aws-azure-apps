import React, { useState } from 'react';
import { FaTasks, FaCloud, FaHome, FaSignOutAlt, FaBars, FaTimes } from 'react-icons/fa';
import { Link, useLocation, useNavigate } from 'react-router-dom';

const MenuSesion: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const menuItems = [
    { path: '/sesion/inicio', name: 'Inicio', icon: FaHome },
    { path: '/sesion/tareas', name: 'Tareas', icon: FaTasks },
    { path: '/sesion/archivos', name: 'Archivos', icon: FaCloud },
  ];

  const handleLogout = () => {
    // Aquí iría la lógica de cierre de sesión
    console.log('Cerrando sesión...');
    navigate('/');
  };

  return (
    <nav className="bg-gradient-to-r from-blue-600 to-blue-800 shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo y nombre de la aplicación */}
          <div className="flex items-center">
            <Link to="/sesion/inicio" className="flex-shrink-0 flex items-center group">
              <div className="relative">
                <FaTasks className="h-6 w-6 text-white absolute -top-1 -left-1" />
                <FaCloud className="h-6 w-6 text-white absolute top-2 left-3" />
                <div className="w-12 h-8"></div>
              </div>
              <span className="ml-8 text-white text-xl font-semibold group-hover:text-blue-200 transition-colors">
                TaskFlow + CloudDrive
              </span>
            </Link>
          </div>

          {/* Menú de navegación para desktop */}
          <div className="hidden md:flex items-center space-x-4">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition duration-150 ${
                    isActive
                      ? 'bg-white text-blue-600'
                      : 'text-white hover:bg-blue-700'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.name}</span>
                </Link>
              );
            })}
            
            {/* Botón de cerrar sesión */}
            <button
              onClick={handleLogout}
              className="flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium text-white bg-red-600 hover:bg-red-700 transition duration-150 ml-4"
            >
              <FaSignOutAlt className="w-4 h-4" />
              <span>Cerrar Sesión</span>
            </button>
          </div>

          {/* Botón de menú para móvil */}
          <div className="flex items-center md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-white hover:bg-blue-700 focus:outline-none transition duration-150"
            >
              {isOpen ? (
                <FaTimes className="h-6 w-6" />
              ) : (
                <FaBars className="h-6 w-6" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Menú móvil desplegable */}
      {isOpen && (
        <div className="md:hidden">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setIsOpen(false)}
                  className={`flex items-center space-x-3 px-3 py-3 rounded-md text-base font-medium transition duration-150 ${
                    isActive
                      ? 'bg-white text-blue-600'
                      : 'text-white hover:bg-blue-700'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{item.name}</span>
                </Link>
              );
            })}
            
            {/* Botón de cerrar sesión en móvil */}
            <button
              onClick={() => {
                setIsOpen(false);
                handleLogout();
              }}
              className="flex items-center space-x-3 px-3 py-3 rounded-md text-base font-medium text-white bg-red-600 hover:bg-red-700 transition duration-150 w-full"
            >
              <FaSignOutAlt className="w-5 h-5" />
              <span>Cerrar Sesión</span>
            </button>
          </div>
        </div>
      )}
    </nav>
  );
};

export default MenuSesion;
// src/components/Users/MenuUsuario.tsx
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Home, User, Users, MessageCircle, LogOut, Menu, X, Image } from 'lucide-react';

interface MenuUsuarioProps {
  onLogout: () => void;
}

const MenuUsuario: React.FC<MenuUsuarioProps> = ({ onLogout }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const menuItems = [
    { icon: Home, label: 'Inicio', path: '/principal' },
    { icon: User, label: 'Mi Perfil', path: '/perfil' },
    { icon: Users, label: 'Amigos', path: '/amigos' },
    { icon: MessageCircle, label: 'Chat', path: '/chat' },
    { icon: Image, label: 'Mis Publicaciones', path: '/mis-publicaciones' },
  ];

  const handleNavigation = (path: string) => {
    navigate(path);
    setIsMobileMenuOpen(false);
  };

  return (
    <>
      {/* Botón menú móvil */}
      <button
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 bg-red-600 p-2 rounded-lg"
      >
        {isMobileMenuOpen ? <X className="w-5 h-5 text-white" /> : <Menu className="w-5 h-5 text-white" />}
      </button>

      {/* Sidebar */}
      <div className={`
        fixed left-0 top-0 h-full w-64 bg-gradient-to-b from-black to-red-950/90 border-r border-red-500/30
        transform transition-transform duration-300 ease-in-out z-40
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="p-6">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-red-500 to-orange-500 bg-clip-text text-transparent">
            Red Social
          </h1>
          <p className="text-gray-400 text-sm mt-1">Facultad de Ingeniería</p>
        </div>

        <nav className="mt-8">
          {menuItems.map((item) => (
            <button
              key={item.path}
              onClick={() => handleNavigation(item.path)}
              className="w-full flex items-center space-x-3 px-6 py-3 text-gray-300 hover:bg-red-600/20 hover:text-red-400 transition group"
            >
              <item.icon className="w-5 h-5 group-hover:scale-110 transition" />
              <span>{item.label}</span>
            </button>
          ))}
          
          <div className="absolute bottom-8 left-0 right-0">
            <button
              onClick={onLogout}
              className="w-full flex items-center space-x-3 px-6 py-3 text-gray-300 hover:bg-red-600/20 hover:text-red-400 transition"
            >
              <LogOut className="w-5 h-5" />
              <span>Cerrar Sesión</span>
            </button>
          </div>
        </nav>
      </div>

      {/* Overlay para móvil */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}
    </>
  );
};

export default MenuUsuario;
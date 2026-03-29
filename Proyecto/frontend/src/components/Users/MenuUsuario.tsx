// src/components/Users/MenuUsuario.tsx
import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  Home, 
  User, 
  Users, 
  MessageCircle, 
  LogOut,
  Flame
} from 'lucide-react';

interface MenuUsuarioProps {
  onLogout: () => void;
}

const MenuUsuario: React.FC<MenuUsuarioProps> = ({ onLogout }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    { path: '/principal', icon: Home, label: 'Inicio' },
    { path: '/perfil', icon: User, label: 'Mi Perfil' },
    { path: '/amigos', icon: Users, label: 'Amigos' },
    { path: '/chat', icon: MessageCircle, label: 'Chat' },
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="fixed left-0 top-0 h-full w-64 bg-black/90 backdrop-blur-md border-r border-red-500/30 z-40">
      {/* Logo */}
      <div className="flex items-center space-x-2 p-6 border-b border-red-500/30">
        <div className="relative">
          <div className="absolute inset-0 bg-red-600 rounded-lg blur-md animate-pulse"></div>
          <div className="relative w-8 h-8 bg-gradient-to-br from-red-500 to-orange-600 rounded-lg flex items-center justify-center">
            <Flame className="w-5 h-5 text-white" />
          </div>
        </div>
        <span className="text-white font-bold text-xl tracking-tight">
          <span className="text-red-500">Semi</span>Social
        </span>
      </div>

      {/* Menú */}
      <nav className="p-4">
        {menuItems.map((item) => (
          <button
            key={item.path}
            onClick={() => navigate(item.path)}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition mb-2 ${
              isActive(item.path)
                ? 'bg-gradient-to-r from-red-600/20 to-orange-600/20 border border-red-500/50 text-red-400'
                : 'text-gray-400 hover:text-red-400 hover:bg-red-950/20'
            }`}
          >
            <item.icon className="w-5 h-5" />
            <span className="text-sm">{item.label}</span>
          </button>
        ))}
      </nav>

      {/* Botón de logout */}
      <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-red-500/30">
        <button
          onClick={onLogout}
          className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-950/20 transition"
        >
          <LogOut className="w-5 h-5" />
          <span className="text-sm">Cerrar Sesión</span>
        </button>
      </div>
    </div>
  );
};

export default MenuUsuario;
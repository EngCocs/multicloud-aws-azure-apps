import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  FaFilm, 
  FaUserEdit, 
  FaList,
  FaSignOutAlt
} from 'react-icons/fa';
import { MdMovie } from 'react-icons/md';

const MenuClient = ({ activeView }) => {
  const navigate = useNavigate();

  const menuItems = [
    { id: 'cartelera', icon: MdMovie, label: 'Cartelera', path: '/cliente/cartelera' },
    { id: 'perfil', icon: FaUserEdit, label: 'Editar Perfil', path: '/cliente/perfil' },
    { id: 'lista', icon: FaList, label: 'Mi Lista', path: '/cliente/lista' },
  ];

  const handleMenuClick = (path, id) => {
    navigate(path);
  };

  const handleLogout = () => {
    navigate('/');
  };

  return (
    <aside className="relative bg-gradient-to-b from-purple-950 via-purple-900 to-black w-64 flex-shrink-0 hidden md:flex md:flex-col border-r border-purple-700/30 shadow-2xl overflow-hidden min-h-screen">
      {/* Elementos decorativos de fondo */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-600 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-pink-600 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob animation-delay-2000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-indigo-600 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob animation-delay-4000"></div>
        <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-purple-800/30 to-transparent"></div>
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-black to-transparent"></div>
      </div>

      <div className="h-full flex flex-col py-6 relative z-10 flex-grow">
        {/* Logo o título del menú */}
        <div className="px-6 mb-8">
          <h2 className="text-xl font-bold bg-gradient-to-r from-white to-purple-200 bg-clip-text text-transparent drop-shadow-lg">
            Mi Cuenta
          </h2>
          <p className="text-purple-300 text-sm mt-1 drop-shadow-md">
            Cliente CloudCinema
          </p>
        </div>

        {/* Menú principal - 3 opciones */}
        <nav className="flex-1 px-4">
          <ul className="space-y-3">
            {menuItems.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.id}>
                  <button
                    onClick={() => handleMenuClick(item.path, item.id)}
                    className={`w-full flex items-center gap-4 px-4 py-3 rounded-lg transition transform hover:scale-105 ${
                      activeView === item.id
                        ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg shadow-purple-600/50'
                        : 'text-purple-200 hover:bg-purple-800/30 hover:text-white hover:shadow-lg hover:shadow-purple-600/20 backdrop-blur-sm'
                    }`}
                  >
                    <Icon className={`text-xl ${activeView === item.id ? 'animate-pulse' : ''}`} />
                    <span className="font-medium drop-shadow-md">{item.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>

          {/* Separador decorativo */}
          <div className="my-6 border-t border-gradient-to-r from-transparent via-purple-500/30 to-transparent"></div>

          {/* Información del usuario */}
          <div className="px-4 py-4 bg-purple-800/20 rounded-lg backdrop-blur-sm border border-purple-500/20">
            <p className="text-purple-200 text-xs">
              <span className="font-bold text-white">Usuario:</span> cliente@email.com
            </p>
            <p className="text-purple-200 text-xs mt-1">
              <span className="font-bold text-white">Plan:</span> Premium
            </p>
          </div>
        </nav>

        {/* Cerrar sesión - Ahora se pega al fondo */}
        <div className="px-4 mt-auto pt-6">
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-purple-200 hover:bg-gradient-to-r hover:from-red-600/20 hover:to-rose-600/20 hover:text-red-400 transition transform hover:scale-105 backdrop-blur-sm border border-transparent hover:border-red-500/30"
          >
            <FaSignOutAlt className="text-lg" />
            <span className="font-medium drop-shadow-md">Cerrar sesión</span>
          </button>
        </div>
      </div>

      {/* Menú móvil (inferior) */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-gradient-to-r from-purple-950 via-purple-900 to-black border-t border-purple-700/30 px-4 py-2 shadow-2xl z-50">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-20 -left-20 w-40 h-40 bg-purple-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20"></div>
          <div className="absolute -bottom-20 -right-20 w-40 h-40 bg-pink-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20"></div>
        </div>
        
        <div className="flex justify-around relative z-10">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => handleMenuClick(item.path, item.id)}
                className={`flex flex-col items-center p-2 rounded-lg transition transform hover:scale-110 ${
                  activeView === item.id
                    ? 'text-pink-400 drop-shadow-lg'
                    : 'text-purple-300 hover:text-white'
                }`}
              >
                <Icon className={`text-xl ${activeView === item.id ? 'animate-pulse' : ''}`} />
                <span className="text-xs mt-1 drop-shadow-md">{item.label}</span>
              </button>
            );
          })}
        </div>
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
      `}</style>
    </aside>
  );
};

export default MenuClient;
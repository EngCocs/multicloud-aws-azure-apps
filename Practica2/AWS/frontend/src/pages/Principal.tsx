import React from 'react';
import { 
  FaTasks, 
  FaCloudUploadAlt, 
  FaUsers
} from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import MenuPrincipal from '../components/MenuPrincipal';

const Principal: React.FC = () => {
  const navigate = useNavigate();

  const handleLoginClick = () => {
    navigate('/login');
  };

  const handleRegisterClick = () => {
    navigate('/registro');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-blue-950 to-black">
      <MenuPrincipal />
      
      {/* Efectos de fondo */}
      <div className="relative overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-800 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute top-40 left-40 w-80 h-80 bg-blue-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
        
        {/* Hero Section */}
        <div className="container mx-auto px-6 pt-16 relative z-10">
          <div className="text-center">
            <h1 className="text-5xl md:text-7xl font-bold text-white mb-6">
              TaskFlow + CloudDrive
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-blue-600 mt-2">
                Gestión Inteligente en la Nube
              </span>
            </h1>
            
            <p className="text-gray-300 text-xl mb-8 max-w-3xl mx-auto">
              Centraliza tus tareas y archivos en una sola plataforma. 
              Elimina la fragmentación y lleva el control completo de tu trabajo 
              con almacenamiento seguro en la nube.
            </p>

            {/* Estadísticas rápidas */}
            <div className="flex justify-center space-x-8 mb-12">
              <div className="text-center">
                <div className="text-3xl font-bold text-white">10K+</div>
                <div className="text-sm text-gray-400">Tareas Completadas</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-white">5K+</div>
                <div className="text-sm text-gray-400">Archivos Almacenados</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-white">1K+</div>
                <div className="text-sm text-gray-400">Usuarios Activos</div>
              </div>
            </div>

            {/* Botones de acción */}
            <div className="flex flex-col sm:flex-row justify-center space-y-4 sm:space-y-0 sm:space-x-4 mb-24">
              <button
                onClick={handleLoginClick}
                className="flex items-center justify-center space-x-2 bg-gradient-to-r from-blue-600 to-blue-800 hover:from-blue-700 hover:to-blue-900 text-white px-8 py-3 rounded-lg transition transform hover:scale-105 shadow-lg shadow-blue-500/25"
              >
                <FaTasks />
                <span>Acceder a mi cuenta</span>
              </button>
              <button
                onClick={handleRegisterClick}
                className="flex items-center justify-center space-x-2 bg-white/5 hover:bg-white/10 text-white px-8 py-3 rounded-lg border border-blue-500/30 hover:border-blue-500/50 transition transform hover:scale-105 backdrop-blur-sm"
              >
                <FaUsers />
                <span>Crear cuenta gratis</span>
              </button>
            </div>
          </div>
        </div>

        {/* Sección de Características Principales */}
        <div className="container mx-auto px-6 pb-16 relative z-10">
          <h2 className="text-3xl font-bold text-white text-center mb-4">
            Dos herramientas,{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-blue-600">
              una solución
            </span>
          </h2>
          
          <p className="text-gray-300 text-center mb-12 max-w-2xl mx-auto">
            TaskFlow para la gestión de tus tareas y CloudDrive para el almacenamiento de tus archivos,
            todo integrado en una plataforma moderna y escalable.
          </p>
          
          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {/* TaskFlow Card */}
            <div className="bg-gradient-to-br from-gray-900 to-black p-8 rounded-xl border border-blue-500/20 hover:border-blue-500/40 transition-all duration-300 text-center group shadow-xl">
              <div className="bg-gradient-to-br from-blue-600 to-blue-800 w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform shadow-lg shadow-blue-500/30">
                <FaTasks className="text-white text-4xl" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-3">TaskFlow</h3>
              <p className="text-gray-400">
                Gestiona tus tareas de manera eficiente. Crea, edita, completa y organiza tus actividades diarias.
              </p>
            </div>

            {/* CloudDrive Card */}
            <div className="bg-gradient-to-br from-gray-900 to-black p-8 rounded-xl border border-blue-500/20 hover:border-blue-500/40 transition-all duration-300 text-center group shadow-xl">
              <div className="bg-gradient-to-br from-blue-600 to-blue-800 w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform shadow-lg shadow-blue-500/30">
                <FaCloudUploadAlt className="text-white text-4xl" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-3">CloudDrive</h3>
              <p className="text-gray-400">
                Almacena y comparte tus archivos en la nube. Soporte para imágenes y documentos con URLs públicas.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Estilos para animaciones */}
      <style>{`
        @keyframes blob {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
          100% { transform: translate(0px, 0px) scale(1); }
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

export default Principal;
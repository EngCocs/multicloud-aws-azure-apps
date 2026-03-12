import React from 'react';
import { FaTasks, FaCloud, FaSmile } from 'react-icons/fa';
import MenuSesion from '../../components/sesion/MenuSesion';

const InicioSesion: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900">
      <MenuSesion />
      
      {/* Efectos de fondo */}
      <div className="relative overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
        
        <div className="container mx-auto px-6 py-16 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            {/* Mensaje de bienvenida */}
            <div className="bg-white/10 backdrop-blur-sm rounded-3xl p-12 border border-blue-500/20 shadow-2xl">
              <div className="flex justify-center mb-8">
                <div className="relative">
                  <div className="w-32 h-32 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-full flex items-center justify-center animate-pulse">
                    <FaSmile className="w-16 h-16 text-white" />
                  </div>
                  <div className="absolute -top-2 -right-2 w-12 h-12 bg-green-500 rounded-full flex items-center justify-center border-4 border-gray-900">
                    <span className="text-white text-xs font-bold">NUEVO</span>
                  </div>
                </div>
              </div>
              
              <h1 className="text-5xl md:text-6xl font-bold text-white mb-6">
                ¡Bienvenido a
                <span className="block text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400 mt-2">
                  TaskFlow + CloudDrive
                </span>
              </h1>
              
              <p className="text-2xl text-gray-300 mb-8">
                Nos alegra tenerte de vuelta. ¿Qué deseas hacer hoy?
              </p>
              
              <div className="flex flex-col sm:flex-row justify-center gap-4 mt-12">
                <div className="bg-blue-500/20 rounded-xl p-6 flex-1 max-w-xs mx-auto sm:mx-0">
                  <FaTasks className="w-10 h-10 text-blue-400 mx-auto mb-3" />
                  <h3 className="text-white font-semibold text-lg">Gestiona tus tareas</h3>
                  <p className="text-gray-400 text-sm mt-2">Organiza tu día a día</p>
                </div>
                
                <div className="bg-purple-500/20 rounded-xl p-6 flex-1 max-w-xs mx-auto sm:mx-0">
                  <FaCloud className="w-10 h-10 text-purple-400 mx-auto mb-3" />
                  <h3 className="text-white font-semibold text-lg">Administra archivos</h3>
                  <p className="text-gray-400 text-sm mt-2">Guarda y comparte documentos</p>
                </div>
              </div>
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
      `}</style>
    </div>
  );
};

export default InicioSesion;
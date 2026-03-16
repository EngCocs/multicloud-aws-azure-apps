import React, { useEffect, useState } from 'react';
import { FaTasks, FaCloud, FaSmile, FaUser } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import MenuSesion from '../../components/sesion/MenuSesion';
import { authApi } from '../../services';

const InicioSesion: React.FC = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState<string>('');
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    cargarDatosUsuario();
  }, []);

  const cargarDatosUsuario = async () => {
    const userId = localStorage.getItem('userId');
    const storedUsername = localStorage.getItem('username');
    
    if (storedUsername) {
      setUsername(storedUsername);
    }

    if (userId) {
      try {
        const userData = await authApi.getUser(parseInt(userId));
        setUsername(userData.username);
        setProfileImage(userData.profile_image_url);
        
        // Actualizar localStorage
        localStorage.setItem('username', userData.username);
      } catch (error) {
        console.error('Error cargando datos del usuario:', error);
      }
    }
    
    setLoading(false);
  };

  const getFirstLetter = () => {
    return username ? username.charAt(0).toUpperCase() : 'U';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900">
      <MenuSesion />
      
      {/* Efectos de fondo */}
      <div className="relative overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
        
        <div className="container mx-auto px-6 py-16 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <div className="bg-white/10 backdrop-blur-sm rounded-3xl p-12 border border-blue-500/20 shadow-2xl">
              
              {/* Avatar con foto de perfil */}
              <div className="flex flex-col items-center justify-center mb-8">
                <div className="relative mb-6">
                  {profileImage ? (
                    <img
                      src={profileImage}
                      alt={username}
                      className="w-40 h-40 rounded-full object-cover border-4 border-white/30 shadow-2xl transform hover:scale-105 transition-transform duration-300"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.onerror = null;
                        target.style.display = 'none';
                        // Mostrar el avatar con inicial si falla la imagen
                        const parent = target.parentElement;
                        if (parent) {
                          const fallbackDiv = document.createElement('div');
                          fallbackDiv.className = 'w-40 h-40 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-7xl font-bold text-white';
                          fallbackDiv.textContent = getFirstLetter();
                          parent.appendChild(fallbackDiv);
                        }
                      }}
                    />
                  ) : (
                    <div className="w-40 h-40 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center shadow-2xl border-4 border-white/30 transform hover:scale-105 transition-transform duration-300">
                      <span className="text-7xl font-bold text-white">
                        {getFirstLetter()}
                      </span>
                    </div>
                  )}
                  <div className="absolute -bottom-2 -right-2 w-14 h-14 bg-green-500 rounded-full flex items-center justify-center border-4 border-gray-900 animate-pulse">
                    <FaUser className="w-6 h-6 text-white" />
                  </div>
                </div>

                {/* Nombre del usuario */}
                <h1 className="text-6xl md:text-7xl font-bold text-white mb-4 tracking-tight">
                  {loading ? (
                    <span className="animate-pulse">Cargando...</span>
                  ) : (
                    <>
                      ¡Hola,{" "}
                      <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400">
                        {username}
                      </span>
                    </>
                  )}
                </h1>
                
                <p className="text-2xl text-gray-300 mb-4">
                  Bienvenido a tu espacio de trabajo
                </p>

                <div className="inline-flex items-center space-x-2 bg-gradient-to-r from-blue-500/20 to-purple-500/20 px-6 py-3 rounded-full border border-blue-500/30">
                  <FaSmile className="w-5 h-5 text-blue-400" />
                  <span className="text-blue-300 font-medium">Sesión iniciada correctamente</span>
                </div>
              </div>
              
              <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
                <span className="block text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400 mb-2">
                  TaskFlow + CloudDrive
                </span>
              </h2>
              
              <p className="text-2xl text-gray-300 mb-8">
                ¿Qué deseas hacer hoy?
              </p>
              
              {/* Tarjetas de acción */}
              <div className="flex flex-col sm:flex-row justify-center gap-6 mt-12">
                <div 
                  onClick={() => navigate('/sesion/tareas')}
                  className="bg-gradient-to-br from-blue-600/20 to-blue-800/20 rounded-xl p-8 flex-1 max-w-xs mx-auto sm:mx-0 hover:from-blue-600/30 hover:to-blue-800/30 transition-all duration-300 transform hover:scale-105 cursor-pointer group border border-blue-500/30"
                >
                  <div className="bg-blue-500/20 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-blue-500/30 transition-colors">
                    <FaTasks className="w-8 h-8 text-blue-400" />
                  </div>
                  <h3 className="text-white font-semibold text-xl mb-2">Gestiona tus tareas</h3>
                  <p className="text-gray-400 text-sm">Organiza tu día a día con TaskFlow</p>
                </div>
                
                <div 
                  onClick={() => navigate('/sesion/archivos')}
                  className="bg-gradient-to-br from-purple-600/20 to-pink-600/20 rounded-xl p-8 flex-1 max-w-xs mx-auto sm:mx-0 hover:from-purple-600/30 hover:to-pink-600/30 transition-all duration-300 transform hover:scale-105 cursor-pointer group border border-purple-500/30"
                >
                  <div className="bg-purple-500/20 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-purple-500/30 transition-colors">
                    <FaCloud className="w-8 h-8 text-purple-400" />
                  </div>
                  <h3 className="text-white font-semibold text-xl mb-2">Administra archivos</h3>
                  <p className="text-gray-400 text-sm">Guarda y comparte documentos en la nube</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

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
          animation-delay: 2000ms;
        }
      `}</style>
    </div>
  );
};

export default InicioSesion;
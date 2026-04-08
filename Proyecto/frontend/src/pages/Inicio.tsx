// src/pages/Inicio.tsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Shield,
  Eye,
  Globe,
  MessageSquare,
  Users,
  Zap,
  Flame
} from 'lucide-react';
import MenuPrincipal from '../components/Principal/MenuPrincipal';

const Inicio: React.FC = () => {
  const navigate = useNavigate();

  const handleLoginClick = () => {
    navigate('/login');
  };

  const handleRegisterClick = () => {
    navigate('/registro');
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-black to-red-950/30">
      <MenuPrincipal />
      
      {/* Hero Section - Con efecto fuego */}
      <section className="relative pt-24 pb-10 overflow-hidden">
        {/* Efectos de fuego/llamas */}
        <div className="absolute inset-0">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-red-600 rounded-full filter blur-3xl opacity-30 animate-pulse"></div>
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-orange-600 rounded-full filter blur-3xl opacity-20 animate-pulse animation-delay-1000"></div>
          <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-red-500 rounded-full filter blur-3xl opacity-20 animate-pulse animation-delay-2000"></div>
          
          {/* Partículas de fuego */}
          {[...Array(20)].map((_, i) => (
            <div
              key={i}
              className="absolute bg-gradient-to-t from-red-500 to-orange-400 rounded-full"
              style={{
                width: `${Math.random() * 3 + 1}px`,
                height: `${Math.random() * 8 + 2}px`,
                top: `${Math.random() * 100}%`,
                left: `${Math.random() * 100}%`,
                animation: `float-up ${Math.random() * 3 + 2}s linear infinite`,
                opacity: Math.random() * 0.6 + 0.2,
                animationDelay: `${Math.random() * 5}s`
              }}
            />
          ))}
        </div>

        <div className="container mx-auto px-6 relative z-10">
          <div className="text-center max-w-3xl mx-auto">
            {/* Badge con efecto fuego */}
            <div className="inline-flex items-center space-x-2 border border-red-500/30 rounded-full px-3 py-1 mb-4 bg-red-950/40 backdrop-blur-sm shadow-[0_0_10px_rgba(239,68,68,0.3)]">
              <Flame className="w-3 h-3 text-red-400" />
              <span className="text-xs text-gray-300 uppercase tracking-wider">Red Social Inteligente</span>
            </div>

            <h1 className="text-4xl md:text-6xl font-bold text-white mb-3 leading-tight">
              Conecta con
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-orange-500 to-red-600 drop-shadow-[0_0_15px_rgba(239,68,68,0.5)]">
                Inteligencia Artificial
              </span>
            </h1>
            
            <p className="text-gray-300 text-sm mb-6 max-w-xl mx-auto drop-shadow-[0_0_8px_rgba(0,0,0,0.5)]">
              Una red social que utiliza el poder de AWS para traducir, reconocer imágenes
              y conectar personas con tecnología de vanguardia.
            </p>

            {/* Botones con efecto fuego */}
            <div className="flex flex-col sm:flex-row justify-center gap-3 mb-8">
              <button
                onClick={handleRegisterClick}
                className="group flex items-center justify-center space-x-2 bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 text-white px-6 py-2 rounded-md transition transform hover:scale-105 text-sm shadow-lg shadow-red-600/40"
              >
                <span>Crear cuenta</span>
                <svg className="w-4 h-4 group-hover:translate-x-1 transition" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
              <button
                onClick={handleLoginClick}
                className="flex items-center justify-center space-x-2 border border-red-500/50 hover:border-red-500 text-white px-6 py-2 rounded-md transition text-sm hover:shadow-[0_0_10px_rgba(239,68,68,0.3)]"
              >
                <span>Iniciar sesión</span>
              </button>
            </div>

            {/* Stats con efecto fuego */}
            <div className="grid grid-cols-3 gap-6 max-w-md mx-auto border-t border-red-500/30 pt-5">
              <div className="text-center">
                <div className="text-xl font-bold text-white drop-shadow-[0_0_8px_rgba(239,68,68,0.5)]">1K+</div>
                <div className="text-[10px] text-gray-400 uppercase tracking-wider">Usuarios</div>
              </div>
              <div className="text-center">
                <div className="text-xl font-bold text-white drop-shadow-[0_0_8px_rgba(239,68,68,0.5)]">5K+</div>
                <div className="text-[10px] text-gray-400 uppercase tracking-wider">Publicaciones</div>
              </div>
              <div className="text-center">
                <div className="text-xl font-bold text-white drop-shadow-[0_0_8px_rgba(239,68,68,0.5)]">10+</div>
                <div className="text-[10px] text-gray-400 uppercase tracking-wider">Servicios AWS</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section - Con efecto fuego */}
      <section id="features" className="py-8 border-y border-red-500/20 bg-gradient-to-b from-black via-black to-red-950/20">
        <div className="container mx-auto px-6">
          <div className="text-center mb-6">
            <div className="inline-flex items-center space-x-2 mb-2">
              <Zap className="w-4 h-4 text-red-500" />
              <span className="text-red-500 text-xs uppercase tracking-wider drop-shadow-[0_0_4px_rgba(239,68,68,0.5)]">Características</span>
            </div>
            <h2 className="text-2xl font-bold text-white mb-1">
              Potenciado por <span className="text-red-500 drop-shadow-[0_0_8px_rgba(239,68,68,0.5)]">AWS</span>
            </h2>
            <p className="text-gray-500 text-xs">Servicios de inteligencia artificial y cloud computing</p>
          </div>

          <div className="grid md:grid-cols-3 gap-4 max-w-5xl mx-auto">
            {/* Cognito */}
            <div className="group text-center p-4 rounded-lg border border-red-500/20 hover:border-red-500/60 transition bg-black/60 hover:bg-red-950/20 hover:shadow-[0_0_15px_rgba(239,68,68,0.2)]">
              <div className="w-10 h-10 bg-gradient-to-br from-red-600/20 to-orange-600/20 rounded-lg flex items-center justify-center mx-auto mb-2 group-hover:scale-110 transition">
                <Shield className="w-5 h-5 text-red-500" />
              </div>
              <h3 className="text-sm font-semibold text-white mb-1">Autenticación Segura</h3>
              <p className="text-gray-400 text-xs">Cognito, verificación por correo y reconocimiento facial.</p>
            </div>

            {/* Rekognition */}
            <div className="group text-center p-4 rounded-lg border border-red-500/20 hover:border-red-500/60 transition bg-black/60 hover:bg-red-950/20 hover:shadow-[0_0_15px_rgba(239,68,68,0.2)]">
              <div className="w-10 h-10 bg-gradient-to-br from-red-600/20 to-orange-600/20 rounded-lg flex items-center justify-center mx-auto mb-2 group-hover:scale-110 transition">
                <Eye className="w-5 h-5 text-red-500" />
              </div>
              <h3 className="text-sm font-semibold text-white mb-1">Reconocimiento Visual</h3>
              <p className="text-gray-400 text-xs">Rekognition analiza imágenes y genera etiquetas.</p>
            </div>

            {/* Translate */}
            <div className="group text-center p-4 rounded-lg border border-red-500/20 hover:border-red-500/60 transition bg-black/60 hover:bg-red-950/20 hover:shadow-[0_0_15px_rgba(239,68,68,0.2)]">
              <div className="w-10 h-10 bg-gradient-to-br from-red-600/20 to-orange-600/20 rounded-lg flex items-center justify-center mx-auto mb-2 group-hover:scale-110 transition">
                <Globe className="w-5 h-5 text-red-500" />
              </div>
              <h3 className="text-sm font-semibold text-white mb-1">Traducción Instantánea</h3>
              <p className="text-gray-400 text-xs">Traduce publicaciones a múltiples idiomas.</p>
            </div>

            {/* Lex */}
            <div className="group text-center p-4 rounded-lg border border-red-500/20 hover:border-red-500/60 transition bg-black/60 hover:bg-red-950/20 hover:shadow-[0_0_15px_rgba(239,68,68,0.2)]">
              <div className="w-10 h-10 bg-gradient-to-br from-red-600/20 to-orange-600/20 rounded-lg flex items-center justify-center mx-auto mb-2 group-hover:scale-110 transition">
                <MessageSquare className="w-5 h-5 text-red-500" />
              </div>
              <h3 className="text-sm font-semibold text-white mb-1">Asistente Virtual</h3>
              <p className="text-gray-400 text-xs">Chatbot con Lex para consultas.</p>
            </div>

            {/* Chat */}
            <div className="group text-center p-4 rounded-lg border border-red-500/20 hover:border-red-500/60 transition bg-black/60 hover:bg-red-950/20 hover:shadow-[0_0_15px_rgba(239,68,68,0.2)]">
              <div className="w-10 h-10 bg-gradient-to-br from-red-600/20 to-orange-600/20 rounded-lg flex items-center justify-center mx-auto mb-2 group-hover:scale-110 transition">
                <MessageSquare className="w-5 h-5 text-red-500" />
              </div>
              <h3 className="text-sm font-semibold text-white mb-1">Chat en Tiempo Real</h3>
              <p className="text-gray-400 text-xs">Comunicación instantánea con amigos.</p>
            </div>

            {/* Social */}
            <div className="group text-center p-4 rounded-lg border border-red-500/20 hover:border-red-500/60 transition bg-black/60 hover:bg-red-950/20 hover:shadow-[0_0_15px_rgba(239,68,68,0.2)]">
              <div className="w-10 h-10 bg-gradient-to-br from-red-600/20 to-orange-600/20 rounded-lg flex items-center justify-center mx-auto mb-2 group-hover:scale-110 transition">
                <Users className="w-5 h-5 text-red-500" />
              </div>
              <h3 className="text-sm font-semibold text-white mb-1">Red Social Completa</h3>
              <p className="text-gray-400 text-xs">Publica, comenta, filtra y gestiona amigos.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Animaciones */}
      <style>{`
        @keyframes float-up {
          0% {
            transform: translateY(0) scale(1);
            opacity: 0;
          }
          20% {
            opacity: 0.8;
          }
          80% {
            opacity: 0.8;
          }
          100% {
            transform: translateY(-100px) scale(0.5);
            opacity: 0;
          }
        }
        
        .animation-delay-1000 {
          animation-delay: 1s;
        }
        
        .animation-delay-2000 {
          animation-delay: 2s;
        }
      `}</style>
    </div>
  );
};

export default Inicio;
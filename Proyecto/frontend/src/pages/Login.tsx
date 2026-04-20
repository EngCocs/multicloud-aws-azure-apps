// src/pages/Login.tsx
// Solo modifica el campo para que sea específicamente email
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogIn, Mail, Lock, Eye, EyeOff, Users, MessageCircle, Share2, AlertCircle, Camera } from 'lucide-react';
import MenuPrincipal from '../components/Principal/MenuPrincipal';
import CameraCapture from '../components/Camera/CameraCapture';
import { useAuth } from '../contexts/AuthContext';

const Login: React.FC = () => {
  const navigate = useNavigate();
  const { login, loginFacial } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [facialLoading, setFacialLoading] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    email: '',  // Usamos email
    password: '',
    rememberMe: false
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Enviamos el email como username (el backend acepta email o username)
      await login(formData.email, formData.password);
      
      if (formData.rememberMe) {
        localStorage.setItem('rememberMe', 'true');
      } else {
        localStorage.removeItem('rememberMe');
      }
      
      // La redirección ahora se maneja en el AuthContext
    } catch (err) {
      console.error('Error en login:', err);
      setError(err instanceof Error ? err.message : 'Error al iniciar sesión. Verifica tus credenciales.');
    } finally {
      setLoading(false);
    }
  };

  const fileToBase64 = async (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        const base64 = result?.split(',')[1];
        if (!base64) {
          reject(new Error('No se pudo convertir la imagen a base64'));
          return;
        }
        resolve(base64);
      };
      reader.onerror = () => reject(new Error('Error leyendo imagen capturada'));
      reader.readAsDataURL(file);
    });
  };

  const handleFacialCapture = async (file: File) => {
    setError('');
    setFacialLoading(true);

    try {
      const imageBase64 = await fileToBase64(file);
      await loginFacial(imageBase64);
      setShowCamera(false);
    } catch (err) {
      console.error('Error en login facial:', err);
      setError(err instanceof Error ? err.message : 'No se pudo realizar login facial.');
    } finally {
      setFacialLoading(false);
      setShowCamera(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-black to-red-950/30">
      <MenuPrincipal />

      {showCamera && (
        <CameraCapture
          onCapture={handleFacialCapture}
          onClose={() => setShowCamera(false)}
        />
      )}
      
      <section className="pt-24 pb-12">
        <div className="container mx-auto px-6 py-12">
          <div className="flex flex-wrap items-center justify-center lg:justify-between">
            
            {/* Left column - Iconos animados */}
            <div className="mb-12 md:mb-0 md:w-8/12 lg:w-6/12">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-red-600 to-orange-600 rounded-3xl filter blur-3xl opacity-20 animate-pulse"></div>
                
                <div className="relative bg-black/40 backdrop-blur-sm border border-red-500/20 rounded-3xl p-12">
                  <div className="grid grid-cols-2 gap-8">
                    <div className="text-center animate-float">
                      <div className="w-20 h-20 bg-gradient-to-br from-red-500 to-orange-600 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-lg shadow-red-600/30">
                        <Users className="w-10 h-10 text-white" />
                      </div>
                      <p className="text-gray-300 text-sm">Conecta con amigos</p>
                    </div>
                    
                    <div className="text-center animate-float animation-delay-1000">
                      <div className="w-20 h-20 bg-gradient-to-br from-red-500 to-orange-600 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-lg shadow-red-600/30">
                        <MessageCircle className="w-10 h-10 text-white" />
                      </div>
                      <p className="text-gray-300 text-sm">Chat en tiempo real</p>
                    </div>
                    
                    <div className="text-center animate-float animation-delay-2000">
                      <div className="w-20 h-20 bg-gradient-to-br from-red-500 to-orange-600 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-lg shadow-red-600/30">
                        <Share2 className="w-10 h-10 text-white" />
                      </div>
                      <p className="text-gray-300 text-sm">Comparte momentos</p>
                    </div>
                    
                    <div className="text-center animate-float animation-delay-3000">
                      <div className="w-20 h-20 bg-gradient-to-br from-red-500 to-orange-600 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-lg shadow-red-600/30">
                        <LogIn className="w-10 h-10 text-white" />
                      </div>
                      <p className="text-gray-300 text-sm">Accede fácilmente</p>
                    </div>
                  </div>
                  
                  <div className="text-center mt-8">
                    <h2 className="text-2xl font-bold text-white mb-2">¡Bienvenido de vuelta!</h2>
                    <p className="text-gray-400 text-sm">Inicia sesión para conectar con tus amigos</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right column - Formulario */}
            <div className="md:w-8/12 lg:ms-6 lg:w-5/12">
              <div className="bg-black/40 backdrop-blur-sm border border-red-500/20 rounded-xl p-8 shadow-2xl shadow-red-600/10">
                <div className="text-center mb-8">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-red-500 to-orange-600 rounded-2xl mb-4">
                    <LogIn className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-white">Iniciar Sesión</h3>
                  <p className="text-gray-400 text-sm mt-2">Accede a tu cuenta Semi-Social</p>
                </div>

                {error && (
                  <div className="mb-4 p-3 bg-red-500/20 border border-red-500/50 rounded-lg flex items-start space-x-2">
                    <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                    <p className="text-red-300 text-sm">{error}</p>
                  </div>
                )}

                <form onSubmit={handleSubmit}>
                  <div className="relative mb-6">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-red-400" />
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      className="w-full pl-10 pr-3 py-3 bg-black/50 border border-red-500/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition"
                      placeholder="correo@ejemplo.com"
                      required
                      disabled={loading}
                    />
                  </div>

                  <div className="relative mb-6">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-red-400" />
                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      className="w-full pl-10 pr-10 py-3 bg-black/50 border border-red-500/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition"
                      placeholder="Contraseña"
                      required
                      disabled={loading}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-red-400"
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>

                  <div className="mb-6 flex items-center justify-between">
                    <label className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="checkbox"
                        name="rememberMe"
                        checked={formData.rememberMe}
                        onChange={handleChange}
                        className="w-4 h-4 bg-black border border-red-500/30 rounded checked:bg-red-600 checked:border-red-600 focus:ring-red-500"
                        disabled={loading}
                      />
                      <span className="text-sm text-gray-400">Recordarme</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => navigate('/forgot-password')}
                      className="text-sm text-red-500 hover:text-red-400 transition hover:drop-shadow-[0_0_4px_rgba(239,68,68,0.5)]"
                    >
                      ¿Olvidaste tu contraseña?
                    </button>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 text-white py-3 rounded-lg font-semibold transition transform hover:scale-[1.02] shadow-lg shadow-red-600/30 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? (
                      <div className="flex items-center justify-center gap-2">
                        <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                        Iniciando sesión...
                      </div>
                    ) : (
                      'Iniciar Sesión'
                    )}
                  </button>

                  <button
                    type="button"
                    disabled={facialLoading || loading}
                    onClick={() => setShowCamera(true)}
                    className="w-full mt-3 bg-black/50 border border-red-500/30 hover:bg-red-950/50 text-white py-3 rounded-lg font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    <Camera className="w-5 h-5" />
                    {facialLoading ? 'Validando rostro...' : 'Iniciar con reconocimiento facial'}
                  </button>

                  <p className="text-center text-gray-400 text-sm mt-6">
                    ¿No tienes cuenta?{' '}
                    <button
                      type="button"
                      onClick={() => navigate('/registro')}
                      className="text-red-500 hover:text-red-400 font-semibold transition"
                      disabled={loading}
                    >
                      Regístrate aquí
                    </button>
                  </p>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
        .animate-float {
          animation: float 3s ease-in-out infinite;
        }
        .animation-delay-1000 {
          animation-delay: 1s;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-3000 {
          animation-delay: 3s;
        }
      `}</style>
    </div>
  );
};

export default Login;
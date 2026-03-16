import React, { useState } from 'react';
import { FaEye, FaEyeSlash, FaTasks, FaCloud, FaImage, FaFileAlt } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import MenuPrincipal from '../components/MenuPrincipal';
import { authApi } from '../services'; // Importar el servicio de autenticación
import { useNotification } from './../components/Notification';

const Login: React.FC = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { showNotification } = useNotification();
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      // Usar el servicio de autenticación en lugar de fetch directo
      const response = await authApi.login({
        username: formData.username,
        password: formData.password,
      });

      // Guardar el user_id en localStorage para usarlo en toda la aplicación
      if (response.user_id) {
        localStorage.setItem('userId', response.user_id.toString());
        localStorage.setItem('username', formData.username);
         showNotification(' Bienvenido Nuevamente', 'success', response.user_id);

      }

      
      
      // Redirigir a la página de inicio de sesión
      navigate('/sesion/inicio');
      
    } catch (error) {
      console.error('❌ Error en login:', error);
      showNotification(' Verifica tus credenciales', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegisterClick = () => {
    navigate('/registro');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-blue-950 to-black">
      <MenuPrincipal />
      
      <div className="grid grid-cols-1 md:grid-cols-12 relative overflow-hidden">
        {/* Columna izquierda - Formulario */}
        <div className="col-span-1 md:col-span-5 bg-gradient-to-br from-blue-900 via-blue-800 to-blue-950 text-white p-8 md:p-12 relative">
          {/* DEGRADADO MUY NOTORIO hacia la derecha */}
          <div className="absolute top-0 right-0 bottom-0 w-32 md:w-48 bg-gradient-to-l from-blue-900 via-blue-900/80 to-transparent z-10"></div>

          {/* Segundo degradado interno para más efecto */}
          <div className="absolute top-0 right-0 bottom-0 w-64 md:w-96 bg-gradient-to-l from-blue-900/60 via-blue-900/20 to-transparent z-5 blur-sm"></div>

          <div className="h-full flex flex-col justify-center max-w-md mx-auto relative z-20">
            {/* Logo */}
            <div className="mb-12">
              <div className="flex items-center gap-3 mb-4">
                <div className="relative w-14 h-14 bg-white rounded-xl flex items-center justify-center shadow-lg">
                  <FaTasks className="w-6 h-6 text-blue-700 absolute -top-1 -left-1" />
                  <FaCloud className="w-6 h-6 text-blue-700 absolute bottom-0 right-0" />
                  <div className="w-8 h-8"></div> {/* Espaciador */}
                </div>
                <div>
                  <h1 className="text-2xl font-bold">TaskFlow + CloudDrive</h1>
                  <p className="text-sm text-blue-200">Gestión inteligente en la nube</p>
                </div>
              </div>

              <h2 className="text-4xl font-bold mt-8">Iniciar Sesión</h2>
              <p className="text-blue-200 mt-3">Accede a tu espacio de trabajo</p>
            </div>

            {/* Mensaje de Error */}
            {error && (
              <div className="mb-6 p-4 bg-red-500/20 border border-red-500/50 rounded-xl">
                <div className="flex items-center gap-2">
                  <svg className="w-5 h-5 text-red-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <p className="text-sm text-red-100">{error}</p>
                </div>
              </div>
            )}

            {/* Formulario */}
            <form className="space-y-8" onSubmit={handleSubmit}>
              {/* Campo Usuario */}
              <div>
                <label className="block text-sm font-medium mb-3 text-blue-100">
                  Nombre de Usuario
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <svg className="h-5 w-5 text-blue-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                  <input
                    type="text"
                    name="username"
                    value={formData.username}
                    onChange={handleInputChange}
                    required
                    className="w-full bg-blue-800/40 border-2 border-blue-700/60 py-4 pl-10 pr-4 rounded-xl focus:border-blue-400 focus:ring-2 focus:ring-blue-400/30 outline-none transition placeholder-blue-300/60 shadow-inner text-white"
                    placeholder="usuario_ejemplo"
                    disabled={isLoading}
                  />
                </div>
              </div>

              {/* Campo Contraseña */}
              <div>
                <label className="block text-sm font-medium mb-3 text-blue-100">
                  Contraseña
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <svg className="h-5 w-5 text-blue-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                  </div>
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    required
                    className="w-full bg-blue-800/40 border-2 border-blue-700/60 py-4 pl-10 pr-12 rounded-xl focus:border-blue-400 focus:ring-2 focus:ring-blue-400/30 outline-none transition placeholder-blue-300/60 shadow-inner text-white"
                    placeholder="••••••••"
                    disabled={isLoading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-blue-300 hover:text-white transition"
                    disabled={isLoading}
                  >
                    {showPassword ? <FaEyeSlash className="h-5 w-5" /> : <FaEye className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              {/* Botón de Login */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-4 bg-white text-blue-900 hover:bg-blue-100 font-bold rounded-xl transition duration-300 shadow-lg hover:shadow-2xl disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center transform hover:-translate-y-0.5 active:translate-y-0"
              >
                {isLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-900 mr-3"></div>
                    Ingresando...
                  </>
                ) : (
                  'INGRESAR'
                )}
              </button>
            </form>

            {/* Enlace a registro */}
            <div className="mt-12 pt-8 border-t border-blue-700/50">
              <p className="text-center text-blue-200">
                ¿No tienes una cuenta?{' '}
                <button
                  type="button"
                  onClick={handleRegisterClick}
                  className="font-bold text-white hover:text-blue-100 underline transition hover:scale-105 inline-block"
                  disabled={isLoading}
                >
                  Regístrate aquí
                </button>
              </p>
            </div>
          </div>
        </div>

        {/* Columna derecha - Imagen */}
        <div className="col-span-1 md:col-span-7 relative min-h-[400px] md:min-h-[calc(100vh-80px)]">
          {/* Degradado desde la izquierda */}
          <div className="absolute top-0 left-0 bottom-0 w-32 md:w-48 bg-gradient-to-r from-blue-900/90 via-blue-900/70 to-transparent z-10"></div>

          {/* Segundo degradado */}
          <div className="absolute top-0 left-0 bottom-0 w-64 md:w-96 bg-gradient-to-r from-blue-900/60 via-blue-900/30 to-transparent z-5 blur-sm"></div>

          {/* Imagen de fondo */}
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage: "url('https://images.unsplash.com/photo-1558494949-ef010cbdcc31?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2068&q=80')"
            }}
          >
            {/* Overlays de gradiente */}
            <div className="absolute inset-0 bg-gradient-to-r from-blue-900/70 via-blue-900/40 to-transparent"></div>
            <div className="absolute inset-0 bg-gradient-to-b from-blue-900/20 via-transparent to-blue-900/30"></div>
            <div className="absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-transparent"></div>
          </div>

          {/* Contenido sobre la imagen */}
          <div className="relative z-20 h-full flex flex-col justify-end p-8 md:p-12 text-white">
            <div className="max-w-xl">
              <h3 className="text-3xl md:text-4xl font-bold mb-4 drop-shadow-2xl">
                Gestiona tus tareas y archivos en la nube
              </h3>
              <p className="text-lg md:text-xl text-blue-100 drop-shadow-lg mb-6">
                TaskFlow + CloudDrive combina la gestión de tareas con almacenamiento seguro en la nube para maximizar tu productividad.
              </p>

              {/* Features */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-8">
                <div className="flex items-start gap-3 bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
                  <div className="w-10 h-10 bg-white/30 rounded-full flex items-center justify-center">
                    <FaTasks className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-lg">TaskFlow</p>
                    <p className="text-sm text-blue-100 mt-1">Crea, edita y organiza tareas</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
                  <div className="w-10 h-10 bg-white/30 rounded-full flex items-center justify-center">
                    <FaCloud className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-lg">CloudDrive</p>
                    <p className="text-sm text-blue-100 mt-1">Almacena archivos en la nube</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
                  <div className="w-10 h-10 bg-white/30 rounded-full flex items-center justify-center">
                    <FaImage className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-lg">Imágenes</p>
                    <p className="text-sm text-blue-100 mt-1">Sube y visualiza imágenes</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
                  <div className="w-10 h-10 bg-white/30 rounded-full flex items-center justify-center">
                    <FaFileAlt className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-lg">Documentos</p>
                    <p className="text-sm text-blue-100 mt-1">Archivos de texto</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Indicadores */}
            <div className="flex items-center gap-3 mt-8">
              <div className="w-4 h-4 rounded-full bg-white shadow-lg animate-pulse"></div>
              <div className="w-3 h-3 rounded-full bg-white/60"></div>
              <div className="w-3 h-3 rounded-full bg-white/60"></div>
            </div>
          </div>
        </div>

        {/* Línea divisoria vertical */}
        <div className="absolute top-1/2 left-5/12 transform -translate-y-1/2 w-1 h-3/4 bg-gradient-to-b from-transparent via-blue-300/30 to-transparent z-30 hidden md:block"></div>
      </div>
    </div>
  );
};

export default Login;
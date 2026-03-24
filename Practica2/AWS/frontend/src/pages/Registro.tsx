import React, { useState } from 'react';
import { 
  FaEye, 
  FaEyeSlash, 
  FaTasks, 
  FaCloud, 
  FaImage, 
  FaFileAlt, 
  FaCloudUploadAlt,
  FaSpinner
} from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import MenuPrincipal from '../components/MenuPrincipal';
//import { authApi } from '../services';
import { authApi, uploadProfileImageToAWS } from '../services/api/endpoints/auth';
import { useNotification } from '../components/Notification';

const Registro: React.FC = () => {
  const navigate = useNavigate();
  const { showNotification } = useNotification();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: ''
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validar que es una imagen
      if (!file.type.startsWith('image/')) {
        showNotification('Por favor, selecciona una imagen válida', 'warning');
        return;
      }
      
      // Validar tamaño (máximo 5MB)
      if (file.size > 5 * 1024 * 1024) {
        showNotification('La imagen no debe superar los 5MB', 'warning');
        return;
      }
      
      setSelectedFile(file);
      
      // Crear preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const validateForm = () => {
    if (!formData.username.trim()) {
      showNotification('El nombre de usuario es requerido', 'error');
      return false;
    }
    
    if (formData.username.length < 3) {
      showNotification('El nombre de usuario debe tener al menos 3 caracteres', 'error');
      return false;
    }
    
    if (!formData.email.trim()) {
      showNotification('El correo electrónico es requerido', 'error');
      return false;
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      showNotification('Ingresa un correo electrónico válido', 'error');
      return false;
    }
    
    if (!formData.password) {
      showNotification('La contraseña es requerida', 'error');
      return false;
    }
    
    if (formData.password.length < 6) {
      showNotification('La contraseña debe tener al menos 6 caracteres', 'error');
      return false;
    }
    
    if (formData.password !== formData.confirmPassword) {
      showNotification('Las contraseñas no coinciden', 'error');
      return false;
    }
    
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setIsLoading(true);
    setError(null);

    try {
      let awsImageUrl = '';

      // PASO 1: Si hay una imagen, subirla PRIMERO a AWS
      if (selectedFile) {
        setUploadingImage(true);
        try {
          showNotification('Subiendo foto de perfil a AWS...', 'info', 2000);
          
          const uploadRes = await uploadProfileImageToAWS(selectedFile, (progress) => {
            console.log('Progreso AWS:', progress);
          });
          
          awsImageUrl = uploadRes.url; // URL pública de S3
          console.log('✅ Foto subida a AWS:', awsImageUrl);
        } catch (uploadError) {
          throw new Error('No se pudo subir la imagen a Amazon S3. El registro se canceló.');
        } finally {
          setUploadingImage(false);
        }
      }

      // PASO 2: Registrar usuario en el backend con la URL de AWS
      console.log('Enviando datos al backend:', {
        username: formData.username,
        profile_image_url: awsImageUrl
      });
      
      const response = await authApi.register({
        username: formData.username,
        email: formData.email,
        password: formData.password,
        profile_image_url: awsImageUrl, // <--- Enviamos la URL aquí
      });

      showNotification('¡Registro exitoso!', 'success');
      
      // Guardar datos en localStorage si es necesario
      if (response.user_id) {
        localStorage.setItem('userId', response.user_id.toString());
        localStorage.setItem('username', response.username || formData.username);
      }

      // Redirigir al login
      setTimeout(() => {
        navigate('/login');
      }, 2000);
      
    } catch (error) {
      console.error('Error en proceso:', error);
      const errorMessage = error instanceof Error ? error.message : 'Error al procesar el registro';
      setError(errorMessage);
      showNotification(errorMessage, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLoginClick = () => {
    navigate('/login');
  };

  const isFormDisabled = isLoading || uploadingImage;

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-blue-950 to-black">
      <MenuPrincipal />
      
      <div className="grid grid-cols-1 md:grid-cols-12 relative overflow-hidden">
        {/* Columna izquierda - Formulario */}
        <div className="col-span-1 md:col-span-5 bg-gradient-to-br from-blue-900 via-blue-800 to-blue-950 text-white p-8 md:p-12 relative">
          {/* DEGRADADOS */}
          <div className="absolute top-0 right-0 bottom-0 w-32 md:w-48 bg-gradient-to-l from-blue-900 via-blue-900/80 to-transparent z-10"></div>
          <div className="absolute top-0 right-0 bottom-0 w-64 md:w-96 bg-gradient-to-l from-blue-900/60 via-blue-900/20 to-transparent z-5 blur-sm"></div>

          <div className="h-full flex flex-col justify-center max-w-md mx-auto relative z-20">
            {/* Logo */}
            <div className="mb-8">
              <div className="flex items-center gap-3 mb-4">
                <div className="relative w-14 h-14 bg-white rounded-xl flex items-center justify-center shadow-lg">
                  <FaTasks className="w-6 h-6 text-blue-700 absolute -top-1 -left-1" />
                  <FaCloud className="w-6 h-6 text-blue-700 absolute bottom-0 right-0" />
                  <div className="w-8 h-8"></div>
                </div>
                <div>
                  <h1 className="text-2xl font-bold">TaskFlow + CloudDrive</h1>
                  <p className="text-sm text-blue-200">Gestión inteligente en la nube</p>
                </div>
              </div>

              <h2 className="text-4xl font-bold mt-6">Crear Cuenta</h2>
              <p className="text-blue-200 mt-3">Comienza a gestionar tus tareas y archivos</p>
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
            <form className="space-y-6" onSubmit={handleSubmit}>
              {/* Campo Imagen de Perfil */}
              <div className="flex flex-col items-center mb-4">
                <div className="mb-3 relative">
                  {previewImage ? (
                    <img 
                      src={previewImage} 
                      alt="Preview" 
                      className="h-28 w-28 rounded-full object-cover border-4 border-white shadow-lg"
                    />
                  ) : (
                    <div className="h-28 w-28 rounded-full bg-blue-800/60 flex items-center justify-center border-4 border-white/50">
                      <FaCloudUploadAlt className="h-12 w-12 text-blue-300" />
                    </div>
                  )}
                  {uploadingImage && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-full">
                      <FaSpinner className="w-8 h-8 text-white animate-spin" />
                    </div>
                  )}
                </div>
                
                <label className="cursor-pointer bg-white/10 hover:bg-white/20 text-white py-2 px-4 rounded-lg text-sm font-medium transition duration-150 border border-white/30">
                  <span>
                    {selectedFile ? 'Cambiar foto' : 'Subir foto de perfil'}
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/jpg,image/gif,image/webp"
                    onChange={handleImageChange}
                    className="hidden"
                    disabled={isFormDisabled}
                  />
                </label>
                
                {selectedFile && (
                  <p className="text-xs text-blue-300 mt-2 truncate max-w-[200px]">
                    {selectedFile.name}
                  </p>
                )}
                
                <p className="text-xs text-blue-300/60 mt-1">
                    Formatos: JPG, PNG, GIF, WEBP (Max. 5MB)
                </p>
              </div>

              {/* Campo Usuario */}
              <div>
                <label className="block text-sm font-medium mb-2 text-blue-100">
                  Nombre de usuario <span className="text-red-400">*</span>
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
                    minLength={3}
                    maxLength={50}
                    className="w-full bg-blue-800/40 border-2 border-blue-700/60 py-3 pl-10 pr-4 rounded-xl focus:border-blue-400 focus:ring-2 focus:ring-blue-400/30 outline-none transition placeholder-blue-300/60 shadow-inner text-white"
                    placeholder="usuario_ejemplo"
                    disabled={isFormDisabled}
                  />
                </div>
                <p className="text-xs text-blue-300/60 mt-1">
                  Mínimo 3 caracteres
                </p>
              </div>

              {/* Campo Email */}
              <div>
                <label className="block text-sm font-medium mb-2 text-blue-100">
                  Correo electrónico <span className="text-red-400">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <svg className="h-5 w-5 text-blue-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
                    </svg>
                  </div>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                    className="w-full bg-blue-800/40 border-2 border-blue-700/60 py-3 pl-10 pr-4 rounded-xl focus:border-blue-400 focus:ring-2 focus:ring-blue-400/30 outline-none transition placeholder-blue-300/60 shadow-inner text-white"
                    placeholder="tucorreo@ejemplo.com"
                    disabled={isFormDisabled}
                  />
                </div>
              </div>

              {/* Campo Contraseña */}
              <div>
                <label className="block text-sm font-medium mb-2 text-blue-100">
                  Contraseña <span className="text-red-400">*</span>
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
                    minLength={6}
                    className="w-full bg-blue-800/40 border-2 border-blue-700/60 py-3 pl-10 pr-12 rounded-xl focus:border-blue-400 focus:ring-2 focus:ring-blue-400/30 outline-none transition placeholder-blue-300/60 shadow-inner text-white"
                    placeholder="••••••••"
                    disabled={isFormDisabled}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-blue-300 hover:text-white transition"
                    disabled={isFormDisabled}
                  >
                    {showPassword ? <FaEyeSlash className="h-5 w-5" /> : <FaEye className="h-5 w-5" />}
                  </button>
                </div>
                <p className="text-xs text-blue-300/60 mt-1">
                  Mínimo 6 caracteres
                </p>
              </div>

              {/* Campo Confirmar Contraseña */}
              <div>
                <label className="block text-sm font-medium mb-2 text-blue-100">
                  Confirmar contraseña <span className="text-red-400">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <svg className="h-5 w-5 text-blue-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                  </div>
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleInputChange}
                    required
                    minLength={6}
                    className="w-full bg-blue-800/40 border-2 border-blue-700/60 py-3 pl-10 pr-12 rounded-xl focus:border-blue-400 focus:ring-2 focus:ring-blue-400/30 outline-none transition placeholder-blue-300/60 shadow-inner text-white"
                    placeholder="••••••••"
                    disabled={isFormDisabled}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-blue-300 hover:text-white transition"
                    disabled={isFormDisabled}
                  >
                    {showConfirmPassword ? <FaEyeSlash className="h-5 w-5" /> : <FaEye className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              {/* Botón de Registro */}
              <button
                type="submit"
                disabled={isFormDisabled}
                className="w-full py-3 bg-white text-blue-900 hover:bg-blue-100 font-bold rounded-xl transition duration-300 shadow-lg hover:shadow-2xl disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center transform hover:-translate-y-0.5 active:translate-y-0 mt-8"
              >
                {isLoading || uploadingImage ? (
                  <>
                    <FaSpinner className="animate-spin h-5 w-5 mr-3 text-blue-900" />
                    {uploadingImage ? 'Subiendo foto...' : 'Registrando...'}
                  </>
                ) : (
                  'REGISTRARSE'
                )}
              </button>
            </form>

            {/* Enlace a login */}
            <div className="mt-8 pt-6 border-t border-blue-700/50">
              <p className="text-center text-blue-200">
                ¿Ya tienes una cuenta?{' '}
                <button
                  type="button"
                  onClick={handleLoginClick}
                  className="font-bold text-white hover:text-blue-100 underline transition hover:scale-105 inline-block"
                  disabled={isFormDisabled}
                >
                  Inicia sesión aquí
                </button>
              </p>
            </div>
          </div>
        </div>

        {/* Columna derecha - Imagen */}
        <div className="col-span-1 md:col-span-7 relative min-h-[400px] md:min-h-[calc(100vh-80px)]">
          {/* Degradados */}
          <div className="absolute top-0 left-0 bottom-0 w-32 md:w-48 bg-gradient-to-r from-blue-900/90 via-blue-900/70 to-transparent z-10"></div>
          <div className="absolute top-0 left-0 bottom-0 w-64 md:w-96 bg-gradient-to-r from-blue-900/60 via-blue-900/30 to-transparent z-5 blur-sm"></div>

          {/* Imagen de fondo */}
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage: "url('https://images.unsplash.com/photo-1522071820081-009f0129c71c?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80')"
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
                Únete a TaskFlow + CloudDrive
              </h3>
              <p className="text-lg md:text-xl text-blue-100 drop-shadow-lg mb-6">
                Crea tu cuenta y comienza a organizar tus tareas y archivos en la nube de manera segura y eficiente.
              </p>

              {/* Features */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-8">
                <div className="flex items-start gap-3 bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
                  <div className="w-10 h-10 bg-white/30 rounded-full flex items-center justify-center flex-shrink-0">
                    <FaTasks className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-base">TaskFlow</p>
                    <p className="text-xs text-blue-100 mt-1">Gestión de tareas</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
                  <div className="w-10 h-10 bg-white/30 rounded-full flex items-center justify-center flex-shrink-0">
                    <FaCloud className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-base">CloudDrive</p>
                    <p className="text-xs text-blue-100 mt-1">Almacenamiento en nube</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
                  <div className="w-10 h-10 bg-white/30 rounded-full flex items-center justify-center flex-shrink-0">
                    <FaImage className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-base">Imágenes</p>
                    <p className="text-xs text-blue-100 mt-1">Sube y comparte</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
                  <div className="w-10 h-10 bg-white/30 rounded-full flex items-center justify-center flex-shrink-0">
                    <FaFileAlt className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-base">Documentos</p>
                    <p className="text-xs text-blue-100 mt-1">Archivos de texto</p>
                  </div>
                </div>
              </div>

              {/* Beneficios */}
              <div className="mt-6 bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10">
                <p className="text-sm text-blue-100">
                  <span className="font-bold text-white">✓</span> Contraseñas encriptadas
                </p>
                <p className="text-sm text-blue-100 mt-2">
                  <span className="font-bold text-white">✓</span> Almacenamiento seguro en la nube
                </p>
                <p className="text-sm text-blue-100 mt-2">
                  <span className="font-bold text-white">✓</span> Multi-proveedor cloud (AWS + Azure)
                </p>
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

export default Registro;

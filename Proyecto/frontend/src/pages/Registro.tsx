// src/pages/Registro.tsx
import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserPlus, User, Mail, Lock, Camera, Shield, Eye, EyeOff, Upload, X } from 'lucide-react';
import MenuPrincipal from '../components/Principal/MenuPrincipal';
import CameraCapture from '../components/Camera/CameraCapture';

const Registro: React.FC = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const [fotoPreview, setFotoPreview] = useState<string | null>(null);
  const [fotoFile, setFotoFile] = useState<File | null>(null);
  const [formData, setFormData] = useState({
    nombre: '',
    email: '',
    password: '',
    confirmPassword: '',
    dpi: ''
  });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors(prev => ({ ...prev, [name]: '' }));
    }
    setError('');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validar tipo de archivo
    if (!file.type.startsWith('image/')) {
      setFieldErrors(prev => ({ ...prev, fotografia: 'Solo se permiten imágenes' }));
      return;
    }

    // Validar tamaño (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setFieldErrors(prev => ({ ...prev, fotografia: 'La imagen no debe exceder 5MB' }));
      return;
    }

    setFotoFile(file);
    const preview = URL.createObjectURL(file);
    setFotoPreview(preview);
    setFieldErrors(prev => ({ ...prev, fotografia: '' }));
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleCameraClick = () => {
    setFotoPreview(null);
    setFotoFile(null);
    setShowCamera(true);
    setFieldErrors(prev => ({ ...prev, fotografia: '' }));
  };

  const handlePhotoCapture = (photoFile: File) => {
    setFotoFile(photoFile);
    const preview = URL.createObjectURL(photoFile);
    setFotoPreview(preview);
    setShowCamera(false);
    setFieldErrors(prev => ({ ...prev, fotografia: '' }));
  };

  const removeImage = () => {
    if (fotoPreview) {
      URL.revokeObjectURL(fotoPreview);
    }
    setFotoPreview(null);
    setFotoFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};
    
    if (!formData.nombre.trim()) {
      errors.nombre = 'El nombre es obligatorio';
    }
    
    if (!formData.email.trim()) {
      errors.email = 'El correo es obligatorio';
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email)) {
        errors.email = 'Ingresa un correo válido';
      }
    }
    
    if (!formData.dpi.trim()) {
      errors.dpi = 'El DPI es obligatorio';
    } else if (!/^\d{13}$/.test(formData.dpi)) {
      errors.dpi = 'El DPI debe tener 13 dígitos';
    }
    
    if (!formData.password) {
      errors.password = 'La contraseña es obligatoria';
    } else if (formData.password.length < 6) {
      errors.password = 'La contraseña debe tener al menos 6 caracteres';
    }
    
    if (!formData.confirmPassword) {
      errors.confirmPassword = 'Confirma tu contraseña';
    } else if (formData.password !== formData.confirmPassword) {
      errors.confirmPassword = 'Las contraseñas no coinciden';
    }
    
    if (!fotoFile) {
      errors.fotografia = 'La foto de perfil es obligatoria';
    }
    
    return errors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setError('Por favor corrige los errores en el formulario');
      return;
    }

    setLoading(true);

    try {
      const form = new FormData();
      form.append('correo', formData.email);
      form.append('nombre', formData.nombre);
      form.append('password', formData.password);
      form.append('dpi', formData.dpi);
      if (fotoFile) {
        form.append('foto', fotoFile);
      }

      console.log('Enviando datos de registro:', {
        correo: formData.email,
        nombre: formData.nombre,
        dpi: formData.dpi,
        tieneFoto: !!fotoFile
      });

      // Aquí irá la llamada al servicio de registro
      // const response = await authService.register(form);

      setSuccessMessage('¡Registro exitoso! Redirigiendo al login...');
      
      setTimeout(() => {
        navigate('/login');
      }, 2000);

    } catch (err) {
      console.error('Error en registro:', err);
      setError('Error al registrar usuario. Intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-black to-red-950/30">
      <MenuPrincipal />
      
      {/* Modal de cámara */}
      {showCamera && (
        <CameraCapture
          onCapture={handlePhotoCapture}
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
                        <UserPlus className="w-10 h-10 text-white" />
                      </div>
                      <p className="text-gray-300 text-sm">Únete gratis</p>
                    </div>
                    
                    <div className="text-center animate-float animation-delay-1000">
                      <div className="w-20 h-20 bg-gradient-to-br from-red-500 to-orange-600 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-lg shadow-red-600/30">
                        <Camera className="w-10 h-10 text-white" />
                      </div>
                      <p className="text-gray-300 text-sm">Foto de perfil</p>
                    </div>
                    
                    <div className="text-center animate-float animation-delay-2000">
                      <div className="w-20 h-20 bg-gradient-to-br from-red-500 to-orange-600 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-lg shadow-red-600/30">
                        <Shield className="w-10 h-10 text-white" />
                      </div>
                      <p className="text-gray-300 text-sm">Seguridad</p>
                    </div>
                    
                    <div className="text-center animate-float animation-delay-3000">
                      <div className="w-20 h-20 bg-gradient-to-br from-red-500 to-orange-600 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-lg shadow-red-600/30">
                        <Mail className="w-10 h-10 text-white" />
                      </div>
                      <p className="text-gray-300 text-sm">Verificación por email</p>
                    </div>
                  </div>
                  
                  <div className="text-center mt-8">
                    <h2 className="text-2xl font-bold text-white mb-2">¡Únete a Semi-Social!</h2>
                    <p className="text-gray-400 text-sm">Crea tu cuenta y comienza a conectar</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right column - Formulario */}
            <div className="md:w-8/12 lg:ms-6 lg:w-5/12">
              <div className="bg-black/40 backdrop-blur-sm border border-red-500/20 rounded-xl p-8 shadow-2xl shadow-red-600/10">
                <div className="text-center mb-8">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-red-500 to-orange-600 rounded-2xl mb-4">
                    <UserPlus className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-white">Crear Cuenta</h3>
                  <p className="text-gray-400 text-sm mt-2">Regístrate gratis en Semi-Social</p>
                </div>

                {/* Mensajes de error/success */}
                {error && (
                  <div className="mb-4 p-3 bg-red-500/20 border border-red-500/50 rounded-lg text-red-300 text-sm">
                    {error}
                  </div>
                )}
                {successMessage && (
                  <div className="mb-4 p-3 bg-green-500/20 border border-green-500/50 rounded-lg text-green-300 text-sm">
                    {successMessage}
                  </div>
                )}

                <form onSubmit={handleSubmit}>
                  {/* Foto de perfil */}
                  <div className="mb-6">
                    <label className="block text-gray-300 text-sm mb-2">Foto de perfil</label>
                    <div className="flex items-center gap-4">
                      {/* Preview de foto */}
                      <div className="w-20 h-20 rounded-full bg-gradient-to-br from-red-500 to-orange-600 p-0.5">
                        <div className="w-full h-full rounded-full bg-black overflow-hidden">
                          {fotoPreview ? (
                            <img 
                              src={fotoPreview} 
                              alt="Preview" 
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <User className="w-8 h-8 text-gray-500" />
                            </div>
                          )}
                        </div>
                      </div>
                      
                      {/* Botones */}
                      <div className="flex gap-2 flex-1">
                        <button
                          type="button"
                          onClick={handleCameraClick}
                          className="flex-1 bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 text-white px-3 py-2 rounded-lg text-sm transition flex items-center justify-center gap-2"
                        >
                          <Camera className="w-4 h-4" />
                          Cámara
                        </button>
                        
                        <button
                          type="button"
                          onClick={handleUploadClick}
                          className="flex-1 bg-black/50 hover:bg-red-950/50 text-white px-3 py-2 rounded-lg text-sm transition flex items-center justify-center gap-2 border border-red-500/30"
                        >
                          <Upload className="w-4 h-4" />
                          Subir
                        </button>
                        
                        {fotoPreview && (
                          <button
                            type="button"
                            onClick={removeImage}
                            className="p-2 bg-red-600/50 hover:bg-red-600 text-white rounded-lg transition"
                            title="Eliminar foto"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                    {fieldErrors.fotografia && (
                      <p className="text-red-400 text-xs mt-1">{fieldErrors.fotografia}</p>
                    )}
                  </div>

                  {/* Nombre */}
                  <div className="relative mb-6">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-red-400" />
                    <input
                      type="text"
                      name="nombre"
                      value={formData.nombre}
                      onChange={handleChange}
                      className={`w-full pl-10 pr-3 py-3 bg-black/50 border rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition ${
                        fieldErrors.nombre ? 'border-red-500' : 'border-red-500/30'
                      }`}
                      placeholder="Nombre completo"
                    />
                    {fieldErrors.nombre && (
                      <p className="text-red-400 text-xs mt-1">{fieldErrors.nombre}</p>
                    )}
                  </div>

                  {/* Email */}
                  <div className="relative mb-6">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-red-400" />
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      className={`w-full pl-10 pr-3 py-3 bg-black/50 border rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition ${
                        fieldErrors.email ? 'border-red-500' : 'border-red-500/30'
                      }`}
                      placeholder="correo@ejemplo.com"
                    />
                    {fieldErrors.email && (
                      <p className="text-red-400 text-xs mt-1">{fieldErrors.email}</p>
                    )}
                  </div>

                  {/* DPI */}
                  <div className="relative mb-6">
                    <Shield className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-red-400" />
                    <input
                      type="text"
                      name="dpi"
                      value={formData.dpi}
                      onChange={handleChange}
                      className={`w-full pl-10 pr-3 py-3 bg-black/50 border rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition ${
                        fieldErrors.dpi ? 'border-red-500' : 'border-red-500/30'
                      }`}
                      placeholder="Número de DPI (13 dígitos)"
                    />
                    {fieldErrors.dpi && (
                      <p className="text-red-400 text-xs mt-1">{fieldErrors.dpi}</p>
                    )}
                  </div>

                  {/* Contraseña */}
                  <div className="relative mb-6">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-red-400" />
                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      className={`w-full pl-10 pr-10 py-3 bg-black/50 border rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition ${
                        fieldErrors.password ? 'border-red-500' : 'border-red-500/30'
                      }`}
                      placeholder="Contraseña"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-red-400"
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                    {fieldErrors.password && (
                      <p className="text-red-400 text-xs mt-1">{fieldErrors.password}</p>
                    )}
                  </div>

                  {/* Confirmar Contraseña */}
                  <div className="relative mb-6">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-red-400" />
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      className={`w-full pl-10 pr-10 py-3 bg-black/50 border rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition ${
                        fieldErrors.confirmPassword ? 'border-red-500' : 'border-red-500/30'
                      }`}
                      placeholder="Confirmar contraseña"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-red-400"
                    >
                      {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                    {fieldErrors.confirmPassword && (
                      <p className="text-red-400 text-xs mt-1">{fieldErrors.confirmPassword}</p>
                    )}
                  </div>

                  {/* Botón de registro */}
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 text-white py-3 rounded-lg font-semibold transition transform hover:scale-[1.02] shadow-lg shadow-red-600/30 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? (
                      <div className="flex items-center justify-center gap-2">
                        <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                        Registrando...
                      </div>
                    ) : (
                      'Crear cuenta'
                    )}
                  </button>

                  {/* Login link */}
                  <p className="text-center text-gray-400 text-sm mt-6">
                    ¿Ya tienes cuenta?{' '}
                    <button
                      type="button"
                      onClick={() => navigate('/login')}
                      className="text-red-500 hover:text-red-400 font-semibold transition"
                    >
                      Inicia sesión aquí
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

export default Registro;
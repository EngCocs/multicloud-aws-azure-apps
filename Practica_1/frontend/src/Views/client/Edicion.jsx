// frontend/src/Views/client/Edicion.jsx
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../../components/client/Header';
import MenuClient from '../../components/client/MenuClient';
import userService from '../../services/userService';
import authService from '../../services/authService';

const Edicion = () => {
  const navigate = useNavigate();
  const [activeView] = useState('perfil');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showPasswordConfirm, setShowPasswordConfirm] = useState(false);
  const [fotoPreview, setFotoPreview] = useState('');
  const [fotoFile, setFotoFile] = useState(null);
  const [formData, setFormData] = useState({
    nombre: '',
    email: '',
    currentPassword: ''
  });
  
  const fileInputRef = useRef(null);

  const currentUser = authService.getCurrentUser();

  // useEffect corregido - con dependencia específica
  useEffect(() => {
    if (currentUser) {
      setFormData(prev => {
        if (prev.nombre === currentUser.nombre && prev.email === currentUser.correo) {
          return prev;
        }
        return {
          nombre: currentUser.nombre || '',
          email: currentUser.correo || '',
          currentPassword: ''
        };
      });
      
      setFotoPreview(prev => {
        const newPreview = `https://via.placeholder.com/150/6b46c1/ffffff?text=${currentUser.nombre?.charAt(0) || 'U'}`;
        if (prev === newPreview) return prev;
        return newPreview;
      });
      
    } else {
      navigate('/login');
    }
  }, [currentUser?.id_usuario, navigate]); // Usar id_usuario específico

  // Manejadores de eventos
  const handleFileUpload = useCallback(async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setError('');
      
      if (!file.type.startsWith('image/')) {
        setError('Por favor selecciona una imagen válida');
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        setError('La imagen no debe superar los 5MB');
        return;
      }

      setFotoFile(file);

      const reader = new FileReader();
      reader.onloadend = () => {
        setFotoPreview(reader.result);
      };
      reader.readAsDataURL(file);

    } catch (err) {
      setError(err.message || 'Error al procesar la imagen');
    }
  }, []);

  const handleUploadClick = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setError('');
    setSuccess('');
  }, []);

  const handleSaveChanges = useCallback(async () => {
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      if (!formData.currentPassword) {
        setError('Debes ingresar tu contraseña actual');
        setLoading(false);
        return;
      }

      if (!formData.nombre.trim()) {
        setError('El nombre no puede estar vacío');
        setLoading(false);
        return;
      }

      const isValid = await userService.verifyPassword(formData.currentPassword);
      
      if (!isValid) {
        setError('Contraseña incorrecta');
        setLoading(false);
        return;
      }

      let fotoUrl = null;
      if (fotoFile) {
        const uploadResult = await userService.uploadProfilePhoto(fotoFile);
        fotoUrl = uploadResult.url;
      }

      const updateData = {
        nombre: formData.nombre,
        currentPassword: formData.currentPassword,
        ...(fotoUrl && { foto_url: fotoUrl })
      };

      const result = await userService.updateProfile(updateData);

      setSuccess('✅ Perfil actualizado correctamente');
      
      setFormData(prev => ({ ...prev, currentPassword: '' }));
      
      if (result.user) {
        localStorage.setItem('userName', result.user.nombre);
      }

      setTimeout(() => {
        setSuccess('');
      }, 3000);

    } catch (err) {
      console.error('Error:', err);
      setError(err.error || 'Error al guardar los cambios');
    } finally {
      setLoading(false);
    }
  }, [formData.nombre, formData.currentPassword, fotoFile]);

  if (!currentUser) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-950 via-purple-900 to-black relative overflow-hidden">
      {/* Elementos decorativos */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-pink-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
      </div>

      <Header />
      
      <div className="flex relative z-10">
        <MenuClient activeView={activeView} />
        
        <main className="flex-1 p-6 md:p-8">
          <div className="max-w-3xl mx-auto">
            {/* Header */}
            <div className="mb-8">
              <h2 className="text-3xl font-bold text-white drop-shadow-md">Editar Perfil</h2>
              <p className="text-purple-200 mt-2">Modifica tu información personal</p>
            </div>
            
            {/* Mensajes */}
            {error && (
              <div className="mb-6 p-4 bg-red-500/20 border border-red-500/50 rounded-lg text-red-200">
                {error}
              </div>
            )}

            {success && (
              <div className="mb-6 p-4 bg-green-500/20 border border-green-500/50 rounded-lg text-green-200">
                {success}
              </div>
            )}
            
            {/* Formulario */}
            <div className="bg-gradient-to-br from-purple-900/50 to-purple-800/30 backdrop-blur-sm rounded-2xl p-8 border border-purple-500/30 shadow-2xl">
              <div className="flex flex-col md:flex-row gap-8">
                {/* Foto de perfil */}
                <div className="flex flex-col items-center">
                  <div className="relative group">
                    <div className="w-32 h-32 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 p-1">
                      <div className="w-full h-full rounded-full bg-purple-900 overflow-hidden">
                        <img 
                          src={fotoPreview || `https://via.placeholder.com/150/6b46c1/ffffff?text=${currentUser.nombre?.charAt(0) || 'U'}`}
                          alt="Perfil" 
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>
                    <button 
                      onClick={handleUploadClick}
                      disabled={loading}
                      className="absolute bottom-0 right-0 bg-gradient-to-r from-purple-600 to-pink-600 p-2 rounded-full text-white shadow-lg hover:scale-110 transition disabled:opacity-50"
                      title="Cambiar foto"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                    </button>
                  </div>
                  <p className="text-purple-200 text-sm mt-3">Haz clic para cambiar foto</p>
                  
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                    disabled={loading}
                  />
                </div>
                
                {/* Formulario */}
                <div className="flex-1 space-y-5">
                  <div>
                    <label className="block text-purple-200 text-sm font-medium mb-2">
                      Nombre completo
                    </label>
                    <input
                      type="text"
                      name="nombre"
                      value={formData.nombre}
                      onChange={handleChange}
                      disabled={loading}
                      className="w-full px-4 py-3 bg-purple-900/30 border border-purple-500/30 rounded-lg text-white placeholder-purple-300 focus:border-pink-500 focus:outline-none focus:ring-2 focus:ring-pink-500/50 transition disabled:opacity-50"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-purple-200 text-sm font-medium mb-2">
                      Correo electrónico
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      disabled
                      className="w-full px-4 py-3 bg-purple-900/20 border border-purple-500/20 rounded-lg text-gray-400 cursor-not-allowed"
                    />
                    <p className="text-purple-300 text-xs mt-1">El correo no se puede modificar</p>
                  </div>
                  
                  <div className="pt-4 border-t border-purple-500/30">
                    <label className="block text-purple-200 text-sm font-medium mb-3">
                      Verifica tu identidad
                    </label>
                    <div className="relative">
                      <input
                        type={showPasswordConfirm ? "text" : "password"}
                        name="currentPassword"
                        value={formData.currentPassword}
                        onChange={handleChange}
                        placeholder="Contraseña actual"
                        disabled={loading}
                        className="w-full px-4 py-3 bg-purple-900/30 border border-purple-500/30 rounded-lg text-white placeholder-purple-300 focus:border-pink-500 focus:outline-none focus:ring-2 focus:ring-pink-500/50 transition pr-12 disabled:opacity-50"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPasswordConfirm(!showPasswordConfirm)}
                        disabled={loading}
                        className="absolute inset-y-0 right-0 pr-3 flex items-center text-purple-400 hover:text-pink-400 disabled:opacity-50"
                      >
                        {showPasswordConfirm ? (
                          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                        ) : (
                          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                          </svg>
                        )}
                      </button>
                    </div>
                    <p className="text-purple-300 text-xs mt-2">
                      * Necesario para guardar los cambios
                    </p>
                  </div>
                  
                  <button 
                    onClick={handleSaveChanges}
                    disabled={loading}
                    className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-6 py-3 rounded-lg font-medium transition transform hover:scale-105 shadow-lg disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <>
                        <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                        </svg>
                        GUARDANDO...
                      </>
                    ) : (
                      'GUARDAR CAMBIOS'
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>

      <style>{`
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
      `}</style>
    </div>
  );
};

export default Edicion;
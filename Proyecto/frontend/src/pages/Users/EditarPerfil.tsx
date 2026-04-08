// src/pages/Users/EditarPerfil.tsx
import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Shield, Camera, Upload, X, Save, Eye, EyeOff, AlertCircle } from 'lucide-react';
import MenuUsuario from '../../components/Users/MenuUsuario';
import CameraCapture from '../../components/Camera/CameraCapture';
import { perfilService } from '../../services/perfil.service';
import { authService } from '../../services/auth.service';

const EditarPerfil: React.FC = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showCamera, setShowCamera] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [fotoPreview, setFotoPreview] = useState<string | null>(null);
  const [fotoFile, setFotoFile] = useState<File | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    nombreCompleto: '',
    dpi: '',
    password: ''
  });
  const [usuarioId, setUsuarioId] = useState<number | null>(null);

  // Cargar datos del usuario al iniciar
  useEffect(() => {
    cargarPerfil();
  }, []);

  const cargarPerfil = async () => {
    const id = authService.getCurrentUserId();
    if (!id) {
      navigate('/login');
      return;
    }

    setUsuarioId(parseInt(id));
    setLoading(true);
    setError('');

    try {
      const perfil = await perfilService.obtenerPerfil(parseInt(id));
      
      setFormData({
        nombreCompleto: perfil.nombre_completo || '',
        dpi: perfil.dpi || '',
        password: ''
      });
      
      if (perfil.foto_perfil_url && perfil.foto_perfil_url !== 'null') {
        setFotoPreview(perfil.foto_perfil_url);
      }
    } catch (err: any) {
      console.error('Error cargando perfil:', err);
      setError(err.message || 'Error al cargar el perfil');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setError('');
    setSuccess('');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Solo se permiten imágenes');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('La imagen no debe exceder 5MB');
      return;
    }

    setFotoFile(file);
    const preview = URL.createObjectURL(file);
    setFotoPreview(preview);
  };

  const handleCameraClick = () => {
    setShowCamera(true);
  };

  const handlePhotoCapture = (photoFile: File) => {
    setFotoFile(photoFile);
    const preview = URL.createObjectURL(photoFile);
    setFotoPreview(preview);
    setShowCamera(false);
  };

  const removeImage = () => {
    if (fotoPreview && !fotoPreview.startsWith('http')) {
      URL.revokeObjectURL(fotoPreview);
    }
    setFotoPreview(null);
    setFotoFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    
    if (!formData.password) {
      setError('Debes ingresar tu contraseña para confirmar los cambios');
      return;
    }

    if (!usuarioId) {
      setError('Usuario no identificado');
      return;
    }

    setSaving(true);

    try {
      let fotoUrl = '';
      
      // Si hay una nueva foto, subirla primero
      if (fotoFile) {
        fotoUrl = await perfilService.subirFotoPerfil(fotoFile);
      }

      // Actualizar perfil
      const updateData: any = {
        password: formData.password
      };
      
      if (formData.nombreCompleto) {
        updateData.nombre_completo = formData.nombreCompleto;
      }
      
      if (formData.dpi) {
        updateData.dpi = formData.dpi;
      }
      
      if (fotoUrl) {
        updateData.foto_perfil_url = fotoUrl;
      }

      await perfilService.actualizarPerfil(usuarioId, updateData);
      
      setSuccess('Perfil actualizado correctamente');
      
      // Limpiar contraseña del formulario
      setFormData(prev => ({ ...prev, password: '' }));
      
      // Recargar datos actualizados
      await cargarPerfil();
      
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      console.error('Error actualizando perfil:', err);
      setError(err.message || 'Error al actualizar perfil');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    navigate('/');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-black via-black to-red-950/30 flex items-center justify-center">
        <div className="text-white text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-500 mx-auto mb-4"></div>
          <p>Cargando perfil...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-black to-red-950/30">
      <MenuUsuario onLogout={handleLogout} />
      
      {showCamera && (
        <CameraCapture
          onCapture={handlePhotoCapture}
          onClose={() => setShowCamera(false)}
        />
      )}

      <div className="ml-64">
        <div className="container mx-auto px-6 py-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-white">Editar Perfil</h1>
            <p className="text-gray-400 text-sm">Modifica tu información personal</p>
          </div>

          {/* Mensajes */}
          {error && (
            <div className="mb-4 p-3 bg-red-500/20 border border-red-500/50 rounded-lg flex items-start gap-2">
              <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
              <p className="text-red-300 text-sm">{error}</p>
            </div>
          )}
          {success && (
            <div className="mb-4 p-3 bg-green-500/20 border border-green-500/50 rounded-lg text-green-300 text-sm">
              {success}
            </div>
          )}

          {/* Formulario */}
          <div className="max-w-2xl">
            <div className="bg-black/40 backdrop-blur-sm border border-red-500/20 rounded-xl p-6">
              <form onSubmit={handleSubmit}>
                {/* Foto de perfil */}
                <div className="mb-6">
                  <label className="block text-gray-300 text-sm mb-2">Foto de perfil</label>
                  <div className="flex items-center gap-4">
                    <div className="w-24 h-24 rounded-full bg-gradient-to-br from-red-500 to-orange-600 p-0.5">
                      <div className="w-full h-full rounded-full bg-black overflow-hidden">
                        {fotoPreview ? (
                          <img src={fotoPreview} alt="Preview" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <User className="w-10 h-10 text-gray-500" />
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={handleCameraClick}
                        className="flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 text-white rounded-lg text-sm transition"
                      >
                        <Camera className="w-4 h-4" />
                        Cámara
                      </button>
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="flex items-center gap-2 px-3 py-2 bg-black/50 hover:bg-red-950/50 text-white rounded-lg text-sm transition border border-red-500/30"
                      >
                        <Upload className="w-4 h-4" />
                        Subir
                      </button>
                      {fotoPreview && (
                        <button
                          type="button"
                          onClick={removeImage}
                          className="p-2 bg-red-600/50 hover:bg-red-600 text-white rounded-lg transition"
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
                  <p className="text-gray-500 text-xs mt-2">
                    Formatos permitidos: JPG, PNG. Tamaño máximo: 5MB
                  </p>
                </div>

                {/* Nombre completo */}
                <div className="relative mb-6">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-red-400" />
                  <input
                    type="text"
                    name="nombreCompleto"
                    value={formData.nombreCompleto}
                    onChange={handleChange}
                    className="w-full pl-10 pr-3 py-3 bg-black/50 border border-red-500/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-red-500"
                    placeholder="Nombre completo"
                  />
                </div>

                {/* DPI */}
                <div className="relative mb-6">
                  <Shield className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-red-400" />
                  <input
                    type="text"
                    name="dpi"
                    value={formData.dpi}
                    onChange={handleChange}
                    maxLength={13}
                    className="w-full pl-10 pr-3 py-3 bg-black/50 border border-red-500/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-red-500"
                    placeholder="Número de DPI (13 dígitos)"
                  />
                </div>

                {/* Contraseña para confirmar */}
                <div className="relative mb-6">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2">
                    <svg className="w-5 h-5 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6-4h12a2 2 0 002-2v-4a2 2 0 00-2-2H6a2 2 0 00-2 2v4a2 2 0 002 2zm10-2v2m-8-2v2" />
                    </svg>
                  </div>
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    className="w-full pl-10 pr-10 py-3 bg-black/50 border border-red-500/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-red-500"
                    placeholder="Contraseña (obligatorio para guardar cambios)"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-red-400"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>

                {/* Botón guardar */}
                <button
                  type="submit"
                  disabled={saving}
                  className="w-full bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 text-white py-3 rounded-lg font-semibold transition disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {saving ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                      Guardando...
                    </>
                  ) : (
                    <>
                      <Save className="w-5 h-5" />
                      Guardar cambios
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditarPerfil;
// frontend/src/pages/Registro.jsx
import React, { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { FaEnvelope, FaCamera, FaUpload } from 'react-icons/fa'
import { MdEmail, MdPerson, MdPhotoCamera } from 'react-icons/md'
import { RiLockPasswordFill } from 'react-icons/ri'
import MenuPrincipal from '../components/principal/MenuPrincipal'
import authService from '../services/authService'
import uploadService from '../services/uploadService'

const Registro = ({ onHomeClick, onLoginClick, onRegisterSuccess }) => {
  const navigate = useNavigate()
  const fileInputRef = useRef(null)
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  
  const [formData, setFormData] = useState({
    nombreCompleto: '',
    email: '',
    password: '',
    confirmPassword: '',
    fotografia: null
  })
  
  const [fotoPreview, setFotoPreview] = useState(null)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [showCamera, setShowCamera] = useState(false)
  const [cameraStream, setCameraStream] = useState(null)
  const [isTakingPhoto, setIsTakingPhoto] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})

  const handleHomeClick = () => {
    if (onHomeClick) {
      onHomeClick()
    } else {
      navigate('/')
    }
  }

  const handleLoginClick = () => {
    if (onLoginClick) {
      onLoginClick()
    } else {
      navigate('/login')
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    // Limpiar error del campo cuando el usuario empieza a escribir
    if (fieldErrors[name]) {
      setFieldErrors(prev => ({ ...prev, [name]: '' }))
    }
    setError('')
  }

  // En Registro.jsx - Función handleFileUpload corregida
const handleFileUpload = async (e) => {
  const file = e.target.files?.[0]
  if (!file) return

  try {
    // Validar archivo usando uploadService
    await uploadService.preparePhoto(file)  // <-- Ahora sí existe la función
    
    setFormData(prev => ({ ...prev, fotografia: file }))
    
    // Crear vista previa
    const preview = await uploadService.fileToBase64(file)
    setFotoPreview(preview)
    setFieldErrors(prev => ({ ...prev, fotografia: '' }))
    
  } catch (error) {
    console.error('Error al procesar foto:', error)
    setFieldErrors(prev => ({ ...prev, fotografia: error.message }))
  }
}

  const handleUploadClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click()
    }
  }

  const handleCameraClick = async () => {
    try {
      setFotoPreview(null)
      setFormData(prev => ({ ...prev, fotografia: null }))
      setIsTakingPhoto(true)
      setError('')
      setFieldErrors(prev => ({ ...prev, fotografia: '' }))
      
      if (cameraStream) {
        cameraStream.getTracks().forEach(track => track.stop())
      }
      
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          facingMode: 'user',
          width: { ideal: 1280 },
          height: { ideal: 720 }
        } 
      })
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        setCameraStream(stream)
        setShowCamera(true)
        await videoRef.current.play()
      }
    } catch (error) {
      console.error('Error al acceder a la cámara:', error)
      setFieldErrors({ 
        fotografia: 'No se pudo acceder a la cámara. Verifica los permisos.' 
      })
      setIsTakingPhoto(false)
    }
  }

  const handleTakePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current
      const canvas = canvasRef.current
      const context = canvas.getContext('2d')
      
      canvas.width = video.videoWidth || 640
      canvas.height = video.videoHeight || 480
      
      context.drawImage(video, 0, 0, canvas.width, canvas.height)
      
      canvas.toBlob((blob) => {
        if (blob) {
          const file = new File([blob], `foto_${Date.now()}.jpg`, { type: 'image/jpeg' })
          
          setFormData(prev => ({ ...prev, fotografia: file }))
          
          const imageUrl = URL.createObjectURL(blob)
          setFotoPreview(imageUrl)
          
          handleCloseCamera()
          setIsTakingPhoto(false)
          setFieldErrors(prev => ({ ...prev, fotografia: '' }))
        }
      }, 'image/jpeg', 0.9)
    }
  }

  const handleCloseCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop())
      setCameraStream(null)
    }
    setShowCamera(false)
    setIsTakingPhoto(false)
    if (videoRef.current) {
      videoRef.current.srcObject = null
    }
  }

  const handleSwitchCamera = async () => {
    if (!cameraStream) return

    try {
      const currentTrack = cameraStream.getVideoTracks()[0]
      const currentFacingMode = currentTrack.getSettings().facingMode || 'user'
      
      cameraStream.getTracks().forEach(track => track.stop())
      
      const newFacingMode = currentFacingMode === 'user' ? 'environment' : 'user'
      
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          facingMode: newFacingMode,
          width: { ideal: 1280 },
          height: { ideal: 720 }
        } 
      })
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        setCameraStream(stream)
      }
    } catch (error) {
      console.error('Error al cambiar de cámara:', error)
      setError('No se pudo cambiar la cámara')
    }
  }

  const removeImage = () => {
    setFormData(prev => ({ ...prev, fotografia: null }))
    setFotoPreview(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleCancelCapture = () => {
    handleCloseCamera()
    setFotoPreview(null)
  }

  const validateForm = () => {
    const errors = {}
    
    if (!formData.nombreCompleto.trim()) {
      errors.nombreCompleto = 'El nombre es obligatorio'
    }
    
    if (!formData.email.trim()) {
      errors.email = 'El correo es obligatorio'
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRegex.test(formData.email)) {
        errors.email = 'Ingresa un correo válido'
      }
    }
    
    if (!formData.password) {
      errors.password = 'La contraseña es obligatoria'
    } else if (formData.password.length < 6) {
      errors.password = 'La contraseña debe tener al menos 6 caracteres'
    }
    
    if (!formData.confirmPassword) {
      errors.confirmPassword = 'Confirma tu contraseña'
    } else if (formData.password !== formData.confirmPassword) {
      errors.confirmPassword = 'Las contraseñas no coinciden'
    }
    
    return errors
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccessMessage('')
    
    // Validar formulario
    const errors = validateForm()
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      setError('Por favor corrige los errores en el formulario')
      return
    }

    setLoading(true)

    try {
      // Preparar datos para enviar
      const userData = {
        correo: formData.email,
        nombre: formData.nombreCompleto,
        password: formData.password,
        foto_url: null // Por ahora null hasta implementar S3
      }

      console.log('Enviando datos de registro:', {
        ...userData,
        password: '***'
      })

      // Registrar usuario
      const response = await authService.register(userData)

      console.log('Registro exitoso:', response)

      setSuccessMessage('¡Registro exitoso! Redirigiendo al login...')
      
      // Limpiar formulario
      setFormData({
        nombreCompleto: '',
        email: '',
        password: '',
        confirmPassword: '',
        fotografia: null
      })
      setFotoPreview(null)
      setFieldErrors({})

      // Redirigir después de 2 segundos
      setTimeout(() => {
        if (onRegisterSuccess) {
          onRegisterSuccess()
        } else {
          navigate('/login')
        }
      }, 2000)

    } catch (err) {
      console.error('Error en registro:', err)
      setError(err.error || 'Error al registrar usuario. Intenta de nuevo.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <MenuPrincipal 
        onLoginClick={handleLoginClick}
        onRegisterClick={() => navigate('/registro')}
      />

      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-indigo-900 relative overflow-hidden">
        {/* Elementos decorativos */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-pink-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000"></div>
        </div>

        <div className="container mx-auto px-4 py-8 relative z-10">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-2">
              Crear Cuenta
            </h1>
            <p className="text-lg text-purple-200">
 Únete a CloudCinema y disfruta del mejor contenido
            </p>
          </div>

          {/* Mensajes */}
          {error && (
            <div className="max-w-3xl mx-auto mb-4">
              <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-4 text-red-200">
                {error}
              </div>
            </div>
          )}

          {successMessage && (
            <div className="max-w-3xl mx-auto mb-4">
              <div className="bg-green-500/20 border border-green-500/50 rounded-lg p-4 text-green-200">
                {successMessage}
              </div>
            </div>
          )}

          {/* Formulario */}
          <div className="max-w-3xl mx-auto">
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-purple-500/30">
              <form onSubmit={handleSubmit}>
                <div className="grid md:grid-cols-2 gap-6">
                  {/* Columna izquierda - Foto */}
                  <div>
                    <div className="bg-purple-900/30 rounded-xl p-4 border border-purple-500/30">
                      <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                        <MdPhotoCamera className="text-pink-400" />
                        Foto de perfil
                      </h3>
                      
                      <div className="flex flex-col items-center">
                        {/* Círculo de foto */}
                        <div className="relative mb-3">
                          <div className="w-32 h-32 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 p-1">
                            <div className="w-full h-full rounded-full bg-purple-900 overflow-hidden">
                              {showCamera && isTakingPhoto ? (
                                <video
                                  ref={videoRef}
                                  autoPlay
                                  playsInline
                                  className="w-full h-full object-cover"
                                />
                              ) : fotoPreview ? (
                                <img 
                                  src={fotoPreview} 
                                  alt="Preview" 
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                  <MdPerson className="text-5xl text-purple-300" />
                                </div>
                              )}
                            </div>
                          </div>
                          
                          {fotoPreview && !showCamera && (
                            <button
                              type="button"
                              onClick={removeImage}
                              className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-1.5 hover:bg-red-600 transition shadow-lg"
                              title="Eliminar foto"
                            >
                              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                              </svg>
                            </button>
                          )}
                        </div>

                        {/* Mensaje de error de foto */}
                        {fieldErrors.fotografia && (
                          <p className="text-red-300 text-xs mb-2">{fieldErrors.fotografia}</p>
                        )}

                        {/* Controles */}
                        {showCamera && isTakingPhoto ? (
                          <div className="flex flex-col gap-2 w-full">
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={handleTakePhoto}
                                disabled={loading}
                                className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-3 py-2 rounded-lg text-sm transition flex items-center justify-center gap-1"
                              >
                                <FaCamera />
                                Tomar
                              </button>
                              
                              <button
                                type="button"
                                onClick={handleSwitchCamera}
                                disabled={loading}
                                className="bg-purple-700 hover:bg-purple-800 text-white px-3 py-2 rounded-lg text-sm transition"
                                title="Cambiar cámara"
                              >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
                                </svg>
                              </button>
                            </div>
                            
                            <button
                              type="button"
                              onClick={handleCancelCapture}
                              disabled={loading}
                              className="bg-gray-600 hover:bg-gray-700 text-white px-3 py-1.5 rounded-lg text-sm transition"
                            >
                              Cancelar
                            </button>
                          </div>
                        ) : (
                          <div className="flex gap-2 w-full">
                            <button
                              type="button"
                              onClick={handleCameraClick}
                              disabled={loading}
                              className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-3 py-2 rounded-lg text-sm transition flex items-center justify-center gap-1"
                            >
                              <FaCamera />
                              Cámara
                            </button>
                            
                            <button
                              type="button"
                              onClick={handleUploadClick}
                              disabled={loading}
                              className="flex-1 bg-purple-700 hover:bg-purple-800 text-white px-3 py-2 rounded-lg text-sm transition flex items-center justify-center gap-1"
                            >
                              <FaUpload />
                              Subir
                            </button>
                          </div>
                        )}

                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/*"
                          onChange={handleFileUpload}
                          className="hidden"
                        />
                        <canvas ref={canvasRef} className="hidden" />
                      </div>
                    </div>
                  </div>

                  {/* Columna derecha - Campos */}
                  <div className="space-y-4">
                    {/* Nombre */}
                    <div>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <MdPerson className="text-purple-400" />
                        </div>
                        <input
                          type="text"
                          name="nombreCompleto"
                          value={formData.nombreCompleto}
                          onChange={handleChange}
                          placeholder="Nombre completo"
                          disabled={loading}
                          className={`w-full pl-10 pr-4 py-2.5 bg-purple-900/30 border-2 rounded-lg text-white placeholder-purple-300 focus:outline-none focus:ring-2 transition ${
                            fieldErrors.nombreCompleto 
                              ? 'border-red-500 focus:ring-red-500/50' 
                              : 'border-purple-500/30 focus:border-pink-500 focus:ring-pink-500/50'
                          }`}
                        />
                      </div>
                      {fieldErrors.nombreCompleto && (
                        <p className="text-red-300 text-xs mt-1">{fieldErrors.nombreCompleto}</p>
                      )}
                    </div>

                    {/* Email */}
                    <div>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <MdEmail className="text-purple-400" />
                        </div>
                        <input
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          placeholder="Correo electrónico"
                          disabled={loading}
                          className={`w-full pl-10 pr-4 py-2.5 bg-purple-900/30 border-2 rounded-lg text-white placeholder-purple-300 focus:outline-none focus:ring-2 transition ${
                            fieldErrors.email 
                              ? 'border-red-500 focus:ring-red-500/50' 
                              : 'border-purple-500/30 focus:border-pink-500 focus:ring-pink-500/50'
                          }`}
                        />
                      </div>
                      {fieldErrors.email && (
                        <p className="text-red-300 text-xs mt-1">{fieldErrors.email}</p>
                      )}
                    </div>

                    {/* Contraseña */}
                    <div>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <RiLockPasswordFill className="text-purple-400" />
                        </div>
                        <input
                          type={showPassword ? "text" : "password"}
                          name="password"
                          value={formData.password}
                          onChange={handleChange}
                          placeholder="Contraseña"
                          disabled={loading}
                          className={`w-full pl-10 pr-10 py-2.5 bg-purple-900/30 border-2 rounded-lg text-white placeholder-purple-300 focus:outline-none focus:ring-2 transition ${
                            fieldErrors.password 
                              ? 'border-red-500 focus:ring-red-500/50' 
                              : 'border-purple-500/30 focus:border-pink-500 focus:ring-pink-500/50'
                          }`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute inset-y-0 right-0 pr-3 flex items-center text-purple-400 hover:text-pink-400"
                        >
                          {showPassword ? (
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
                      {fieldErrors.password && (
                        <p className="text-red-300 text-xs mt-1">{fieldErrors.password}</p>
                      )}
                    </div>

                    {/* Confirmar Contraseña */}
                    <div>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <RiLockPasswordFill className="text-purple-400" />
                        </div>
                        <input
                          type={showConfirmPassword ? "text" : "password"}
                          name="confirmPassword"
                          value={formData.confirmPassword}
                          onChange={handleChange}
                          placeholder="Confirmar contraseña"
                          disabled={loading}
                          className={`w-full pl-10 pr-10 py-2.5 bg-purple-900/30 border-2 rounded-lg text-white placeholder-purple-300 focus:outline-none focus:ring-2 transition ${
                            fieldErrors.confirmPassword 
                              ? 'border-red-500 focus:ring-red-500/50' 
                              : 'border-purple-500/30 focus:border-pink-500 focus:ring-pink-500/50'
                          }`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          className="absolute inset-y-0 right-0 pr-3 flex items-center text-purple-400 hover:text-pink-400"
                        >
                          {showConfirmPassword ? (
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
                      {fieldErrors.confirmPassword && (
                        <p className="text-red-300 text-xs mt-1">{fieldErrors.confirmPassword}</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Botón de registro */}
                <div className="mt-6">
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-6 py-3 rounded-lg transition transform hover:scale-[1.02] font-medium flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? (
                      <>
                        <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                        Registrando...
                      </>
                    ) : (
                      <>
                        <FaEnvelope />
                        Crear cuenta
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>

            {/* Enlace a login */}
            <div className="mt-4 text-center">
              <p className="text-purple-200">
                ¿Ya tienes cuenta?{' '}
                <button
                  onClick={handleLoginClick}
                  className="text-pink-400 hover:text-pink-300 font-semibold underline"
                >
                  Inicia sesión
                </button>
              </p>
            </div>
          </div>
        </div>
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
    </>
  )
}

export default Registro
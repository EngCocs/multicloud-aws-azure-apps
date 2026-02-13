import React, { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { FaEnvelope, FaCamera, FaUpload } from 'react-icons/fa'
import { MdEmail, MdPerson, MdPhotoCamera } from 'react-icons/md'
import { RiLockPasswordFill } from 'react-icons/ri'
import MenuPrincipal from '../components/principal/MenuPrincipal'

const Registro = ({ onHomeClick, onLoginClick }) => {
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

  const handleRegisterClick = () => {
    navigate('/registros')
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  // Función para subir imagen desde archivo
  const handleFileUpload = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      
      if (!file.type.startsWith('image/')) {
        alert('Por favor selecciona un archivo de imagen válido')
        return
      }
      
      if (file.size > 5 * 1024 * 1024) {
        alert('La imagen no debe superar los 5MB')
        return
      }

      setFormData(prev => ({ ...prev, fotografia: file }))
      
      const reader = new FileReader()
      reader.onloadend = () => {
        setFotoPreview(reader.result)
      }
      reader.readAsDataURL(file)
    }
  }

  // Función para abrir selector de archivos
  const handleUploadClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.accept = 'image/*'
      fileInputRef.current.capture = ''
      fileInputRef.current.click()
    }
  }

  // Función para activar la cámara
  const handleCameraClick = async () => {
    try {
      // Limpiar cualquier preview de foto existente
      setFotoPreview(null)
      setFormData(prev => ({ ...prev, fotografia: null }))
      setIsTakingPhoto(true)
      
      // Cerrar cualquier stream anterior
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
        
        // Asegurar que el video se reproduzca
        await videoRef.current.play()
      }
    } catch (error) {
      console.error('Error al acceder a la cámara:', error)
      alert('No se pudo acceder a la cámara. Por favor, verifica los permisos.')
      setIsTakingPhoto(false)
    }
  }

  // Función para tomar foto
  const handleTakePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current
      const canvas = canvasRef.current
      const context = canvas.getContext('2d')
      
      // Ajustar el canvas al tamaño del video
      canvas.width = video.videoWidth || 640
      canvas.height = video.videoHeight || 480
      
      // Dibujar el frame actual del video en el canvas
      context.drawImage(video, 0, 0, canvas.width, canvas.height)
      
      // Convertir canvas a blob
      canvas.toBlob((blob) => {
        if (blob) {
          // Crear archivo a partir del blob
          const file = new File([blob], `foto_${Date.now()}.jpg`, { type: 'image/jpeg' })
          
          setFormData(prev => ({ ...prev, fotografia: file }))
          
          // Crear preview de la foto
          const imageUrl = URL.createObjectURL(blob)
          setFotoPreview(imageUrl)
          
          // Cerrar la cámara después de tomar la foto
          handleCloseCamera()
          setIsTakingPhoto(false)
        }
      }, 'image/jpeg', 0.9)
    }
  }

  // Función para cerrar la cámara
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

  // Función para cambiar entre cámara frontal/trasera
  const handleSwitchCamera = async () => {
    if (cameraStream) {
      const currentTrack = cameraStream.getVideoTracks()[0]
      const currentFacingMode = currentTrack.getSettings().facingMode
      
      const newFacingMode = currentFacingMode === 'user' ? 'environment' : 'user'
      
      // Cerrar stream actual
      cameraStream.getTracks().forEach(track => track.stop())
      
      try {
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
      }
    }
  }

  // Función para eliminar la foto
  const removeImage = () => {
    setFormData(prev => ({ ...prev, fotografia: null }))
    setFotoPreview(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  // Función para cancelar la captura de foto
  const handleCancelCapture = () => {
    handleCloseCamera()
    setFotoPreview(null)
  }

  // Prevenir envío del formulario
  const handleSubmit = (e) => {
    e.preventDefault()
    console.log('Formulario de registro - datos:', formData)
    console.log('Preview de foto:', fotoPreview)
  }

  return (
    <>
      <MenuPrincipal 
        onLoginClick={handleLoginClick}
        onRegisterClick={handleRegisterClick}
      />

      <div className="min-h-[calc(100vh-80px)] bg-gradient-to-br from-purple-900 via-purple-800 to-indigo-900 relative overflow-hidden">
        {/* Elementos decorativos de fondo */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-pink-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-indigo-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-4000"></div>
        </div>

        <div className="container mx-auto px-6 py-12 relative z-10">
          {/* Header de la página */}
          <div className="text-center mb-12">
            <div 
              className="flex items-center justify-center gap-3 mb-4 cursor-pointer hover:opacity-80 transition"
              onClick={handleHomeClick}
            >
              <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-2xl transform hover:scale-110 transition">
                <svg className="w-8 h-8 text-purple-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z" />
                </svg>
              </div>
            </div>
            <h1 className="text-5xl md:text-6xl font-bold text-white mb-4">
              Crea tu cuenta
            </h1>
            <p className="text-xl text-purple-200 max-w-2xl mx-auto">
              Únete a CloudCinema y disfruta del mejor contenido en streaming
            </p>
          </div>

          {/* Formulario principal */}
          <div className="max-w-5xl mx-auto">
            <div className="bg-white/10 backdrop-blur-lg rounded-3xl p-8 border-2 border-purple-500/30">
              <form onSubmit={handleSubmit}>
                <div className="grid md:grid-cols-2 gap-8">
                  {/* Columna izquierda - Foto de perfil */}
                  <div className="md:col-span-1">
                    <div className="bg-purple-900/30 rounded-2xl p-6 border-2 border-purple-500/30">
                      <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                        <MdPhotoCamera className="text-pink-400 text-xl" />
                        Foto de perfil
                      </h3>
                      
                      <div className="flex flex-col items-center">
                        {/* Contenedor del círculo de foto */}
                        <div className="relative mb-4">
                          <div className="w-40 h-40 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 p-1">
                            <div className="w-full h-full rounded-full bg-purple-900 overflow-hidden flex items-center justify-center">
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
                                <MdPerson className="text-6xl text-purple-300" />
                              )}
                            </div>
                          </div>
                          
                          {fotoPreview && !showCamera && (
                            <button
                              type="button"
                              onClick={removeImage}
                              className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1.5 hover:bg-red-600 transition shadow-lg"
                            >
                              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                              </svg>
                            </button>
                          )}
                        </div>

                        <p className="text-purple-200 text-sm mb-4 text-center">
                          {showCamera && isTakingPhoto ? (
                            "La cámara está activa. Presiona 'Tomar foto' para capturar"
                          ) : fotoPreview ? (
                            'Foto capturada exitosamente'
                          ) : (
                            'Añade una foto a tu perfil'
                          )}
                        </p>

                        {/* Controles de cámara cuando está activa */}
                        {showCamera && isTakingPhoto ? (
                          <div className="flex flex-col gap-3 w-full">
                            <div className="flex gap-3 w-full">
                              <button
                                type="button"
                                onClick={handleTakePhoto}
                                className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-4 py-3 rounded-lg transition font-medium"
                              >
                                <FaCamera className="text-lg" />
                                Tomar foto
                              </button>
                              
                              <button
                                type="button"
                                onClick={handleSwitchCamera}
                                className="flex items-center justify-center gap-2 bg-purple-700 hover:bg-purple-800 text-white px-4 py-3 rounded-lg transition"
                                title="Cambiar cámara"
                              >
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
                                </svg>
                              </button>
                            </div>
                            
                            <button
                              type="button"
                              onClick={handleCancelCapture}
                              className="w-full bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg flex items-center justify-center gap-2 transition"
                            >
                              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                              </svg>
                              Cancelar
                            </button>
                          </div>
                        ) : (
                          /* Botones principales cuando no hay cámara */
                          <div className="flex gap-3 w-full">
                            <button
                              type="button"
                              onClick={handleCameraClick}
                              className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-4 py-2 rounded-lg transition text-sm"
                            >
                              <FaCamera />
                              Tomar foto
                            </button>
                            
                            <button
                              type="button"
                              onClick={handleUploadClick}
                              className="flex-1 flex items-center justify-center gap-2 bg-purple-700 hover:bg-purple-800 text-white px-4 py-2 rounded-lg transition text-sm"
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

                  {/* Columna derecha - Campos del formulario */}
                  <div className="md:col-span-1 space-y-6">
                    {/* Nombre completo */}
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <MdPerson className="text-purple-400 group-focus-within:text-pink-400 transition-colors" />
                      </div>
                      <input
                        type="text"
                        name="nombreCompleto"
                        value={formData.nombreCompleto}
                        onChange={handleChange}
                        placeholder="Nombre completo"
                        className="w-full pl-10 pr-4 py-3 bg-purple-900/30 border-2 border-purple-500/30 rounded-xl text-white placeholder-purple-300 focus:border-pink-500 focus:outline-none focus:ring-2 focus:ring-pink-500/50 transition"
                      />
                    </div>

                    {/* Email */}
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <MdEmail className="text-purple-400 group-focus-within:text-pink-400 transition-colors" />
                      </div>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="Correo electrónico"
                        className="w-full pl-10 pr-4 py-3 bg-purple-900/30 border-2 border-purple-500/30 rounded-xl text-white placeholder-purple-300 focus:border-pink-500 focus:outline-none focus:ring-2 focus:ring-pink-500/50 transition"
                      />
                    </div>

                    {/* Contraseña */}
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <RiLockPasswordFill className="text-purple-400 group-focus-within:text-pink-400 transition-colors" />
                      </div>
                      <input
                        type={showPassword ? "text" : "password"}
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        placeholder="Contraseña"
                        className="w-full pl-10 pr-12 py-3 bg-purple-900/30 border-2 border-purple-500/30 rounded-xl text-white placeholder-purple-300 focus:border-pink-500 focus:outline-none focus:ring-2 focus:ring-pink-500/50 transition"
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

                    {/* Confirmar Contraseña */}
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <RiLockPasswordFill className="text-purple-400 group-focus-within:text-pink-400 transition-colors" />
                      </div>
                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        name="confirmPassword"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        placeholder="Confirmar contraseña"
                        className="w-full pl-10 pr-12 py-3 bg-purple-900/30 border-2 border-purple-500/30 rounded-xl text-white placeholder-purple-300 focus:border-pink-500 focus:outline-none focus:ring-2 focus:ring-pink-500/50 transition"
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
                  </div>
                </div>

                {/* Botón de registro */}
                <div className="mt-8">
                  <button
                    type="submit"
                    className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-8 py-4 rounded-xl transition transform hover:scale-[1.02] shadow-lg font-medium text-lg flex items-center justify-center gap-3"
                  >
                    <FaEnvelope />
                    Crear cuenta en CloudCinema
                  </button>
                </div>

                {/* Términos y condiciones */}
                <p className="text-purple-300 text-sm text-center mt-4">
                  Al registrarte, aceptas nuestros{' '}
                  <a href="#" className="text-pink-400 hover:text-pink-300 underline">
                    Términos y Condiciones
                  </a>{' '}
                  y{' '}
                  <a href="#" className="text-pink-400 hover:text-pink-300 underline">
                    Política de Privacidad
                  </a>
                </p>
              </form>
            </div>
          </div>

          {/* Footer con enlace a login */}
          <div className="mt-12 text-center">
            <p className="text-purple-200">
              ¿Ya tienes una cuenta?{' '}
              <button
                onClick={handleLoginClick}
                className="font-bold text-white hover:text-pink-200 underline transition hover:scale-105 inline-block"
              >
                Inicia sesión aquí
              </button>
            </p>
          </div>
        </div>
      </div>

      {/* Estilos para animaciones */}
      <style jsx>{`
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
        .animation-delay-4000 {
          animation-delay: 4s;
        }
      `}</style>
    </>
  )
}

export default Registro
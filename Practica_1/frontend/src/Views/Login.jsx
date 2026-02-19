import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import MenuPrincipal from '../components/principal/MenuPrincipal'
import authService from '../services/authService'

const Login = ({ onHomeClick, onRegisterClick, onLoginSuccess }) => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleHomeClick = () => {
    if (onHomeClick) {
      onHomeClick()
    } else {
      navigate('/')
    }
  }

  const handleRegisterClick = () => {
    if (onRegisterClick) {
      onRegisterClick()
    } else {
      navigate('/registros')
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    // Validación básica
    if (!email || !password) {
      setError('Por favor completa todos los campos')
      setLoading(false)
      return
    }

    try {
      const response = await authService.login(email, password)
      
      console.log('Login exitoso:', response)
      
      // Llamar al callback de éxito si existe
      if (onLoginSuccess) {
        onLoginSuccess()
      } else {
        navigate('/cliente/cartelera')
      }
      
    } catch (err) {
      console.error('Error en login:', err)
      setError(err.error || 'Credenciales inválidas. Por favor intenta de nuevo.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <MenuPrincipal 
        onLoginClick={() => navigate('/login')}
        onRegisterClick={handleRegisterClick}
      />

      <div className="min-h-[calc(100vh-80px)] grid grid-cols-1 md:grid-cols-12 relative overflow-hidden">
        {/* Columna izquierda - Formulario */}
        <div className="col-span-1 md:col-span-5 bg-gradient-to-br from-purple-900 via-purple-800 to-pink-900 text-white p-8 md:p-12 relative">
          {/* DEGRADADO MUY NOTORIO hacia la derecha */}
          <div className="absolute top-0 right-0 bottom-0 w-32 md:w-48 bg-gradient-to-l from-purple-900 via-purple-900/80 to-transparent z-10"></div>
          <div className="absolute top-0 right-0 bottom-0 w-64 md:w-96 bg-gradient-to-l from-purple-900/60 via-purple-900/20 to-transparent z-5 blur-sm"></div>

          <div className="h-full flex flex-col justify-center max-w-md mx-auto relative z-20">
            {/* Logo clickeable */}
            <div className="mb-12">
              <div 
                className="flex items-center gap-3 mb-4 cursor-pointer hover:opacity-80 transition"
                onClick={handleHomeClick}
              >
                <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-lg">
                  <svg className="w-7 h-7 text-purple-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z" />
                  </svg>
                </div>
                <div>
                  <h1 className="text-2xl font-bold">CloudCinema</h1>
                  <p className="text-sm text-purple-200">Tu colección de cine en la nube</p>
                </div>
              </div>

              <h2 className="text-4xl font-bold mt-8">Bienvenido</h2>
              <p className="text-purple-200 mt-3">Accede a tu cuenta para gestionar tu colección</p>
            </div>

            {/* Mensaje de error */}
            {error && (
              <div className="mb-4 p-3 bg-red-500/20 border border-red-500/50 rounded-lg text-red-200 text-sm">
                {error}
              </div>
            )}

            {/* Formulario */}
            <form className="space-y-8" onSubmit={handleSubmit}>
              {/* Campo Email */}
              <div>
                <label className="block text-sm font-medium mb-3 text-purple-100">
                  Correo electrónico
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <svg className="h-5 w-5 text-purple-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
                    </svg>
                  </div>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={loading}
                    className="w-full bg-purple-800/40 border-2 border-purple-700/60 py-4 pl-10 pr-4 rounded-xl focus:border-pink-400 focus:ring-2 focus:ring-pink-400/30 outline-none transition placeholder-purple-300/60 shadow-inner disabled:opacity-50"
                    placeholder="tucorreo@ejemplo.com"
                  />
                </div>
              </div>

              {/* Campo Contraseña */}
              <div>
                <label className="block text-sm font-medium mb-3 text-purple-100">
                  Contraseña
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <svg className="h-5 w-5 text-purple-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                  </div>
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={loading}
                    className="w-full bg-purple-800/40 border-2 border-purple-700/60 py-4 pl-10 pr-12 rounded-xl focus:border-pink-400 focus:ring-2 focus:ring-pink-400/30 outline-none transition placeholder-purple-300/60 shadow-inner disabled:opacity-50"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    disabled={loading}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-purple-300 hover:text-white transition disabled:opacity-50"
                  >
                    {showPassword ? (
                      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L6.59 6.59m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                      </svg>
                    ) : (
                      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              {/* Botón de Login */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 bg-white text-purple-900 hover:bg-purple-100 font-bold rounded-xl transition duration-300 shadow-lg hover:shadow-2xl flex items-center justify-center transform hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-purple-900" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    INGRESANDO...
                  </>
                ) : (
                  'INGRESAR'
                )}
              </button>
            </form>

            {/* Enlace a registro */}
            <div className="mt-12 pt-8 border-t border-purple-700/50">
              <p className="text-center text-purple-200">
                ¿No tienes una cuenta?{' '}
                <button
                  type="button"
                  onClick={handleRegisterClick}
                  disabled={loading}
                  className="font-bold text-white hover:text-pink-200 underline transition hover:scale-105 inline-block disabled:opacity-50"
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
          <div className="absolute top-0 left-0 bottom-0 w-32 md:w-48 bg-gradient-to-r from-purple-900/90 via-purple-900/70 to-transparent z-10"></div>
          <div className="absolute top-0 left-0 bottom-0 w-64 md:w-96 bg-gradient-to-r from-purple-900/60 via-purple-900/30 to-transparent z-5 blur-sm"></div>

          {/* Imagen de fondo - Cine */}
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage: "url('https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80')"
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-purple-900/70 via-purple-900/40 to-transparent"></div>
            <div className="absolute inset-0 bg-gradient-to-b from-purple-900/20 via-transparent to-purple-900/30"></div>
            <div className="absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-transparent"></div>
          </div>

          {/* Contenido sobre la imagen */}
          <div className="relative z-20 h-full flex flex-col justify-end p-8 md:p-12 text-white">
            <div className="max-w-xl">
              <h3 className="text-3xl md:text-4xl font-bold mb-4 drop-shadow-2xl">
                Tu colección de cine en la nube
              </h3>
              <p className="text-lg md:text-xl text-purple-100 drop-shadow-lg mb-6">
                Explora, colecciona y disfruta de tus películas favoritas en un solo lugar.
                Accede desde cualquier dispositivo, en cualquier momento.
              </p>

              {/* Features */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-8">
                <div className="flex items-start gap-3 bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
                  <div className="w-10 h-10 bg-white/30 rounded-full flex items-center justify-center">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z" />
                    </svg>
                  </div>
                  <div>
                    <p className="font-semibold text-lg">Catálogo extenso</p>
                    <p className="text-sm text-purple-100 mt-1">Miles de títulos disponibles</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
                  <div className="w-10 h-10 bg-white/30 rounded-full flex items-center justify-center">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                    </svg>
                  </div>
                  <div>
                    <p className="font-semibold text-lg">Lista personal</p>
                    <p className="text-sm text-purple-100 mt-1">Guarda tus favoritos</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
                  <div className="w-10 h-10 bg-white/30 rounded-full flex items-center justify-center">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <div>
                    <p className="font-semibold text-lg">Contenido enlace</p>
                    <p className="text-sm text-purple-100 mt-1">Acceso directo a videos</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
                  <div className="w-10 h-10 bg-white/30 rounded-full flex items-center justify-center">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <p className="font-semibold text-lg">24/7 Disponible</p>
                    <p className="text-sm text-purple-100 mt-1">Acceso ininterrumpido</p>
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
        <div className="absolute top-1/2 left-5/12 transform -translate-y-1/2 w-1 h-3/4 bg-gradient-to-b from-transparent via-purple-300/30 to-transparent z-30 hidden md:block"></div>
      </div>
    </>
  )
}

export default Login
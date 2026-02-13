
import { FaList, FaRegUserCircle, FaSignInAlt, 
         FaRegPlayCircle, FaCheckCircle } from 'react-icons/fa'
import { MdLocalMovies, MdCollections, MdVideoLibrary } from 'react-icons/md'
import { SiNodedotjs, SiPython } from 'react-icons/si'
import MenuPrincipal from '../components/principal/MenuPrincipal'

const Principal = ({ onLoginClick, onRegisterClick }) => {
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-purple-900 to-gray-900">
      {/* Header Component */}
      <MenuPrincipal 
        onLoginClick={onLoginClick}
        onRegisterClick={onRegisterClick}
      />

      {/* Hero Section */}
      <div className="container mx-auto px-6 py-16">
        <div className="text-center">
          <h2 className="text-5xl md:text-6xl font-bold text-white mb-6">
            Tu colección de cine
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500 mt-2">
              en la nube
            </span>
          </h2>
          
          <p className="text-gray-400 text-xl mb-8 max-w-2xl mx-auto">
            Explora, colecciona y disfruta de tus películas favoritas con alta disponibilidad 
            y rendimiento ininterrumpido.
          </p>

          {/* Botones de acción rápida */}
          <div className="flex justify-center space-x-4 mb-12">
            <button
              onClick={onLoginClick}
              className="flex items-center space-x-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-8 py-3 rounded-lg transition transform hover:scale-105"
            >
              <FaSignInAlt />
              <span>Iniciar Sesión</span>
            </button>
            <button
              onClick={onRegisterClick}
              className="flex items-center space-x-2 bg-white/10 hover:bg-white/20 text-white px-8 py-3 rounded-lg border border-white/30 transition transform hover:scale-105"
            >
              <FaRegUserCircle />
              <span>Registrarse</span>
            </button>
          </div>

          {/* Cards de características */}
          <div className="grid md:grid-cols-3 gap-8 mt-12">
            <div className="bg-white/5 backdrop-blur-sm p-8 rounded-2xl border border-purple-500/20 hover:border-purple-500/40 transition group">
              <div className="text-4xl mb-4 text-purple-400 group-hover:scale-110 transition-transform">
                <MdCollections />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2 flex items-center justify-center space-x-2">
                <MdLocalMovies />
                <span>Galería de Exploración</span>
              </h3>
              <p className="text-gray-400">
                Pósters, títulos, directores y año de estreno. 
                Descubre nuevas películas para tu colección.
              </p>
              <div className="mt-4 text-xs text-purple-400">
                Estado: Disponible / Próximo estreno
              </div>
            </div>

            <div className="bg-white/5 backdrop-blur-sm p-8 rounded-2xl border border-purple-500/20 hover:border-purple-500/40 transition group">
              <div className="text-4xl mb-4 text-pink-400 group-hover:scale-110 transition-transform">
                <FaList />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2 flex items-center justify-center space-x-2">
                <MdVideoLibrary />
                <span>Mi Lista de Reproducción</span>
              </h3>
              <p className="text-gray-400">
                Gestiona tu colección personal. Agrega, elimina y 
                accede al contenido multimedia.
              </p>
              <div className="mt-4 text-xs text-pink-400">
                Organización cronológica
              </div>
            </div>

            <div className="bg-white/5 backdrop-blur-sm p-8 rounded-2xl border border-purple-500/20 hover:border-purple-500/40 transition group">
              <div className="text-4xl mb-4 text-yellow-400 group-hover:scale-110 transition-transform">
                <FaCheckCircle />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2 flex items-center justify-center space-x-2">
                <span>Alta Disponibilidad</span>
              </h3>
              <p className="text-gray-400">
                Arquitectura redundante que garantiza que tu servicio 
                nunca se interrumpa.
              </p>
              <div className="mt-4 flex justify-center space-x-2">
                <SiNodedotjs className="text-green-500" />
                <SiPython className="text-blue-500" />
              </div>
            </div>
          </div>

          {/* Módulos de la práctica */}
          <div className="mt-16 grid md:grid-cols-2 lg:grid-cols-4 gap-4 text-left">
            <div className="bg-gray-800/30 p-4 rounded-lg border border-gray-700">
              <div className="flex items-center space-x-2 text-purple-400 mb-2">
                <FaRegUserCircle />
                <span className="font-semibold">Módulo Registro</span>
              </div>
              <p className="text-xs text-gray-400">Email único · Contraseña encriptada · Foto de perfil</p>
            </div>
            <div className="bg-gray-800/30 p-4 rounded-lg border border-gray-700">
              <div className="flex items-center space-x-2 text-pink-400 mb-2">
                <FaSignInAlt />
                <span className="font-semibold">Módulo Login</span>
              </div>
              <p className="text-xs text-gray-400">Autenticación de usuarios · Validación de formato</p>
            </div>
            <div className="bg-gray-800/30 p-4 rounded-lg border border-gray-700">
              <div className="flex items-center space-x-2 text-blue-400 mb-2">
                <FaRegUserCircle />
                <span className="font-semibold">Edición de Perfil</span>
              </div>
              <p className="text-xs text-gray-400">Nombre · Foto de perfil · Validación de identidad</p>
            </div>
            <div className="bg-gray-800/30 p-4 rounded-lg border border-gray-700">
              <div className="flex items-center space-x-2 text-green-400 mb-2">
                <FaRegPlayCircle />
                <span className="font-semibold">Contenido</span>
              </div>
              <p className="text-xs text-gray-400">Enlaces funcionales · Redirección a contenido</p>
            </div>
          </div>

          {/* Footer */}
          <div className="mt-16 text-gray-500 text-sm border-t border-purple-500/20 pt-8">
            <span>Práctica 1 · Seminario de Sistemas 1 · Grupo #202102771</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Principal
import { FaFilm, FaSignInAlt, FaRegUserCircle } from 'react-icons/fa'
import { useNavigate } from 'react-router-dom'

const Header = ({ onLoginClick, onRegisterClick, hideButtons = false }) => {
  const navigate = useNavigate()

  const handleLoginClick = () => {
    if (onLoginClick) {
      onLoginClick()
    } else {
      navigate('/login')
    }
  }

  const handleRegisterClick = () => {
    if (onRegisterClick) {
      onRegisterClick()
    } else {
      navigate('/registros')
    }
  }

  const handleHomeClick = () => {
    navigate('/')
  }

  return (
    <nav className="bg-[#1E0B2C] border-b border-purple-500/20 shadow-lg">
      <div className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <div 
            className="flex items-center space-x-2 cursor-pointer hover:opacity-80 transition"
            onClick={handleHomeClick}
          >
            <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center shadow-md">
              <FaFilm className="text-2xl text-[#1E0B2C]" />
            </div>
            <h1 className="text-2xl font-bold text-white">
              CloudCinema
            </h1>
          </div>

          {/* Botones de navegación */}
          {!hideButtons && (
            <div className="flex items-center space-x-4">
              <button 
                onClick={handleLoginClick}
                className="flex items-center space-x-2 text-white/80 hover:text-white px-4 py-2 rounded-lg transition hover:bg-white/10"
              >
                <FaSignInAlt />
                <span>Iniciar Sesión</span>
              </button>
              <button 
                onClick={handleRegisterClick}
                className="flex items-center space-x-2 text-white/80 hover:text-white px-4 py-2 rounded-lg transition hover:bg-white/10"
              >
                <FaRegUserCircle />
                <span>Registrarse</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  )
}

export default Header
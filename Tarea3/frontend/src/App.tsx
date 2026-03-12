import * as React from 'react';
import { useState } from 'react';
import { 
  FiUsers, 
  FiUserPlus, 
  FiCheckCircle, 
  FiAlertCircle, 
  FiXCircle,
  FiLoader,
  FiSend,
  FiList,
  FiUser,
  FiGithub,
  FiBook,
  FiAward,
  FiDownload,
  FiHome,
  FiCalendar,
  FiStar,
  FiCodesandbox,
  FiBell
} from 'react-icons/fi';
import { 
  BsCloudDownload, 
  BsPersonPlusFill,
  BsPeopleFill,
  BsPersonCircle,
  BsBuilding,
  BsLaptop,
  BsGithub,
  BsBookHalf,
  BsTrophy,
  BsPersonBadge,
  BsMortarboard,
  BsFileEarmarkPerson,
  BsRobot,
  BsCpu,
  BsServer,
  BsCloud,
  BsWindow,
  BsStack,
  BsX,
  BsInfoCircle,
  BsCheckCircle,
  BsExclamationTriangle,
  BsXCircle,
  BsBell,
  BsBellFill
} from 'react-icons/bs';
import { 
  HiOutlineSparkles, 
  HiOutlineBell, 
  HiOutlineInformationCircle,
  HiOutlineLightBulb,
  HiOutlineStar
} from 'react-icons/hi';
import './index.css';

// Componente de Notificación con animación de bounce
interface NotificacionProps {
  mensaje: string;
  tipo: 'success' | 'error' | 'warning' | 'info';
  onClose: () => void;
}

const Notificacion: React.FC<NotificacionProps> = ({ mensaje, tipo, onClose }) => {
  React.useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 5000);

    return () => clearTimeout(timer);
  }, [onClose]);

  const getIcon = () => {
    switch (tipo) {
      case 'success':
        return <BsCheckCircle className="text-2xl text-white" />;
      case 'error':
        return <BsXCircle className="text-2xl text-white" />;
      case 'warning':
        return <BsExclamationTriangle className="text-2xl text-white" />;
      case 'info':
        return <HiOutlineInformationCircle className="text-2xl text-white" />;
    }
  };

  const getGradient = () => {
    switch (tipo) {
      case 'success':
        return 'from-blue-400 to-blue-600';
      case 'error':
        return 'from-blue-500 to-blue-700';
      case 'warning':
        return 'from-blue-400 to-blue-600';
      case 'info':
        return 'from-blue-300 to-blue-500';
    }
  };

  // Personalizamos los títulos según el contexto
  const getTitulo = () => {
    switch (tipo) {
      case 'success':
        return 'Datos cargados';
      case 'error':
        return 'Error';
      case 'warning':
        return 'Atención';
      case 'info':
        return 'Información';
    }
  };

  return (
    <div className="fixed top-4 right-4 z-50 animate-bounce-in">
      <div className={`bg-gradient-to-r ${getGradient()} text-white rounded-2xl shadow-2xl p-5 max-w-md backdrop-blur-lg bg-opacity-90 border-2 border-white/20`}>
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-4">
            <div className="bg-white/20 p-2 rounded-full backdrop-blur-sm">
              {getIcon()}
            </div>
            <div>
              <h3 className="font-bold text-lg mb-1">
                {getTitulo()}
              </h3>
              <p className="text-sm opacity-95">{mensaje}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="ml-4 hover:bg-white/20 rounded-lg p-1 transition-all duration-300 hover:rotate-90"
          >
            <BsX className="text-2xl" />
          </button>
        </div>
        
        {/* Barra de progreso */}
        <div className="absolute bottom-0 left-0 h-1 bg-white/30 rounded-b-2xl overflow-hidden w-full">
          <div className="h-full bg-white animate-shrink-width"></div>
        </div>
      </div>
    </div>
  );
};

// Alternativa: Notificación con animación de flip y estilo azul
const NotificacionFlip: React.FC<NotificacionProps> = ({ mensaje, tipo, onClose }) => {
  React.useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 5000);

    return () => clearTimeout(timer);
  }, [onClose]);

  const getIcon = () => {
    switch (tipo) {
      case 'success':
        return <BsCheckCircle className="text-3xl" />;
      case 'error':
        return <BsXCircle className="text-3xl" />;
      case 'warning':
        return <BsExclamationTriangle className="text-3xl" />;
      case 'info':
        return <BsInfoCircle className="text-3xl" />;
    }
  };

  const getTitulo = () => {
    switch (tipo) {
      case 'success':
        return 'Datos cargados';
      case 'error':
        return 'Error';
      case 'warning':
        return 'Atención';
      case 'info':
        return 'Información';
    }
  };

  return (
    <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50 animate-flip-in">
      <div className="bg-blue-600 text-white rounded-lg shadow-xl p-4 min-w-[320px] border-l-4 border-white">
        <div className="flex items-center gap-3">
          <div className="bg-blue-500 p-2 rounded-full animate-pulse">
            {getIcon()}
          </div>
          <div className="flex-1">
            <p className="font-semibold">{getTitulo()}</p>
            <p className="text-sm opacity-90">{mensaje}</p>
          </div>
          <button
            onClick={onClose}
            className="hover:bg-blue-700 rounded-full p-1 transition-all duration-300 hover:scale-110"
          >
            <BsX className="text-2xl" />
          </button>
        </div>
      </div>
    </div>
  );
};

// Alternativa: Notificación con animación de zoom y estilo moderno
const NotificacionZoom: React.FC<NotificacionProps> = ({ mensaje, tipo, onClose }) => {
  React.useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 5000);

    return () => clearTimeout(timer);
  }, [onClose]);

  const getIcon = () => {
    switch (tipo) {
      case 'success':
        return <BsCheckCircle className="text-2xl" />;
      case 'error':
        return <BsXCircle className="text-2xl" />;
      case 'warning':
        return <BsExclamationTriangle className="text-2xl" />;
      case 'info':
        return <BsInfoCircle className="text-2xl" />;
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 animate-zoom-in">
      <div className="bg-blue-500 text-white rounded-full shadow-xl px-6 py-3 flex items-center gap-3 hover:scale-105 transition-transform duration-300 cursor-pointer border border-blue-300">
        <div className="animate-bounce">
          {getIcon()}
        </div>
        <div className="flex flex-col">
          <span className="text-xs font-semibold">
            {tipo === 'success' && 'Datos cargados'}
            {tipo === 'error' && 'Error'}
            {tipo === 'warning' && 'Atención'}
            {tipo === 'info' && 'Información'}
          </span>
          <span className="text-sm">{mensaje}</span>
        </div>
        <button
          onClick={onClose}
          className="ml-2 hover:bg-blue-600 rounded-full p-1 transition-all duration-300 hover:rotate-90"
        >
          <BsX className="text-xl" />
        </button>
      </div>
    </div>
  );
};

// Alternativa: Notificación tipo tarjeta con animación slide-up
const NotificacionTarjeta: React.FC<NotificacionProps> = ({ mensaje, tipo, onClose }) => {
  React.useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 5000);

    return () => clearTimeout(timer);
  }, [onClose]);

  const getIcon = () => {
    switch (tipo) {
      case 'success':
        return <FiCheckCircle className="text-2xl text-blue-600" />;
      case 'error':
        return <FiXCircle className="text-2xl text-blue-600" />;
      case 'warning':
        return <FiAlertCircle className="text-2xl text-blue-600" />;
      case 'info':
        return <FiBell className="text-2xl text-blue-600" />;
    }
  };

  const getTitulo = () => {
    switch (tipo) {
      case 'success':
        return 'Datos cargados';
      case 'error':
        return 'Error';
      case 'warning':
        return 'Atención';
      case 'info':
        return 'Información';
    }
  };

  return (
    <div className="fixed top-4 right-4 z-50 animate-slide-up">
      <div className="bg-white rounded-xl shadow-2xl p-4 max-w-md border-t-4 border-blue-500">
        <div className="flex items-start gap-3">
          <div className="text-blue-600">
            {getIcon()}
          </div>
          <div className="flex-1">
            <p className="text-gray-800 font-semibold">{getTitulo()}</p>
            <p className="text-gray-600 text-sm">{mensaje}</p>
            <p className="text-xs text-gray-400 mt-1">Hace un momento</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <BsX className="text-xl" />
          </button>
        </div>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  const [estudiantes, setEstudiantes] = useState<string[]>([]);
  const [nuevoEstudiante, setNuevoEstudiante] = useState<string>('');
  const [notificacion, setNotificacion] = useState<{ mensaje: string; tipo: 'success' | 'error' | 'warning' | 'info' } | null>(null);
  const [cargando, setCargando] = useState<boolean>(false);

  const API_URL = 'http://localhost:7071/api/estudiantes';

  const mostrarNotificacion = (mensaje: string, tipo: 'success' | 'error' | 'warning' | 'info') => {
    setNotificacion({ mensaje, tipo });
  };

  const cerrarNotificacion = () => {
    setNotificacion(null);
  };

  const obtenerRegistros = async (): Promise<void> => {
    setCargando(true);
    
    try {
      const response = await fetch(API_URL, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Error HTTP: ${response.status}`);
      }

      const data = await response.json();
      setEstudiantes(data.estudiantes || []);
      mostrarNotificacion('Registros obtenidos exitosamente de Azure', 'success');
    } catch (error) {
      console.error('Error en GET:', error);
      mostrarNotificacion('Error al conectar con el servidor', 'error');
    } finally {
      setCargando(false);
    }
  };

  const enviarEstudiante = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    
    if (!nuevoEstudiante.trim()) {
      mostrarNotificacion('El nombre del estudiante es requerido', 'warning');
      return;
    }

    setCargando(true);

    try {
      const response = await fetch(API_URL, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ nombre: nuevoEstudiante }),
      });

      if (!response.ok) {
        throw new Error(`Error HTTP: ${response.status}`);
      }

      const data = await response.json();
      setEstudiantes(data.estudiantes || []);
      setNuevoEstudiante('');
      mostrarNotificacion(`Estudiante agregado: ${nuevoEstudiante}`, 'success');
    } catch (error) {
      console.error('Error en PUT:', error);
      mostrarNotificacion('No se pudo agregar el estudiante', 'error');
    } finally {
      setCargando(false);
    }
  };


  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100">
      {/* Notificaciones - Cambia entre los diferentes componentes para probar estilos */}
      {notificacion && (
        <Notificacion
          mensaje={notificacion.mensaje}
          tipo={notificacion.tipo}
          onClose={cerrarNotificacion}
        />
      )}

      {/* Header */}
      <header className="bg-gradient-to-r from-blue-700 via-blue-800 to-black text-white py-8 px-4 shadow-xl">
        <div className="max-w-4xl mx-auto text-center">
          <div className="flex justify-center mb-3">
            <BsMortarboard className="text-5xl" />
          </div>
         
          <p className="text-xl opacity-90 flex items-center justify-center gap-2">
            <BsCloud className="text-2xl animate-pulse" />
            Tarea #3 - Azure Serverless
          </p>
          <div className="mt-4 flex justify-center space-x-4 text-sm">
            <span className="bg-white/20 px-3 py-1 rounded-full flex items-center gap-1">
              <BsPeopleFill /> Grupo 6
            </span>
            <span className="bg-white/20 px-3 py-1 rounded-full flex items-center gap-1">
              <BsLaptop /> 1S2026
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* Botón GET */}
        <div className="flex justify-center mb-8">
          <button
            onClick={obtenerRegistros}
            disabled={cargando}
            className="btn-primary px-8 py-3 text-lg shadow-md flex items-center gap-2"
          >
            {cargando ? (
              <span className="flex items-center gap-2">
                <FiLoader className="animate-spin h-5 w-5" />
                Cargando...
              </span>
            ) : (
              <>
                <BsCloudDownload className="text-xl" />
                Registros (GET)
              </>
            )}
          </button>
        </div>

        {/* Formulario PUT */}
        <div className="card mb-8">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <BsPersonBadge className="text-blue-600" />
            Agregar Nuevo Estudiante
          </h2>
          <form onSubmit={enviarEstudiante} className="space-y-4">
            <div>
              <label htmlFor="estudiante" className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
                <BsPersonCircle />
                Nombre y Carné
              </label>
              <input
                type="text"
                id="estudiante"
                value={nuevoEstudiante}
                onChange={(e) => setNuevoEstudiante(e.target.value)}
                placeholder="Ej: Juan Pérez - 202400000"
                disabled={cargando}
                className="input-field"
              />
            </div>
            <button
              type="submit"
              disabled={cargando}
              className="btn-primary w-full py-3 text-lg flex items-center justify-center gap-2"
            >
              {cargando ? (
                <>
                  <FiLoader className="animate-spin" />
                  Enviando...
                </>
              ) : (
                <>
                  <FiSend />
                  Enviar (PUT)
                </>
              )}
            </button>
          </form>
        </div>

        {/* Lista de Estudiantes */}
        <div className="card">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm flex items-center gap-1">
              <BsPeopleFill />
              {estudiantes.length} estudiantes
            </span>
            <FiList />
            Lista de Estudiantes
          </h2>
          
          {estudiantes.length > 0 ? (
            <ul className="space-y-2">
              {estudiantes.map((estudiante, index) => (
                <li key={index} className="estudiante-item animate-slide-in">
                  <div className="flex items-center">
                    <span className="bg-gradient-to-r from-blue-600 to-black text-white w-6 h-6 rounded-full flex items-center justify-center text-sm mr-3">
                      {index + 1}
                    </span>
                    <FiUser className="text-gray-500 mr-2" />
                    <span className="text-gray-700">{estudiante}</span>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="text-center py-8">
              <div className="text-gray-400 mb-4">
                <FiUsers className="mx-auto h-12 w-12" />
              </div>
              <p className="text-gray-500 mb-4">No hay estudiantes para mostrar</p>
              <div className="bg-gray-50 rounded-lg p-4 max-w-md mx-auto">
                <p className="text-sm font-medium text-gray-700 mb-2 flex items-center justify-center gap-1">
                  <BsTrophy className="text-blue-600" />
                  Integrantes iniciales:
                </p>
               
                <p className="text-xs text-gray-400 mt-3 flex items-center justify-center gap-1">
                  <BsCloudDownload className="text-sm" />
                  Haz clic en "Registros" para cargar desde la API
                </p>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-gradient-to-r from-blue-900 to-black py-6 mt-8">
        {/* Footer vacío */}
      </footer>
    </div>
  );
};

export default App;
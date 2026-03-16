import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { 
  FaCheckCircle, 
  FaExclamationCircle, 
  FaInfoCircle, 
  FaTimes 
} from 'react-icons/fa';

export type NotificationType = 'success' | 'error' | 'info' | 'warning';

interface NotificationProps {
  message: string;
  type?: NotificationType;
  duration?: number;
  onClose?: () => void;
}

interface NotificationContextType {
  showNotification: (message: string, type?: NotificationType, duration?: number) => void;
  hideNotification: () => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification debe ser usado dentro de NotificationProvider');
  }
  return context;
};

// Componente de notificación individual
const Notification: React.FC<NotificationProps & { isVisible: boolean }> = ({
  message,
  type = 'success',
  duration = 3000,
  onClose,
  isVisible
}) => {
  const [isLeaving, setIsLeaving] = useState(false);

  React.useEffect(() => {
    if (isVisible) {
      setIsLeaving(false);
    }
  }, [isVisible]);

  React.useEffect(() => {
    if (isVisible && duration > 0) {
      const timer = setTimeout(() => {
        setIsLeaving(true);
        setTimeout(() => {
          if (onClose) onClose();
        }, 300);
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [isVisible, duration, onClose]);

  const handleClose = () => {
    setIsLeaving(true);
    setTimeout(() => {
      if (onClose) onClose();
    }, 300);
  };

  if (!isVisible) return null;

  const getIcon = () => {
    switch (type) {
      case 'success':
        return <FaCheckCircle className="w-6 h-6 text-green-400" />;
      case 'error':
        return <FaExclamationCircle className="w-6 h-6 text-red-400" />;
      case 'warning':
        return <FaExclamationCircle className="w-6 h-6 text-yellow-400" />;
      case 'info':
        return <FaInfoCircle className="w-6 h-6 text-blue-400" />;
      default:
        return <FaCheckCircle className="w-6 h-6 text-green-400" />;
    }
  };

  const getBgColor = () => {
    switch (type) {
      case 'success':
        return 'from-green-500/20 to-emerald-500/20 border-green-500/30';
      case 'error':
        return 'from-red-500/20 to-rose-500/20 border-red-500/30';
      case 'warning':
        return 'from-yellow-500/20 to-amber-500/20 border-yellow-500/30';
      case 'info':
        return 'from-blue-500/20 to-cyan-500/20 border-blue-500/30';
      default:
        return 'from-green-500/20 to-emerald-500/20 border-green-500/30';
    }
  };

  return (
    <div className={`fixed top-5 right-5 z-50 ${isLeaving ? 'animate-slide-out' : 'animate-slide-in'}`}>
      <div className={`
        relative overflow-hidden
        bg-gradient-to-r ${getBgColor()}
        backdrop-blur-xl
        border
        rounded-2xl
        shadow-2xl
        min-w-[320px] max-w-md
        transform transition-all duration-300
        hover:scale-105
      `}>
        {/* Barra de progreso animada */}
        {!isLeaving && isVisible && (
          <div 
            className={`
              absolute bottom-0 left-0 h-1 
              bg-gradient-to-r from-white/60 to-white/30
              animate-progress-bar
            `}
            style={{ animationDuration: `${duration}ms` }}
          />
        )}

        <div className="relative p-4">
          <div className="flex items-start space-x-3">
            {/* Icono con animación de pulso */}
            <div className="flex-shrink-0 animate-bounce-subtle">
              {getIcon()}
            </div>
            
            {/* Mensaje */}
            <div className="flex-1 min-w-0">
              <p className={`text-sm font-medium ${
                type === 'success' ? 'text-green-400' :
                type === 'error' ? 'text-red-400' :
                type === 'warning' ? 'text-yellow-400' :
                'text-blue-400'
              }`}>
                {message}
              </p>
            </div>

            {/* Botón de cerrar */}
            <button
              onClick={handleClose}
              className="flex-shrink-0 text-gray-400 hover:text-white transition transform hover:rotate-90 duration-300"
            >
              <FaTimes className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Efectos de brillo */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 left-1/4 w-1/2 h-full bg-gradient-to-r from-transparent via-white/5 to-transparent transform -skew-x-12 animate-shine"></div>
        </div>
      </div>
    </div>
  );
};

// Provider component
export const NotificationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [notification, setNotification] = useState<{
    message: string;
    type: NotificationType;
    isVisible: boolean;
    duration: number;
  }>({
    message: '',
    type: 'success',
    isVisible: false,
    duration: 3000
  });

  const showNotification = useCallback((message: string, type: NotificationType = 'success', duration: number = 3000) => {
    setNotification({ message, type, isVisible: true, duration });
  }, []);

  const hideNotification = useCallback(() => {
    setNotification(prev => ({ ...prev, isVisible: false }));
  }, []);

  return (
    <NotificationContext.Provider value={{ showNotification, hideNotification }}>
      {children}
      <Notification
        message={notification.message}
        type={notification.type}
        isVisible={notification.isVisible}
        duration={notification.duration}
        onClose={hideNotification}
      />
    </NotificationContext.Provider>
  );
};

export default Notification;
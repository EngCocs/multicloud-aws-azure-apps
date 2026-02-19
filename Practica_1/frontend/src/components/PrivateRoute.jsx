// components/PrivateRoute.jsx
import { Navigate } from 'react-router-dom';  // <-- Asegúrate de importar Navigate

const PrivateRoute = ({ children }) => {
  const isAuthenticated = localStorage.getItem('userId');
  
  console.log('PrivateRoute - Autenticado:', !!isAuthenticated);
  
  if (!isAuthenticated) {
    // Redirigir al login si no está autenticado
    return <Navigate to="/login" replace />;
  }
  
  return children;
};

export default PrivateRoute;
import React from 'react';
import { Navigate } from 'react-router-dom';

const InicioUsuario: React.FC = () => {
  // Redirigir automáticamente a la vista de inicio de sesión
  return <Navigate to="/sesion/inicio" replace />;
};

export default InicioUsuario;
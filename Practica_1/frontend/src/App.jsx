// App.jsx corregido
import { BrowserRouter, Routes, Route, useNavigate, Navigate } from 'react-router-dom'  // <-- Agregué Navigate aquí
import Principal from './Views/Principal'
import Login from './Views/Login'
import Registro from './Views/Registro'
import ClientPrincipal from './Views/client/ClientPrincipal'  // Cartelera
import Edicion from './Views/client/Edicion'                  // Editar Perfil
import MiLista from './Views/client/MiLista'                 // Mi Lista
import PrivateRoute from './components/PrivateRoute'         // Importar el componente de ruta privada
import { useEffect } from 'react'
import authService from './services/authService'

function AppContent() {
  const navigate = useNavigate()

  // Efecto para verificar autenticación al inicio
  useEffect(() => {
    const checkAuth = () => {
      const isAuth = authService.isAuthenticated();
      console.log('Estado de autenticación:', isAuth);
    };
    checkAuth();
  }, []);

  const handleLogout = () => {
    authService.logout();
    navigate('/');
  };

  return (
    <Routes>
      {/* Rutas públicas */}
      <Route 
        path="/" 
        element={
          <Principal 
            onLoginClick={() => navigate('/login')}
            onRegisterClick={() => navigate('/registro')}  // <-- Cambié 'registros' a 'registro'
          />
        } 
      />
      <Route 
        path="/login" 
        element={
          <Login 
            onHomeClick={() => navigate('/')}
            onRegisterClick={() => navigate('/registro')}  // <-- Cambié 'registros' a 'registro'
            onLoginSuccess={() => {
              // Después de login exitoso, redirigir a cartelera
              navigate('/cliente/cartelera');
            }}
          />
        } 
      />
      <Route 
        path="/registro"  // <-- Cambié 'registros' a 'registro' para que coincida
        element={
          <Registro 
            onHomeClick={() => navigate('/')}
            onLoginClick={() => navigate('/login')}
            onRegisterSuccess={() => {
              // Después de registro exitoso, redirigir a login
              navigate('/login');
            }}
          />
        } 
      />
      
      {/* Rutas del cliente - PROTEGIDAS */}
      <Route 
        path="/cliente/cartelera" 
        element={
          <PrivateRoute>
            <ClientPrincipal 
              onLogout={handleLogout}
            />
          </PrivateRoute>
        } 
      />
      
      <Route 
        path="/cliente/perfil" 
        element={
          <PrivateRoute>
            <Edicion 
              onLogout={handleLogout}
            />
          </PrivateRoute>
        } 
      />
      
      <Route 
        path="/cliente/lista" 
        element={
          <PrivateRoute>
            <MiLista 
              onLogout={handleLogout}
            />
          </PrivateRoute>
        } 
      />
      
      {/* Redirección por defecto a cartelera */}
      <Route 
        path="/cliente" 
        element={
          <PrivateRoute>
            <ClientPrincipal 
              onLogout={handleLogout}
            />
          </PrivateRoute>
        } 
      />
      
      {/* Ruta para cualquier otra URL no encontrada */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  )
}

export default App
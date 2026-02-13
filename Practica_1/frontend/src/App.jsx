import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom'
import Principal from './Views/Principal'
import Login from './Views/Login'
import Registro from './Views/Registro'
import ClientPrincipal from './Views/client/ClientPrincipal'  // Cartelera
import Edicion from './Views/client/Edicion'                  // Editar Perfil
import MiLista from './Views/client/MiLista'                 // Mi Lista

function AppContent() {
  const navigate = useNavigate()

  return (
    <Routes>
      {/* Rutas públicas */}
      <Route 
        path="/" 
        element={
          <Principal 
            onLoginClick={() => navigate('/login')}
            onRegisterClick={() => navigate('/registros')}
          />
        } 
      />
      <Route 
        path="/login" 
        element={
          <Login 
            onHomeClick={() => navigate('/')}
            onRegisterClick={() => navigate('/registros')}
          />
        } 
      />
      <Route 
        path="/registros" 
        element={
          <Registro 
            onHomeClick={() => navigate('/')}
            onLoginClick={() => navigate('/login')}
          />
        } 
      />
      
      {/* Rutas del cliente - 3 vistas principales */}
      <Route path="/cliente/cartelera" element={<ClientPrincipal />} />
      <Route path="/cliente/perfil" element={<Edicion />} />
      <Route path="/cliente/lista" element={<MiLista />} />
      
      {/* Redirección por defecto a cartelera */}
      <Route path="/cliente" element={<ClientPrincipal />} />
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
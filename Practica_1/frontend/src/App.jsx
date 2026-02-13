import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom'
import Principal from './Views/Principal'
import Login from './Views/Login'
import Registro from './Views/Registro' // Importar la nueva vista

function AppContent() {
  const navigate = useNavigate()

  return (
    <Routes>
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
      {/* Actualizar la ruta de registro */}
      <Route 
        path="/registros" 
        element={
          <Registro 
            onHomeClick={() => navigate('/')}
            onLoginClick={() => navigate('/login')}
          />
        } 
      />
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
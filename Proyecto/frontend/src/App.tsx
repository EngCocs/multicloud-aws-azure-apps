// src/App.tsx
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Inicio from './pages/Inicio';
import Login from './pages/Login';
import Registro from './pages/Registro';
import VerificarCorreo from './pages/VerificarCorreo';
import Principal from './pages/Users/Principal';
import EditarPerfil from './pages/Users/EditarPerfil';
import Amigos from './pages/Users/Amigos';
import Chat from './pages/Users/Chat';
import MisPublicaciones from './pages/Users/MisPublicaciones';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Rutas públicas */}
          <Route path="/" element={<Inicio />} />
          <Route path="/login" element={<Login />} />
          <Route path="/registro" element={<Registro />} />
          <Route path="/verificar-correo" element={<VerificarCorreo />} />
          
          {/* Rutas protegidas */}
          <Route path="/principal" element={
            <ProtectedRoute>
              <Principal />
            </ProtectedRoute>
          } />
          <Route path="/perfil" element={
            <ProtectedRoute>
              <EditarPerfil />
            </ProtectedRoute>
          } />
          <Route path="/amigos" element={
            <ProtectedRoute>
              <Amigos />
            </ProtectedRoute>
          } />
          <Route path="/chat" element={
            <ProtectedRoute>
              <Chat />
            </ProtectedRoute>
          } />
          <Route path="/mis-publicaciones" element={
            <ProtectedRoute>
              <MisPublicaciones />
            </ProtectedRoute>
          } />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
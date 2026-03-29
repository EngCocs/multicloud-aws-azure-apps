// src/App.tsx
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Inicio from './pages/Inicio';
import Login from './pages/Login';
import Registro from './pages/Registro';
import Principal from './pages/Users/Principal';
import EditarPerfil from './pages/Users/EditarPerfil';
import Amigos from './pages/Users/Amigos';
import Chat from './pages/Users/Chat';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Rutas públicas */}
        <Route path="/" element={<Inicio />} />
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Registro />} />
        
        {/* Rutas de usuario (protegidas) */}
        <Route path="/principal" element={<Principal />} />
        <Route path="/perfil" element={<EditarPerfil />} />
        <Route path="/amigos" element={<Amigos />} />
        <Route path="/chat" element={<Chat />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
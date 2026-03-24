import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { NotificationProvider } from './components/Notification';
import Principal from './pages/Principal';
import Login from './pages/Login';
import Registro from './pages/Registro';
import InicioUsuario from './pages/sesion/iniciousuario';
import InicioSesion from './pages/sesion/InicioSesion';
import Tareas from './pages/sesion/Tareas';
import Archivos from './pages/sesion/Archivos';

function App() {
  return (
    <NotificationProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Principal />} />
          <Route path="/login" element={<Login />} />
          <Route path="/registro" element={<Registro />} />
          
          {/* Rutas de sesión */}
          <Route path="/sesion" element={<InicioUsuario />} />
          <Route path="/sesion/inicio" element={<InicioSesion />} />
          <Route path="/sesion/tareas" element={<Tareas />} />
          <Route path="/sesion/archivos" element={<Archivos />} />
        </Routes>
      </Router>
    </NotificationProvider>
  );
}

export default App;
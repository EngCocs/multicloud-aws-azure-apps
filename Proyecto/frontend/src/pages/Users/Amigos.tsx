// src/pages/Users/Amigos.tsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, UserPlus, UserCheck, UserX, Search, Clock } from 'lucide-react';
import MenuUsuario from '../../components/Users/MenuUsuario';
import SolicitudAmistad from '../../components/Users/SolicitudAmistad';

interface Usuario {
  id: string;
  nombre: string;
  fotoPerfil: string;
  amigosComunes?: number;
}

interface Solicitud {
  id: string;
  usuario: string;
  fotoPerfil: string;
  fecha: string;
}

const Amigos: React.FC = () => {
  const navigate = useNavigate();
  const [tab, setTab] = useState<'amigos' | 'solicitudes' | 'buscar'>('amigos');
  const [busqueda, setBusqueda] = useState('');

  // Datos de ejemplo - Reemplazar con API real
  const [amigos, setAmigos] = useState<Usuario[]>([
    { id: '1', nombre: 'Carlos López', fotoPerfil: 'https://via.placeholder.com/40', amigosComunes: 3 },
    { id: '2', nombre: 'María Pérez', fotoPerfil: 'https://via.placeholder.com/40', amigosComunes: 5 },
    { id: '3', nombre: 'Pedro Ramírez', fotoPerfil: 'https://via.placeholder.com/40', amigosComunes: 1 },
  ]);

  const [solicitudes, setSolicitudes] = useState<Solicitud[]>([
    { id: '1', usuario: 'Ana Gómez', fotoPerfil: 'https://via.placeholder.com/40', fecha: '2024-03-20' },
    { id: '2', usuario: 'Luis Fernández', fotoPerfil: 'https://via.placeholder.com/40', fecha: '2024-03-19' },
  ]);

  const [usuariosSugeridos, setUsuariosSugeridos] = useState<Usuario[]>([
    { id: '4', nombre: 'Elena Torres', fotoPerfil: 'https://via.placeholder.com/40' },
    { id: '5', nombre: 'Jorge Morales', fotoPerfil: 'https://via.placeholder.com/40' },
    { id: '6', nombre: 'Sofía Castro', fotoPerfil: 'https://via.placeholder.com/40' },
  ]);

  const handleLogout = () => {
    navigate('/');
  };

  const handleAceptarSolicitud = (id: string) => {
    setSolicitudes(solicitudes.filter(s => s.id !== id));
  };

  const handleRechazarSolicitud = (id: string) => {
    setSolicitudes(solicitudes.filter(s => s.id !== id));
  };

  const handleEnviarSolicitud = (id: string) => {
    setUsuariosSugeridos(usuariosSugeridos.filter(u => u.id !== id));
  };

  const handleEliminarAmigo = (id: string) => {
    setAmigos(amigos.filter(a => a.id !== id));
  };

  const amigosFiltrados = amigos.filter(a => 
    a.nombre.toLowerCase().includes(busqueda.toLowerCase())
  );

  const usuariosFiltrados = usuariosSugeridos.filter(u => 
    u.nombre.toLowerCase().includes(busqueda.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-black to-red-950/30">
      <MenuUsuario onLogout={handleLogout} />
      
      <div className="ml-64">
        <div className="container mx-auto px-6 py-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-white">Amigos</h1>
            <p className="text-gray-400 text-sm">Gestiona tus amigos y solicitudes</p>
          </div>

          {/* Tabs */}
          <div className="flex space-x-2 mb-6 border-b border-red-500/30">
            <button
              onClick={() => setTab('amigos')}
              className={`flex items-center space-x-2 px-4 py-2 transition ${
                tab === 'amigos'
                  ? 'text-red-400 border-b-2 border-red-500'
                  : 'text-gray-400 hover:text-red-400'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>Amigos ({amigos.length})</span>
            </button>
            <button
              onClick={() => setTab('solicitudes')}
              className={`flex items-center space-x-2 px-4 py-2 transition ${
                tab === 'solicitudes'
                  ? 'text-red-400 border-b-2 border-red-500'
                  : 'text-gray-400 hover:text-red-400'
              }`}
            >
              <UserPlus className="w-4 h-4" />
              <span>Solicitudes ({solicitudes.length})</span>
            </button>
            <button
              onClick={() => setTab('buscar')}
              className={`flex items-center space-x-2 px-4 py-2 transition ${
                tab === 'buscar'
                  ? 'text-red-400 border-b-2 border-red-500'
                  : 'text-gray-400 hover:text-red-400'
              }`}
            >
              <Search className="w-4 h-4" />
              <span>Buscar personas</span>
            </button>
          </div>

          {/* Buscador */}
          {(tab === 'amigos' || tab === 'buscar') && (
            <div className="relative mb-6">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Buscar por nombre..."
                className="w-full pl-10 pr-3 py-2 bg-black/50 border border-red-500/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-red-500"
              />
            </div>
          )}

          {/* Contenido */}
          {tab === 'amigos' && (
            <div className="space-y-3">
              {amigosFiltrados.length === 0 ? (
                <div className="text-center py-12">
                  <Users className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                  <p className="text-gray-400">No tienes amigos agregados</p>
                </div>
              ) : (
                amigosFiltrados.map((amigo) => (
                  <div key={amigo.id} className="bg-black/40 backdrop-blur-sm border border-red-500/20 rounded-lg p-4 flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <img src={amigo.fotoPerfil} alt={amigo.nombre} className="w-12 h-12 rounded-full object-cover" />
                      <div>
                        <h4 className="text-white font-medium">{amigo.nombre}</h4>
                        {amigo.amigosComunes && (
                          <p className="text-gray-500 text-xs">{amigo.amigosComunes} amigos en común</p>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={() => handleEliminarAmigo(amigo.id)}
                      className="flex items-center space-x-1 text-red-400 hover:text-red-300 transition text-sm"
                    >
                      <UserX className="w-4 h-4" />
                      <span>Eliminar</span>
                    </button>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'solicitudes' && (
            <div className="space-y-3">
              {solicitudes.length === 0 ? (
                <div className="text-center py-12">
                  <Clock className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                  <p className="text-gray-400">No hay solicitudes pendientes</p>
                </div>
              ) : (
                solicitudes.map((solicitud) => (
                  <SolicitudAmistad
                    key={solicitud.id}
                    id={solicitud.id}
                    usuario={solicitud.usuario}
                    fotoPerfil={solicitud.fotoPerfil}
                    fecha={solicitud.fecha}
                    onAceptar={handleAceptarSolicitud}
                    onRechazar={handleRechazarSolicitud}
                  />
                ))
              )}
            </div>
          )}

          {tab === 'buscar' && (
            <div className="space-y-3">
              {usuariosFiltrados.length === 0 ? (
                <div className="text-center py-12">
                  <Users className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                  <p className="text-gray-400">No se encontraron usuarios</p>
                </div>
              ) : (
                usuariosFiltrados.map((usuario) => (
                  <div key={usuario.id} className="bg-black/40 backdrop-blur-sm border border-red-500/20 rounded-lg p-4 flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <img src={usuario.fotoPerfil} alt={usuario.nombre} className="w-12 h-12 rounded-full object-cover" />
                      <h4 className="text-white font-medium">{usuario.nombre}</h4>
                    </div>
                    <button
                      onClick={() => handleEnviarSolicitud(usuario.id)}
                      className="flex items-center space-x-1 bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 text-white px-3 py-1.5 rounded-lg text-sm transition"
                    >
                      <UserPlus className="w-4 h-4" />
                      <span>Enviar solicitud</span>
                    </button>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Amigos;
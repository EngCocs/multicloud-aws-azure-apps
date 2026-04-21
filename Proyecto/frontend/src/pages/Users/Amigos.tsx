// src/pages/Users/Amigos.tsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, UserPlus, Search, Clock, UserMinus, UserX, UserCheck, X } from 'lucide-react';
import MenuUsuario from '../../components/Users/MenuUsuario';
import { authService } from '../../services/auth.service';

interface Amigo {
  amigo_id: number;
  amigo_nombre: string;
  amigo_foto: string;
  fecha_amistad: string;
}

interface SolicitudPendiente {
  solicitud_id: number;
  emisor_id: number;
  usuario_nombre?: string;
  usuario_foto?: string;
  fecha_solicitud: string;
}

interface UsuarioParaAgregar {
  usuario_id: number;
  username: string;
  nombre_completo: string;
  foto_perfil_url: string;
}

const Amigos: React.FC = () => {
  const navigate = useNavigate();
  const [tab, setTab] = useState<'amigos' | 'solicitudes' | 'agregar'>('amigos');
  const [busqueda, setBusqueda] = useState('');
  const [busquedaAgregar, setBusquedaAgregar] = useState('');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [exito, setExito] = useState<string | null>(null);
  
  const [amigos, setAmigos] = useState<Amigo[]>([]);
  const [solicitudes, setSolicitudes] = useState<SolicitudPendiente[]>([]);
  const [usuariosEncontrados, setUsuariosEncontrados] = useState<UsuarioParaAgregar[]>([]);
  const [buscandoUsuarios, setBuscandoUsuarios] = useState(false);
  const [usuarioId, setUsuarioId] = useState<number | null>(null);

  // Obtener usuario actual
  useEffect(() => {
    const id = authService.getCurrentUserId();
    if (!id) {
      navigate('/login');
      return;
    }
    setUsuarioId(parseInt(id));
  }, [navigate]);

  // Cargar datos cuando tenemos el usuarioId
  useEffect(() => {
    if (usuarioId) {
      cargarDatos();
    }
  }, [usuarioId]);

  // Buscar usuarios cuando cambia el texto de búsqueda
  useEffect(() => {
    if (tab === 'agregar' && busquedaAgregar.trim().length >= 2) {
      const timeoutId = setTimeout(() => {
        buscarUsuarios();
      }, 500);
      return () => clearTimeout(timeoutId);
    } else if (busquedaAgregar.trim().length < 2) {
      setUsuariosEncontrados([]);
    }
  }, [busquedaAgregar, tab]);

  const cargarDatos = async () => {
    if (!usuarioId) return;
    
    setCargando(true);
    setError(null);
    
    try {
      await Promise.all([
        cargarAmigos(),
        cargarSolicitudes()
      ]);
    } catch (err: any) {
      console.error('Error cargando datos:', err);
      setError(err.message || 'Error al cargar los datos');
    } finally {
      setCargando(false);
    }
  };

  const cargarAmigos = async () => {
    if (!usuarioId) return;
    
    try {
      const response = await fetch(`http://semi1balanceadorproyecto-30309830.us-east-2.elb.amazonaws.com/api/usuarios/amigos?usuario_id=${usuarioId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        throw new Error('Error al cargar amigos');
      }
      
      const data = await response.json();
      
      if (data && Array.isArray(data)) {
        setAmigos(data.map((amigo: any) => ({
          amigo_id: amigo.amigo_id,
          amigo_nombre: amigo.amigo_nombre || `Usuario ${amigo.amigo_id}`,
          amigo_foto: amigo.amigo_foto || 'https://via.placeholder.com/40',
          fecha_amistad: amigo.fecha_amistad || new Date().toISOString()
        })));
      } else {
        setAmigos([]);
      }
    } catch (err) {
      console.error('Error cargando amigos:', err);
      setAmigos([]);
    }
  };

  const cargarSolicitudes = async () => {
    if (!usuarioId) return;
    
    try {
      const response = await fetch(`http://semi1balanceadorproyecto-30309830.us-east-2.elb.amazonaws.com/api/usuarios/solicitudes?usuario_id=${usuarioId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        throw new Error('Error al cargar solicitudes');
      }
      
      const data = await response.json();
      
      if (data && Array.isArray(data)) {
        setSolicitudes(data);
      } else {
        setSolicitudes([]);
      }
    } catch (err) {
      console.error('Error cargando solicitudes:', err);
      setSolicitudes([]);
    }
  };

  const buscarUsuarios = async () => {
    if (!usuarioId || busquedaAgregar.trim().length < 2) return;
    
    setBuscandoUsuarios(true);
    setError(null);
    
    try {
      // Buscar usuarios por nombre o username
      const response = await fetch(`http://semi1balanceadorproyecto-30309830.us-east-2.elb.amazonaws.com/api/usuarios/buscar?q=${encodeURIComponent(busquedaAgregar)}&usuario_id=${usuarioId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        throw new Error('Error al buscar usuarios');
      }
      
      const data = await response.json();
      
      if (data && Array.isArray(data)) {
        setUsuariosEncontrados(data);
      } else {
        setUsuariosEncontrados([]);
      }
    } catch (err: any) {
      console.error('Error buscando usuarios:', err);
      setError(err.message || 'Error al buscar usuarios');
      setUsuariosEncontrados([]);
    } finally {
      setBuscandoUsuarios(false);
    }
  };

  const handleEnviarSolicitud = async (receptorId: number) => {
    if (!usuarioId) return;
    
    try {
      const response = await fetch(`http://semi1balanceadorproyecto-30309830.us-east-2.elb.amazonaws.com/api/usuarios/solicitud`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          emisor_id: usuarioId,
          receptor_id: receptorId
        }),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Error al enviar solicitud');
      }
      
      // Eliminar usuario de la lista de resultados
      setUsuariosEncontrados(prev => prev.filter(u => u.usuario_id !== receptorId));
      setExito('¡Solicitud de amistad enviada!');
      setTimeout(() => setExito(null), 3000);
      
      // Recargar solicitudes pendientes
      await cargarSolicitudes();
    } catch (err: any) {
      console.error('Error enviando solicitud:', err);
      setError(err.message || 'Error al enviar solicitud');
      setTimeout(() => setError(null), 3000);
    }
  };

  const handleAceptarSolicitud = async (solicitudId: number) => {
    try {
      const response = await fetch(`http://semi1balanceadorproyecto-30309830.us-east-2.elb.amazonaws.com/api/usuarios/solicitud/${solicitudId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ estado: 'aceptada' }),
      });
      
      if (!response.ok) {
        throw new Error('Error al aceptar solicitud');
      }
      
      setExito('¡Solicitud aceptada!');
      setTimeout(() => setExito(null), 3000);
      
      // Recargar datos
      await cargarAmigos();
      await cargarSolicitudes();
    } catch (err: any) {
      console.error('Error aceptando solicitud:', err);
      setError(err.message || 'Error al aceptar solicitud');
      setTimeout(() => setError(null), 3000);
    }
  };

  const handleRechazarSolicitud = async (solicitudId: number) => {
    try {
      const response = await fetch(`http://semi1balanceadorproyecto-30309830.us-east-2.elb.amazonaws.com/api/usuarios/solicitud/${solicitudId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ estado: 'rechazada' }),
      });
      
      if (!response.ok) {
        throw new Error('Error al rechazar solicitud');
      }
      
      await cargarSolicitudes();
    } catch (err: any) {
      console.error('Error rechazando solicitud:', err);
      setError(err.message || 'Error al rechazar solicitud');
      setTimeout(() => setError(null), 3000);
    }
  };

  const handleEliminarAmigo = async (amigoId: number) => {
    if (!usuarioId) return;
    
    try {
      const response = await fetch(`http://semi1balanceadorproyecto-30309830.us-east-2.elb.amazonaws.com/api/usuarios/amigos/${amigoId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ usuario_id: usuarioId }),
      });
      
      if (!response.ok) {
        throw new Error('Error al eliminar amigo');
      }
      
      await cargarAmigos();
    } catch (err: any) {
      console.error('Error eliminando amigo:', err);
      setError(err.message || 'Error al eliminar amigo');
      setTimeout(() => setError(null), 3000);
    }
  };

  const handleLogout = () => {
    authService.logout();
    navigate('/');
  };

  const amigosFiltrados = amigos.filter(a => 
    a.amigo_nombre.toLowerCase().includes(busqueda.toLowerCase())
  );

  if (cargando && amigos.length === 0 && solicitudes.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-black via-black to-red-950/30 flex items-center justify-center">
        <div className="text-white text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-500 mx-auto mb-4"></div>
          <p>Cargando amigos...</p>
        </div>
      </div>
    );
  }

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

          {/* Mensajes de éxito/error */}
          {exito && (
            <div className="mb-4 p-3 bg-green-500/20 border border-green-500/50 rounded-lg text-green-300 text-sm">
              {exito}
            </div>
          )}
          {error && (
            <div className="mb-4 p-3 bg-red-500/20 border border-red-500/50 rounded-lg text-red-300 text-sm">
              {error}
            </div>
          )}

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
              onClick={() => setTab('agregar')}
              className={`flex items-center space-x-2 px-4 py-2 transition ${
                tab === 'agregar'
                  ? 'text-red-400 border-b-2 border-red-500'
                  : 'text-gray-400 hover:text-red-400'
              }`}
            >
              <Search className="w-4 h-4" />
              <span>Agregar Amigo</span>
            </button>
          </div>

          {/* Buscador de amigos (solo en pestaña amigos) */}
          {tab === 'amigos' && (
            <div className="relative mb-6">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Buscar amigos por nombre..."
                className="w-full pl-10 pr-3 py-2 bg-black/50 border border-red-500/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-red-500"
              />
            </div>
          )}

          {/* Contenido - Amigos */}
          {tab === 'amigos' && (
            <div className="space-y-3">
              {amigosFiltrados.length === 0 ? (
                <div className="text-center py-12">
                  <Users className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                  <p className="text-gray-400">
                    {busqueda ? 'No se encontraron amigos' : 'No tienes amigos agregados'}
                  </p>
                  {!busqueda && (
                    <button
                      onClick={() => setTab('agregar')}
                      className="mt-4 text-red-400 hover:text-red-300 text-sm"
                    >
                      Buscar personas para conectar
                    </button>
                  )}
                </div>
              ) : (
                amigosFiltrados.map((amigo) => (
                  <div key={amigo.amigo_id} className="bg-black/40 backdrop-blur-sm border border-red-500/20 rounded-lg p-4 flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <img 
                        src={amigo.amigo_foto} 
                        alt={amigo.amigo_nombre} 
                        className="w-12 h-12 rounded-full object-cover" 
                      />
                      <div>
                        <h4 className="text-white font-medium">{amigo.amigo_nombre}</h4>
                        <p className="text-gray-500 text-xs">
                          Amigo desde {new Date(amigo.fecha_amistad).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleEliminarAmigo(amigo.amigo_id)}
                      className="flex items-center space-x-1 text-red-400 hover:text-red-300 transition text-sm"
                    >
                      <UserMinus className="w-4 h-4" />
                      <span>Eliminar</span>
                    </button>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Contenido - Solicitudes */}
          {tab === 'solicitudes' && (
            <div className="space-y-3">
              {solicitudes.length === 0 ? (
                <div className="text-center py-12">
                  <Clock className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                  <p className="text-gray-400">No hay solicitudes pendientes</p>
                </div>
              ) : (
                solicitudes.map((solicitud) => (
                  <div key={solicitud.solicitud_id} className="bg-black/40 backdrop-blur-sm border border-red-500/20 rounded-lg p-4 flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <img 
                        src={solicitud.usuario_foto || 'https://via.placeholder.com/40'} 
                        alt={solicitud.usuario_nombre || `Usuario ${solicitud.emisor_id}`} 
                        className="w-12 h-12 rounded-full object-cover" 
                      />
                      <div>
                        <h4 className="text-white font-medium">
                          {solicitud.usuario_nombre || `Usuario ${solicitud.emisor_id}`}
                        </h4>
                        <p className="text-gray-500 text-xs">
                          Solicitud enviada el {new Date(solicitud.fecha_solicitud).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleAceptarSolicitud(solicitud.solicitud_id)}
                        className="flex items-center space-x-1 bg-green-600/80 hover:bg-green-600 text-white px-3 py-1.5 rounded-lg text-sm transition"
                      >
                        <UserCheck className="w-4 h-4" />
                        <span>Aceptar</span>
                      </button>
                      <button
                        onClick={() => handleRechazarSolicitud(solicitud.solicitud_id)}
                        className="flex items-center space-x-1 bg-red-600/80 hover:bg-red-600 text-white px-3 py-1.5 rounded-lg text-sm transition"
                      >
                        <UserX className="w-4 h-4" />
                        <span>Rechazar</span>
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Contenido - Agregar Amigo */}
          {tab === 'agregar' && (
            <div>
              {/* Input de búsqueda */}
              <div className="relative mb-6">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={busquedaAgregar}
                  onChange={(e) => setBusquedaAgregar(e.target.value)}
                  placeholder="Buscar por nombre o usuario (mínimo 2 caracteres)..."
                  className="w-full pl-10 pr-3 py-3 bg-black/50 border border-red-500/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-red-500"
                />
              </div>

              {/* Resultados de búsqueda */}
              {buscandoUsuarios ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-red-500 mx-auto mb-2"></div>
                  <p className="text-gray-400 text-sm">Buscando usuarios...</p>
                </div>
              ) : busquedaAgregar.trim().length >= 2 && usuariosEncontrados.length === 0 ? (
                <div className="text-center py-12">
                  <Users className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                  <p className="text-gray-400">No se encontraron usuarios</p>
                  <p className="text-gray-500 text-sm mt-1">Intenta con otro nombre</p>
                </div>
              ) : usuariosEncontrados.length > 0 ? (
                <div className="space-y-3">
                  {usuariosEncontrados.map((usuario) => (
                    <div key={usuario.usuario_id} className="bg-black/40 backdrop-blur-sm border border-red-500/20 rounded-lg p-4 flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <img 
                          src={usuario.foto_perfil_url || 'https://via.placeholder.com/40'} 
                          alt={usuario.nombre_completo} 
                          className="w-12 h-12 rounded-full object-cover" 
                        />
                        <div>
                          <h4 className="text-white font-medium">{usuario.nombre_completo}</h4>
                          <p className="text-gray-500 text-xs">@{usuario.username}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => handleEnviarSolicitud(usuario.usuario_id)}
                        className="flex items-center space-x-1 bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 text-white px-3 py-1.5 rounded-lg text-sm transition"
                      >
                        <UserPlus className="w-4 h-4" />
                        <span>Enviar solicitud</span>
                      </button>
                    </div>
                  ))}
                </div>
              ) : busquedaAgregar.trim().length > 0 && busquedaAgregar.trim().length < 2 ? (
                <div className="text-center py-12">
                  <p className="text-gray-500 text-sm">Escribe al menos 2 caracteres para buscar</p>
                </div>
              ) : null}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Amigos;
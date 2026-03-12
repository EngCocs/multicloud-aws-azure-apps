import React, { useState } from 'react';
import { 
  FaTasks, 
  FaPlus, 
  FaEdit, 
  FaTrash, 
  FaCheckCircle, 
  FaRegCircle, 
  FaSave, 
  FaTimes,
  FaClock
} from 'react-icons/fa';
import MenuSesion from '../../components/sesion/MenuSesion';

interface Tarea {
  id: string;
  titulo: string;
  descripcion: string;
  fechaCreacion: string;
  completada: boolean;
}

const Tareas: React.FC = () => {
  const [tareas, setTareas] = useState<Tarea[]>([
    {
      id: '1',
      titulo: 'Configurar instancia EC2',
      descripcion: 'Crear y configurar instancia EC2 para backend de Node.js',
      fechaCreacion: '2024-03-15',
      completada: true
    },
    {
      id: '2',
      titulo: 'Configurar Azure VM',
      descripcion: 'Crear máquina virtual en Azure para backend de Python',
      fechaCreacion: '2024-03-16',
      completada: false
    },
    {
      id: '3',
      titulo: 'Implementar funciones serverless',
      descripcion: 'Crear funciones Lambda y Azure Functions para carga de archivos',
      fechaCreacion: '2024-03-17',
      completada: false
    }
  ]);

  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState<'crear' | 'editar'>('crear');
  const [currentTarea, setCurrentTarea] = useState<Tarea | null>(null);
  const [formData, setFormData] = useState({
    titulo: '',
    descripcion: '',
    fechaCreacion: new Date().toISOString().split('T')[0]
  });

  // Obtener fecha actual en formato YYYY-MM-DD
  const getFechaActual = () => {
    return new Date().toISOString().split('T')[0];
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const abrirModalCrear = () => {
    setModalMode('crear');
    setFormData({
      titulo: '',
      descripcion: '',
      fechaCreacion: getFechaActual()
    });
    setShowModal(true);
  };

  const abrirModalEditar = (tarea: Tarea) => {
    setModalMode('editar');
    setCurrentTarea(tarea);
    setFormData({
      titulo: tarea.titulo,
      descripcion: tarea.descripcion,
      fechaCreacion: tarea.fechaCreacion
    });
    setShowModal(true);
  };

  const cerrarModal = () => {
    setShowModal(false);
    setCurrentTarea(null);
  };

  const guardarTarea = () => {
    if (!formData.titulo.trim() || !formData.descripcion.trim()) {
      alert('Por favor completa todos los campos');
      return;
    }

    if (modalMode === 'crear') {
      // Crear nueva tarea
      const nuevaTarea: Tarea = {
        id: Date.now().toString(),
        titulo: formData.titulo,
        descripcion: formData.descripcion,
        fechaCreacion: formData.fechaCreacion,
        completada: false
      };
      setTareas([...tareas, nuevaTarea]);
    } else {
      // Editar tarea existente
      if (currentTarea) {
        const tareasActualizadas = tareas.map(t => 
          t.id === currentTarea.id 
            ? { ...t, titulo: formData.titulo, descripcion: formData.descripcion, fechaCreacion: formData.fechaCreacion }
            : t
        );
        setTareas(tareasActualizadas);
      }
    }
    
    cerrarModal();
  };

  const toggleCompletada = (id: string) => {
    const tareasActualizadas = tareas.map(t => 
      t.id === id ? { ...t, completada: !t.completada } : t
    );
    setTareas(tareasActualizadas);
  };

  const eliminarTarea = (id: string) => {
    if (window.confirm('¿Estás seguro de que deseas eliminar esta tarea?')) {
      const tareasActualizadas = tareas.filter(t => t.id !== id);
      setTareas(tareasActualizadas);
    }
  };

  // Estadísticas
  const tareasCompletadas = tareas.filter(t => t.completada).length;
  const tareasPendientes = tareas.filter(t => !t.completada).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900">
      <MenuSesion />
      
      <div className="container mx-auto px-6 py-8">
        {/* Header con estadísticas */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
              Gestión de <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400">Tareas</span>
            </h1>
            <p className="text-gray-400">Administra todas tus tareas pendientes y completadas</p>
          </div>
          
          <button
            onClick={abrirModalCrear}
            className="mt-4 md:mt-0 flex items-center space-x-2 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white px-6 py-3 rounded-lg transition transform hover:scale-105"
          >
            <FaPlus />
            <span>Nueva Tarea</span>
          </button>
        </div>

        {/* Tarjetas de estadísticas */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white/5 backdrop-blur-sm p-6 rounded-xl border border-blue-500/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Total Tareas</p>
                <p className="text-3xl font-bold text-white mt-1">{tareas.length}</p>
              </div>
              <div className="bg-blue-500/20 p-3 rounded-lg">
                <FaTasks className="text-blue-400 text-2xl" />
              </div>
            </div>
          </div>

          <div className="bg-white/5 backdrop-blur-sm p-6 rounded-xl border border-green-500/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Completadas</p>
                <p className="text-3xl font-bold text-white mt-1">{tareasCompletadas}</p>
              </div>
              <div className="bg-green-500/20 p-3 rounded-lg">
                <FaCheckCircle className="text-green-400 text-2xl" />
              </div>
            </div>
          </div>

          <div className="bg-white/5 backdrop-blur-sm p-6 rounded-xl border border-yellow-500/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Pendientes</p>
                <p className="text-3xl font-bold text-white mt-1">{tareasPendientes}</p>
              </div>
              <div className="bg-yellow-500/20 p-3 rounded-lg">
                <FaClock className="text-yellow-400 text-2xl" />
              </div>
            </div>
          </div>
        </div>

        {/* Lista de tareas */}
        <div className="bg-white/5 backdrop-blur-sm rounded-xl border border-blue-500/20 overflow-hidden">
          {tareas.length === 0 ? (
            <div className="text-center py-16">
              <FaTasks className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <h3 className="text-xl text-white mb-2">No hay tareas</h3>
              <p className="text-gray-400">Comienza creando tu primera tarea</p>
            </div>
          ) : (
            <div className="divide-y divide-blue-500/20">
              {tareas.map((tarea) => (
                <div key={tarea.id} className={`p-6 hover:bg-white/5 transition ${tarea.completada ? 'opacity-75' : ''}`}>
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-start space-x-4 flex-1">
                      <button
                        onClick={() => toggleCompletada(tarea.id)}
                        className={`mt-1 transition transform hover:scale-110 ${tarea.completada ? 'text-green-400' : 'text-gray-400 hover:text-blue-400'}`}
                      >
                        {tarea.completada ? <FaCheckCircle className="w-6 h-6" /> : <FaRegCircle className="w-6 h-6" />}
                      </button>
                      
                      <div className="flex-1">
                        <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-4">
                          <h3 className={`text-lg font-semibold ${tarea.completada ? 'text-gray-400 line-through' : 'text-white'}`}>
                            {tarea.titulo}
                          </h3>
                          <span className="text-xs text-gray-500 flex items-center">
                            <FaClock className="mr-1" />
                            {new Date(tarea.fechaCreacion).toLocaleDateString('es-ES', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric'
                            })}
                          </span>
                        </div>
                        <p className={`text-sm mt-1 ${tarea.completada ? 'text-gray-500' : 'text-gray-400'}`}>
                          {tarea.descripcion}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 ml-10 md:ml-0">
                      <button
                        onClick={() => abrirModalEditar(tarea)}
                        className="p-2 text-gray-400 hover:text-blue-400 transition rounded-lg hover:bg-blue-500/10"
                        title="Editar tarea"
                      >
                        <FaEdit className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => eliminarTarea(tarea.id)}
                        className="p-2 text-gray-400 hover:text-red-400 transition rounded-lg hover:bg-red-500/10"
                        title="Eliminar tarea"
                      >
                        <FaTrash className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Modal para crear/editar tareas */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl max-w-md w-full p-6 border border-blue-500/30 shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-white">
                {modalMode === 'crear' ? 'Crear Nueva Tarea' : 'Editar Tarea'}
              </h3>
              <button
                onClick={cerrarModal}
                className="text-gray-400 hover:text-white transition"
              >
                <FaTimes className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Título de la tarea
                </label>
                <input
                  type="text"
                  name="titulo"
                  value={formData.titulo}
                  onChange={handleInputChange}
                  className="w-full bg-gray-700/50 border border-gray-600 rounded-lg px-4 py-2 text-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30 outline-none transition"
                  placeholder="Ej: Configurar servidor backend"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Descripción de la tarea
                </label>
                <textarea
                  name="descripcion"
                  value={formData.descripcion}
                  onChange={handleInputChange}
                  rows={3}
                  className="w-full bg-gray-700/50 border border-gray-600 rounded-lg px-4 py-2 text-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30 outline-none transition resize-none"
                  placeholder="Describe los detalles de la tarea..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Fecha de creación
                </label>
                <input
                  type="date"
                  name="fechaCreacion"
                  value={formData.fechaCreacion}
                  onChange={handleInputChange}
                  className="w-full bg-gray-700/50 border border-gray-600 rounded-lg px-4 py-2 text-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30 outline-none transition"
                />
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  onClick={cerrarModal}
                  className="flex-1 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition"
                >
                  Cancelar
                </button>
                <button
                  onClick={guardarTarea}
                  className="flex-1 flex items-center justify-center space-x-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white rounded-lg transition transform hover:scale-105"
                >
                  <FaSave />
                  <span>Guardar</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Tareas;
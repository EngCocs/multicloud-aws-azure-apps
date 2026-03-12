import React, { useState } from 'react';
import { 
  FaCloud, 
  FaImage, 
  FaFileAlt, 
  FaUpload, 
  FaTrash, 
  FaEye,
  FaFileImage,
  FaFilePdf,
  FaFileWord,
  FaFileExcel,
  FaFilePowerpoint,
  FaFileArchive,
  FaFileCode,
  FaFile,
  FaTimes
} from 'react-icons/fa';
import MenuSesion from '../../components/sesion/MenuSesion';

interface Archivo {
  id: string;
  nombre: string;
  tipo: string;
  tamaño: string;
  fechaSubida: string;
  url: string;
  contenido?: string; // Para archivos de texto
  tipoArchivo: 'imagen' | 'texto' | 'otro';
}

const Archivos: React.FC = () => {
  const [archivos, setArchivos] = useState<Archivo[]>([
    {
      id: '1',
      nombre: 'Diagrama arquitectura AWS.png',
      tipo: 'image/png',
      tamaño: '2.4 MB',
      fechaSubida: '2024-03-15',
      url: 'https://images.unsplash.com/photo-1667372393119-3d4c48d07fc9?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
      tipoArchivo: 'imagen'
    },
    {
      id: '2',
      nombre: 'configuracion_ec2.txt',
      tipo: 'text/plain',
      tamaño: '1.2 KB',
      fechaSubida: '2024-03-16',
      url: '#',
      contenido: '# Configuración de Instancia EC2\n\n## Pasos realizados:\n1. Crear instancia t2.micro\n2. Configurar grupo de seguridad (puertos 22, 80, 3000)\n3. Asignar IP elástica\n4. Instalar Node.js y npm\n5. Clonar repositorio del backend\n6. Configurar variables de entorno\n7. Iniciar servidor con PM2',
      tipoArchivo: 'texto'
    },
    {
      id: '3',
      nombre: 'manual_despliegue_azure.txt',
      tipo: 'text/plain',
      tamaño: '3.5 KB',
      fechaSubida: '2024-03-17',
      url: '#',
      contenido: '# Manual de Despliegue en Azure\n\n## Requisitos previos\n- Cuenta de Azure con suscripción activa\n- Azure CLI instalado\n- Python 3.9+\n\n## Pasos\n1. Crear grupo de recursos\n2. Crear máquina virtual (Ubuntu 20.04)\n3. Configurar NSG (puertos: 22, 80, 5000)\n4. Conectar por SSH\n5. Instalar Python y dependencias\n6. Configurar entorno virtual\n7. Desplegar aplicación Flask',
      tipoArchivo: 'texto'
    },
    {
      id: '4',
      nombre: 'logo_proyecto.jpg',
      tipo: 'image/jpeg',
      tamaño: '156 KB',
      fechaSubida: '2024-03-18',
      url: 'https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
      tipoArchivo: 'imagen'
    }
  ]);

  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedFile, setSelectedFile] = useState<Archivo | null>(null);
  const [uploadType, setUploadType] = useState<'imagen' | 'texto'>('imagen');
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [fileContent, setFileContent] = useState('');

  // Estadísticas
  const totalArchivos = archivos.length;
  const totalImagenes = archivos.filter(a => a.tipoArchivo === 'imagen').length;
  const totalTextos = archivos.filter(a => a.tipoArchivo === 'texto').length;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    
    if (uploadType === 'imagen' && file.type.startsWith('image/')) {
      reader.onloadend = () => {
        setFilePreview(reader.result as string);
        
        // Crear nuevo archivo de imagen
        const nuevoArchivo: Archivo = {
          id: Date.now().toString(),
          nombre: file.name,
          tipo: file.type,
          tamaño: (file.size / 1024).toFixed(2) + ' KB',
          fechaSubida: new Date().toISOString().split('T')[0],
          url: reader.result as string,
          tipoArchivo: 'imagen'
        };
        
        setArchivos([nuevoArchivo, ...archivos]);
        setShowUploadModal(false);
        setFilePreview(null);
      };
      reader.readAsDataURL(file);
    } 
    else if (uploadType === 'texto' && file.type === 'text/plain') {
      reader.onloadend = () => {
        const content = reader.result as string;
        
        // Crear nuevo archivo de texto
        const nuevoArchivo: Archivo = {
          id: Date.now().toString(),
          nombre: file.name,
          tipo: file.type,
          tamaño: (file.size / 1024).toFixed(2) + ' KB',
          fechaSubida: new Date().toISOString().split('T')[0],
          url: '#',
          contenido: content,
          tipoArchivo: 'texto'
        };
        
        setArchivos([nuevoArchivo, ...archivos]);
        setShowUploadModal(false);
        setFileContent('');
      };
      reader.readAsText(file);
    } else {
      alert(`Por favor, selecciona un archivo de tipo ${uploadType === 'imagen' ? 'imagen' : 'texto'} válido.`);
    }
  };

  const handleDeleteFile = (id: string) => {
    if (window.confirm('¿Estás seguro de que deseas eliminar este archivo?')) {
      setArchivos(archivos.filter(a => a.id !== id));
    }
  };

  const handleViewFile = (archivo: Archivo) => {
    setSelectedFile(archivo);
    setShowViewModal(true);
  };

  // Función para obtener el ícono según el tipo de archivo
  const getFileIcon = (archivo: Archivo) => {
    if (archivo.tipoArchivo === 'imagen') {
      return <FaImage className="w-8 h-8 text-blue-400" />;
    } else if (archivo.tipoArchivo === 'texto') {
      return <FaFileAlt className="w-8 h-8 text-green-400" />;
    } else {
      if (archivo.tipo.includes('pdf')) return <FaFilePdf className="w-8 h-8 text-red-400" />;
      if (archivo.tipo.includes('word') || archivo.nombre.endsWith('.docx')) return <FaFileWord className="w-8 h-8 text-blue-400" />;
      if (archivo.tipo.includes('excel') || archivo.nombre.endsWith('.xlsx')) return <FaFileExcel className="w-8 h-8 text-green-400" />;
      if (archivo.tipo.includes('powerpoint') || archivo.nombre.endsWith('.pptx')) return <FaFilePowerpoint className="w-8 h-8 text-orange-400" />;
      if (archivo.nombre.endsWith('.zip') || archivo.nombre.endsWith('.rar')) return <FaFileArchive className="w-8 h-8 text-yellow-400" />;
      if (archivo.nombre.endsWith('.js') || archivo.nombre.endsWith('.ts') || archivo.nombre.endsWith('.html')) return <FaFileCode className="w-8 h-8 text-purple-400" />;
      return <FaFile className="w-8 h-8 text-gray-400" />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900">
      <MenuSesion />
      
      <div className="container mx-auto px-6 py-8">
        {/* Header con estadísticas */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
              Cloud<span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">Drive</span>
            </h1>
            <p className="text-gray-400">Gestiona todos tus archivos en la nube</p>
          </div>
          
          <div className="flex space-x-3 mt-4 md:mt-0">
            <button
              onClick={() => {
                setUploadType('imagen');
                setShowUploadModal(true);
              }}
              className="flex items-center space-x-2 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white px-6 py-3 rounded-lg transition transform hover:scale-105"
            >
              <FaImage />
              <span>Subir Imagen</span>
            </button>
            <button
              onClick={() => {
                setUploadType('texto');
                setShowUploadModal(true);
              }}
              className="flex items-center space-x-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-6 py-3 rounded-lg transition transform hover:scale-105"
            >
              <FaFileAlt />
              <span>Subir Texto</span>
            </button>
          </div>
        </div>

        {/* Tarjetas de estadísticas */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white/5 backdrop-blur-sm p-6 rounded-xl border border-purple-500/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Total Archivos</p>
                <p className="text-3xl font-bold text-white mt-1">{totalArchivos}</p>
              </div>
              <div className="bg-purple-500/20 p-3 rounded-lg">
                <FaCloud className="text-purple-400 text-2xl" />
              </div>
            </div>
          </div>

          <div className="bg-white/5 backdrop-blur-sm p-6 rounded-xl border border-blue-500/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Imágenes</p>
                <p className="text-3xl font-bold text-white mt-1">{totalImagenes}</p>
              </div>
              <div className="bg-blue-500/20 p-3 rounded-lg">
                <FaImage className="text-blue-400 text-2xl" />
              </div>
            </div>
          </div>

          <div className="bg-white/5 backdrop-blur-sm p-6 rounded-xl border border-green-500/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Documentos</p>
                <p className="text-3xl font-bold text-white mt-1">{totalTextos}</p>
              </div>
              <div className="bg-green-500/20 p-3 rounded-lg">
                <FaFileAlt className="text-green-400 text-2xl" />
              </div>
            </div>
          </div>
        </div>

        {/* Lista de archivos */}
        <div className="bg-white/5 backdrop-blur-sm rounded-xl border border-purple-500/20 overflow-hidden">
          {archivos.length === 0 ? (
            <div className="text-center py-16">
              <FaCloud className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <h3 className="text-xl text-white mb-2">No hay archivos</h3>
              <p className="text-gray-400">Comienza subiendo tu primer archivo</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-6">
              {archivos.map((archivo) => (
                <div
                  key={archivo.id}
                  className="bg-white/5 hover:bg-white/10 rounded-lg p-4 border border-purple-500/20 transition group"
                >
                  <div className="flex items-start space-x-4">
                    <div className="flex-shrink-0">
                      {getFileIcon(archivo)}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <h3 className="text-white font-medium truncate" title={archivo.nombre}>
                        {archivo.nombre}
                      </h3>
                      <div className="flex items-center space-x-2 text-xs text-gray-400 mt-1">
                        <span>{archivo.tamaño}</span>
                        <span>•</span>
                        <span>{new Date(archivo.fechaSubida).toLocaleDateString('es-ES')}</span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        {archivo.tipo.split('/')[1]?.toUpperCase() || archivo.tipo}
                      </p>
                    </div>

                    <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition">
                      <button
                        onClick={() => handleViewFile(archivo)}
                        className="p-2 text-gray-400 hover:text-blue-400 transition rounded-lg hover:bg-blue-500/10"
                        title="Visualizar archivo"
                      >
                        <FaEye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteFile(archivo.id)}
                        className="p-2 text-gray-400 hover:text-red-400 transition rounded-lg hover:bg-red-500/10"
                        title="Eliminar archivo"
                      >
                        <FaTrash className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Preview para imágenes */}
                  {archivo.tipoArchivo === 'imagen' && (
                    <div className="mt-3 rounded-lg overflow-hidden h-32 bg-black/20">
                      <img
                        src={archivo.url}
                        alt={archivo.nombre}
                        className="w-full h-full object-cover hover:scale-110 transition duration-300"
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Modal para subir archivos */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl max-w-md w-full p-6 border border-purple-500/30 shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-white">
                Subir {uploadType === 'imagen' ? 'Imagen' : 'Archivo de Texto'}
              </h3>
              <button
                onClick={() => {
                  setShowUploadModal(false);
                  setFilePreview(null);
                  setFileContent('');
                }}
                className="text-gray-400 hover:text-white transition"
              >
                <FaTimes className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-4">
              {uploadType === 'imagen' ? (
                <>
                  <div className="border-2 border-dashed border-purple-500/30 rounded-lg p-8 text-center">
                    {filePreview ? (
                      <img src={filePreview} alt="Preview" className="max-h-48 mx-auto rounded-lg" />
                    ) : (
                      <FaImage className="w-16 h-16 text-gray-500 mx-auto mb-4" />
                    )}
                    <label className="cursor-pointer bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white px-6 py-3 rounded-lg inline-block transition">
                      <span>Seleccionar imagen</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                </>
              ) : (
                <>
                  <div className="border-2 border-dashed border-purple-500/30 rounded-lg p-8 text-center">
                    <FaFileAlt className="w-16 h-16 text-gray-500 mx-auto mb-4" />
                    <label className="cursor-pointer bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-6 py-3 rounded-lg inline-block transition">
                      <span>Seleccionar archivo .txt</span>
                      <input
                        type="file"
                        accept=".txt,text/plain"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                </>
              )}

              <div className="flex space-x-3 pt-4">
                <button
                  onClick={() => {
                    setShowUploadModal(false);
                    setFilePreview(null);
                    setFileContent('');
                  }}
                  className="flex-1 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition"
                >
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal para visualizar archivos */}
      {showViewModal && selectedFile && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl max-w-3xl w-full p-6 border border-purple-500/30 shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-white truncate max-w-md">
                {selectedFile.nombre}
              </h3>
              <button
                onClick={() => setShowViewModal(false)}
                className="text-gray-400 hover:text-white transition"
              >
                <FaTimes className="w-6 h-6" />
              </button>
            </div>

            <div className="max-h-[60vh] overflow-auto">
              {selectedFile.tipoArchivo === 'imagen' ? (
                <img
                  src={selectedFile.url}
                  alt={selectedFile.nombre}
                  className="w-full h-auto rounded-lg"
                />
              ) : (
                <pre className="bg-gray-900/50 p-4 rounded-lg text-gray-300 font-mono text-sm whitespace-pre-wrap">
                  {selectedFile.contenido || 'Sin contenido disponible'}
                </pre>
              )}
            </div>

            <div className="flex justify-end mt-6">
              <button
                onClick={() => setShowViewModal(false)}
                className="px-6 py-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white rounded-lg transition"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Archivos;
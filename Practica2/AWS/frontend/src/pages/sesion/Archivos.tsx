import React, { useState, useEffect } from 'react';
import { 
  FaCloud, 
  FaImage, 
  FaFileAlt, 
  FaTrash, 
  FaEye,
  FaFilePdf,
  FaFileWord,
  FaFileExcel,
  FaFilePowerpoint,
  FaFileArchive,
  FaFileCode,
  FaFile,
  FaTimes,
  FaUpload,
  FaSpinner
} from 'react-icons/fa';
import MenuSesion from '../../components/sesion/MenuSesion';
import { filesApi, FileMetadata } from '../../services';
import { useNotification } from '../../components/Notification';

interface ArchivoUI {
  id: string;
  fileId: number;
  nombre: string;
  tipo: string;
  tamaño: string;
  fechaSubida: string;
  url: string;
  contenido?: string;
  tipoArchivo: 'imagen' | 'texto' | 'otro';
}

const Archivos: React.FC = () => {
  const [archivos, setArchivos] = useState<ArchivoUI[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingContent, setLoadingContent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedFile, setSelectedFile] = useState<ArchivoUI | null>(null);
  const [uploadType, setUploadType] = useState<'imagen' | 'texto'>('imagen');
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [selectedFileName, setSelectedFileName] = useState<string>('');

  // Usar el hook de notificaciones
  const { showNotification } = useNotification();

  // Obtener userId del localStorage
  const userId = localStorage.getItem('userId');

  // Cargar archivos al montar el componente
  useEffect(() => {
    if (userId) {
      cargarArchivos();
    } else {
      showNotification('No hay usuario autenticado', 'error');
    }
  }, [userId]);

  const cargarArchivos = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await filesApi.listByUser(parseInt(userId!));
      
      // Convertir los archivos del backend al formato de la UI
      const archivosUI: ArchivoUI[] = data.map((file) => {
        // Determinar el tipo de archivo para la UI
        let tipoArchivo: 'imagen' | 'texto' | 'otro' = 'otro';
        if (file.tipo_archivo.startsWith('image/')) {
          tipoArchivo = 'imagen';
        } else if (file.tipo_archivo === 'text/plain') {
          tipoArchivo = 'texto';
        }

        // Calcular tamaño en formato legible (simulado por ahora)
        const tamaño = Math.floor(Math.random() * 1000) + 500 + ' KB';

        // Usar la URL pública si ya es absoluta, si no, anteponer el dominio local
        //let url = file.url || file.ruta_archivo;
        let url = file.ruta_archivo;
        if (url && !/^https?:\/\//.test(url)) {
          url = `${url}`;
        }

        return {
          id: file.id.toString(),
          fileId: file.id,
          nombre: file.nombre_archivo,
          tipo: file.tipo_archivo,
          tamaño,
          fechaSubida: file.fecha_carga ? new Date(file.fecha_carga).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
          url,
          tipoArchivo
        };
      });
      
      setArchivos(archivosUI);
    } catch (err) {
      console.error('Error cargando archivos:', err);
      setError('Error al cargar los archivos');
      showNotification('Error al cargar los archivos', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSelectedFileName(file.name);

    // Validar tipo de archivo
    if (uploadType === 'imagen' && !file.type.startsWith('image/')) {
      showNotification('Por favor, selecciona una imagen válida', 'warning');
      return;
    }
    if (uploadType === 'texto' && file.type !== 'text/plain') {
      showNotification('Por favor, selecciona un archivo de texto válido (.txt)', 'warning');
      return;
    }

    // Crear preview para imágenes
    if (uploadType === 'imagen') {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFilePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }

    // Subir el archivo
    handleFileUpload(file);
  };

  const handleFileUpload = async (file: File) => {
    if (!userId) return;

    setUploading(true);
    setUploadProgress(0);

    try {
      // Subir archivo a AWS
      const response = await filesApi.upload(
        parseInt(userId),
        file,
        (progress) => setUploadProgress(progress)
      );

      console.log('Archivo subido a AWS:', response);

      // Determinar tipo para la UI
      let tipoArchivo: 'imagen' | 'texto' | 'otro' = 'otro';
      if (file.type.startsWith('image/')) tipoArchivo = 'imagen';
      else if (file.type === 'text/plain') tipoArchivo = 'texto';

      // Registrar archivo en la base de datos
      const registerData = {
        nombre_archivo: file.name,
        tipo_archivo: file.type,
        url: response.url,
        fecha_carga: new Date().toISOString(),
      };
      const regRes = await filesApi.registerFileAWS(parseInt(userId), registerData);

      // Agregar archivo subido a la lista local
      setArchivos(prev => [
        {
          id: regRes.file_id.toString(),
          fileId: regRes.file_id,
          nombre: file.name,
          tipo: file.type,
          tamaño: Math.round(file.size / 1024) + ' KB',
          fechaSubida: new Date().toISOString().split('T')[0],
          url: response.url,
          tipoArchivo,
        },
        ...prev
      ]);

      setShowUploadModal(false);
      setFilePreview(null);
      setSelectedFileName('');
      showNotification('Archivo subido y registrado exitosamente', 'success');
    } catch (err) {
      console.error('Error subiendo archivo:', err);
      showNotification('Error al subir el archivo', 'error');
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const handleDeleteFile = async (id: string, fileId: number) => {
    if (window.confirm('¿Estás seguro de que deseas eliminar este archivo?')) {
      try {
        await filesApi.delete(fileId);
        setArchivos(archivos.filter(a => a.id !== id));
        showNotification('    Archivo eliminado exitosamente', 'success');
      } catch (err) {
        console.error('Error eliminando archivo:', err);
        showNotification('    Error al eliminar el archivo', 'error');
      }
    }
  };

  const handleViewFile = async (archivo: ArchivoUI) => {
    // Para imágenes, mostrar directamente
    if (archivo.tipoArchivo === 'imagen') {
      setSelectedFile(archivo);
      setShowViewModal(true);
      return;
    }
    
    // Para archivos de texto, obtener el contenido del backend
    if (archivo.tipoArchivo === 'texto') {
      try {
        setLoadingContent(true);
        const contentData = await filesApi.getContent(archivo.fileId);
        
        // Actualizar el archivo seleccionado con el contenido
        const archivoConContenido: ArchivoUI = {
          ...archivo,
          contenido: contentData.contenido
        };
        
        setSelectedFile(archivoConContenido);
        setShowViewModal(true);
      } catch (err) {
        console.error('Error obteniendo contenido del archivo:', err);
        showNotification('Error al leer el archivo de texto', 'error');
      } finally {
        setLoadingContent(false);
      }
    } else {
      // Para otros tipos de archivo
      setSelectedFile(archivo);
      setShowViewModal(true);
    }
  };

  // Función para obtener el ícono según el tipo de archivo
  const getFileIcon = (archivo: ArchivoUI) => {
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

  // Función para formatear fecha
  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Estadísticas
  const totalArchivos = archivos.length;
  const totalImagenes = archivos.filter(a => a.tipoArchivo === 'imagen').length;
  const totalTextos = archivos.filter(a => a.tipoArchivo === 'texto').length;

  if (!userId) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900 flex items-center justify-center">
        <div className="text-center text-white">
          <h2 className="text-2xl font-bold mb-4">Error de autenticación</h2>
          <p>No hay usuario autenticado. Por favor, inicia sesión.</p>
        </div>
      </div>
    );
  }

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
                setFilePreview(null);
                setSelectedFileName('');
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
                setFilePreview(null);
                setSelectedFileName('');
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
          {loading ? (
            <div className="text-center py-16">
              <FaSpinner className="w-12 h-12 text-purple-400 mx-auto mb-4 animate-spin" />
              <p className="text-gray-400">Cargando archivos...</p>
            </div>
          ) : error ? (
            <div className="text-center py-16">
              <p className="text-red-400 mb-4">{error}</p>
              <button 
                onClick={cargarArchivos}
                className="px-6 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition"
              >
                Reintentar
              </button>
            </div>
          ) : archivos.length === 0 ? (
            <div className="text-center py-16">
              <FaCloud className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <h3 className="text-xl text-white mb-2">No hay archivos</h3>
              <p className="text-gray-400">Comienza subiendo tu primer archivo</p>
              <button
                onClick={() => {
                  setUploadType('imagen');
                  setShowUploadModal(true);
                }}
                className="mt-6 px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 transition transform hover:scale-105"
              >
                <FaUpload className="inline mr-2" />
                Subir primer archivo
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-6">
              {archivos.map((archivo) => (
                <div
                  key={archivo.id}
                  className="bg-white/5 hover:bg-white/10 rounded-lg p-4 border border-purple-500/20 transition-all duration-300 group"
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
                        <span>{formatDate(archivo.fechaSubida)}</span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        {archivo.tipo.split('/')[1]?.toUpperCase() || archivo.tipo}
                      </p>
                    </div>

                    <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <button
                        onClick={() => handleViewFile(archivo)}
                        className="p-2 text-gray-400 hover:text-blue-400 transition rounded-lg hover:bg-blue-500/10"
                        title="Visualizar archivo"
                      >
                        <FaEye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteFile(archivo.id, archivo.fileId)}
                        className="p-2 text-gray-400 hover:text-red-400 transition rounded-lg hover:bg-red-500/10"
                        title="Eliminar archivo"
                      >
                        <FaTrash className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Preview para imágenes */}
                  {archivo.tipoArchivo === 'imagen' && archivo.url && (
                    <div 
                      className="mt-3 rounded-lg overflow-hidden h-32 bg-black/20 cursor-pointer"
                      onClick={() => handleViewFile(archivo)}
                    >
                      <img
                        src={archivo.url}
                        alt={archivo.nombre}
                        className="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.src = 'https://via.placeholder.com/400x200?text=Error+cargando+imagen';
                        }}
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
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl max-w-md w-full p-6 border border-purple-500/30 shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-white">
                Subir {uploadType === 'imagen' ? 'Imagen' : 'Archivo de Texto'}
              </h3>
              <button
                onClick={() => {
                  setShowUploadModal(false);
                  setFilePreview(null);
                  setSelectedFileName('');
                  setUploadProgress(0);
                  setUploading(false);
                }}
                className="text-gray-400 hover:text-white transition"
                disabled={uploading}
              >
                <FaTimes className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-4">
              {uploading ? (
                <div className="text-center py-8">
                  <FaSpinner className="w-12 h-12 text-purple-400 mx-auto mb-4 animate-spin" />
                  <p className="text-white mb-2">Subiendo archivo...</p>
                  <div className="w-full bg-gray-700 rounded-full h-2.5 mb-2">
                    <div 
                      className="bg-gradient-to-r from-purple-600 to-pink-600 h-2.5 rounded-full transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    ></div>
                  </div>
                  <p className="text-gray-400 text-sm">{uploadProgress.toFixed(0)}% completado</p>
                </div>
              ) : (
                <>
                  <div className="border-2 border-dashed border-purple-500/30 rounded-lg p-8 text-center">
                    {filePreview ? (
                      <div className="space-y-4">
                        <img 
                          src={filePreview} 
                          alt="Preview" 
                          className="max-h-48 mx-auto rounded-lg shadow-lg" 
                        />
                        <p className="text-sm text-gray-300">{selectedFileName}</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {uploadType === 'imagen' ? (
                          <FaImage className="w-16 h-16 text-gray-500 mx-auto" />
                        ) : (
                          <FaFileAlt className="w-16 h-16 text-gray-500 mx-auto" />
                        )}
                        <p className="text-gray-400">
                          {uploadType === 'imagen' 
                            ? 'Arrastra o selecciona una imagen' 
                            : 'Arrastra o selecciona un archivo .txt'}
                        </p>
                      </div>
                    )}
                    
                    <label className="mt-4 cursor-pointer bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-6 py-3 rounded-lg inline-block transition transform hover:scale-105">
                      <span>{filePreview ? 'Cambiar archivo' : 'Seleccionar archivo'}</span>
                      <input
                        type="file"
                        accept={uploadType === 'imagen' ? "image/*" : ".txt,text/plain"}
                        onChange={handleFileSelect}
                        className="hidden"
                      />
                    </label>
                  </div>

                  <div className="flex space-x-3 pt-4">
                    <button
                      onClick={() => {
                        setShowUploadModal(false);
                        setFilePreview(null);
                        setSelectedFileName('');
                      }}
                      className="flex-1 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition"
                    >
                      Cancelar
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal para visualizar archivos */}
      {showViewModal && selectedFile && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl max-w-4xl w-full p-6 border border-purple-500/30 shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-xl font-bold text-white truncate max-w-md">
                  {selectedFile.nombre}
                </h3>
                <p className="text-sm text-gray-400 mt-1">
                  Subido el {formatDate(selectedFile.fechaSubida)} • {selectedFile.tamaño}
                </p>
              </div>
              <button
                onClick={() => setShowViewModal(false)}
                className="text-gray-400 hover:text-white transition"
              >
                <FaTimes className="w-6 h-6" />
              </button>
            </div>

            <div className="max-h-[60vh] overflow-auto bg-gray-900/50 rounded-lg p-4">
              {selectedFile.tipoArchivo === 'imagen' ? (
                <img
                  src={selectedFile.url}
                  alt={selectedFile.nombre}
                  className="w-full h-auto rounded-lg"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.src = 'https://via.placeholder.com/800x600?text=Error+cargando+imagen';
                  }}
                />
              ) : selectedFile.tipoArchivo === 'texto' ? (
                loadingContent ? (
                  <div className="text-center py-8">
                    <FaSpinner className="w-8 h-8 text-purple-400 mx-auto mb-4 animate-spin" />
                    <p className="text-gray-400">Cargando contenido...</p>
                  </div>
                ) : (
                  <div className="font-mono text-sm">
                    {selectedFile.contenido ? (
                      <pre className="text-gray-300 whitespace-pre-wrap break-words p-4 bg-gray-950/50 rounded-lg border border-gray-700">
                        {selectedFile.contenido}
                      </pre>
                    ) : (
                      <div className="text-center py-8 text-gray-400">
                        El archivo está vacío
                      </div>
                    )}
                  </div>
                )
              ) : (
                <div className="text-center py-8 text-gray-400">
                  Vista previa no disponible para este tipo de archivo
                </div>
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
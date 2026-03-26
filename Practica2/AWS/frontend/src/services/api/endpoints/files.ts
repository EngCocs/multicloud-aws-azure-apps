// services/api/endpoints/files.ts
import { apiClient } from '../client';

export interface FileMetadata {
  id: number;
  usuario_id: number;
  nombre_archivo: string;
  tipo_archivo: string;
  ruta_archivo: string;
  fecha_carga?: string;
  url?: string;
}

export interface FileContent {
  id: number;
  nombre: string;
  contenido: string;
  tipo: string;
}

export interface UploadResponse {
  message: string;
  file_id?: number; // Python
  file?: {          // Node
    id: number;
    url: string;
  };
}

// Registrar archivo subido a AWS en la base de datos
export interface RegisterFileAWS {
  nombre_archivo: string;
  tipo_archivo: string;
  url: string;
  fecha_carga?: string;
}

export const filesApi = {
  // Subir un archivo a AWS directamente
  upload: async (_userId: number, file: File, onProgress?: (progress: number) => void) => {
    // Determinar endpoint según tipo de archivo
    const isImage = file.type.startsWith('image/');
    const endpoint = isImage
      ? 'https://tyl50qvxp5.execute-api.us-east-2.amazonaws.com/upload-image'
      : 'https://tyl50qvxp5.execute-api.us-east-2.amazonaws.com/upload-file';

    return new Promise<{ url: string; message: string }>((resolve, reject) => {
      const formData = new FormData();
      formData.append('file', file);

      const xhr = new XMLHttpRequest();
      if (onProgress) {
        xhr.upload.addEventListener('progress', (event) => {
          if (event.lengthComputable) {
            const progress = (event.loaded / event.total) * 100;
            onProgress(progress);
          }
        });
      }
      xhr.addEventListener('load', () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            const response = JSON.parse(xhr.responseText);
            resolve(response);
          } catch {
            reject(new Error('Respuesta inválida de AWS.'));
          }
        } else {
          reject(new Error('Error subiendo archivo a AWS.'));
        }
      });
      xhr.addEventListener('error', () => {
        reject(new Error('Error de conexión con AWS.'));
      });
      xhr.open('POST', endpoint);
      xhr.send(formData);
    });
  },

  // Registrar archivo subido a AWS en la base de datos
  registerFileAWS: (userId: number, data: RegisterFileAWS) =>
    apiClient.post<{ message: string; file_id: number; url: string }>(`/register-file/${userId}`, data),

  // Obtener todos los archivos de un usuario (local o backend propio)
  listByUser: (userId: number) => 
    apiClient.get<FileMetadata[]>(`/files/${userId}`),

  // Obtener el contenido de un archivo de texto
  getContent: (fileId: number) => 
    apiClient.get<FileContent>(`/file-content/${fileId}`),

  // Eliminar un archivo
  delete: (fileId: number) => 
    apiClient.delete<{ message: string }>(`/files/${fileId}`),
};
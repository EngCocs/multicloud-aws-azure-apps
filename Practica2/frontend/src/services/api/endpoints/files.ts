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

export const filesApi = {
  // Subir un archivo
  upload: (userId: number, file: File, onProgress?: (progress: number) => void) => 
    apiClient.uploadFile<UploadResponse>(`/upload/${userId}`, file, onProgress),

  // Obtener todos los archivos de un usuario
  listByUser: (userId: number) => 
    apiClient.get<FileMetadata[]>(`/files/${userId}`),

  // Obtener el contenido de un archivo de texto
  getContent: (fileId: number) => 
    apiClient.get<FileContent>(`/file-content/${fileId}`),

  // Eliminar un archivo
  delete: (fileId: number) => 
    apiClient.delete<{ message: string }>(`/files/${fileId}`),
};
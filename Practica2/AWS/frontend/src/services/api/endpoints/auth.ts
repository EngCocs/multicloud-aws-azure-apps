// Sube la imagen de perfil a AWS y retorna la URL pública
export const uploadProfileImageToAWS = (file: File, onProgress?: (progress: number) => void) => {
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
        reject(new Error('Error subiendo imagen a AWS.'));
      }
    });
    xhr.addEventListener('error', () => {
      reject(new Error('Error de conexión con AWS.'));
    });
    xhr.open('POST', 'https://tyl50qvxp5.execute-api.us-east-2.amazonaws.com/upload-image');
    xhr.send(formData);
  });
};
import { apiClient } from '../client';

export interface RegisterData {
  username: string;
  email: string;
  password: string;
  confirmPassword?: string; // Para Node
  profile_image_url?: string; // Agregamos esto
}

export interface LoginData {
  username: string;
  password: string;
}

export interface AuthResponse {
  message: string;
  user_id?: number;      // Python
  user?: {               // Node
    id: number;
    username: string;
    email: string;
    profile_image_url?: string;
  };
}

export interface UserData {
  id: number;
  username: string;
  email: string;
  profile_image_url: string | null;
  fecha_registro: string;
}

export const authApi = {
   register: (data: RegisterData) => 
    apiClient.post<AuthResponse>('/register', data),

  login: (data: LoginData) => 
    apiClient.post<AuthResponse>('/login', data),

  getUser: (userId: number) => 
    apiClient.get<UserData>(`/user/${userId}`),

  // Ahora solo registra la URL pública en el backend
  /*uploadProfileImage: (userId: number, url: string) =>
    apiClient.post<{ message: string; profile_image_url: string; full_url?: string }>(
      `/upload-profile-image/${userId}`,
      { url }
    ),*/
};
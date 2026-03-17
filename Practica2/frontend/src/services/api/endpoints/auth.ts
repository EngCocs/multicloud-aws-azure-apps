import { apiClient } from '../client';

export interface RegisterData {
  username: string;
  email: string;
  password: string;
  confirmPassword?: string; // Para Node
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

  uploadProfileImage: (userId: number, file: File, onProgress?: (progress: number) => void) => 
    apiClient.uploadFile<{ message: string; profile_image_url: string; full_url: string }>(
      `/upload-profile-image/${userId}`, 
      file, 
      onProgress
    ),
};
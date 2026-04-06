// src/services/api.ts
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const API_ENDPOINTS = {
  registro: `${API_BASE_URL}/registro`,
  login: `${API_BASE_URL}/login`,
  perfil: (id: string | number) => `${API_BASE_URL}/perfil/${id}`,
  publicaciones: `${API_BASE_URL}/publicaciones`,
  usuarios: `${API_BASE_URL}/usuarios`,
  chat: `${API_BASE_URL}/chat/mensajes`,
  solicitudAmistad: `${API_BASE_URL}/usuarios/solicitud`,
};

export default API_BASE_URL;
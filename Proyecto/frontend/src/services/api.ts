// src/services/api.ts
//const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://balanceadorsemi1proyecto-1570459161.us-east-2.elb.amazonaws.com/api';

export const API_ENDPOINTS = {
  registro: `${API_BASE_URL}/registro`,
  verificar: `${API_BASE_URL}/verificar`,
  login: `${API_BASE_URL}/login`,
  loginFacial: `${API_BASE_URL}/login/facial`,
  perfil: (id: string | number) => `${API_BASE_URL}/perfil/${id}`,
  publicaciones: `${API_BASE_URL}/publicaciones`,
  publicacionesEtiquetas: `${API_BASE_URL}/publicaciones/etiquetas`,
  usuarios: `${API_BASE_URL}/usuarios`,
  chat: `${API_BASE_URL}/chat/mensajes`,
  lexChat: `${API_BASE_URL}/lex/chat`,
  solicitudAmistad: `${API_BASE_URL}/usuarios/solicitud`,
};

export default API_BASE_URL;
import axios from 'axios';

// En Vite, las variables de entorno deben empezar con VITE_
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

console.log('🔧 API URL configurada:', API_URL);

const API = axios.create({
  baseURL: API_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para solicitudes
API.interceptors.request.use(
  (config) => {
    console.log(`📡 Enviando ${config.method.toUpperCase()} a:`, config.url);
    return config;
  },
  (error) => {
    console.error('❌ Error en solicitud:', error);
    return Promise.reject(error);
  }
);

// Interceptor para respuestas
API.interceptors.response.use(
  (response) => {
    console.log(`✅ Respuesta de ${response.config.url}:`, response.data);
    return response;
  },
  (error) => {
    if (error.code === 'ECONNABORTED') {
      return Promise.reject({ error: 'El servidor no responde. Intenta de nuevo.' });
    }
    
    if (!error.response) {
      return Promise.reject({ 
        error: 'Error de conexión con el servidor. ¿El backend está corriendo en ' + API_URL + '?' 
      });
    }
    
    return Promise.reject(error);
  }
);

export default API;
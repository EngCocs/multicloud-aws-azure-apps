// frontend/src/services/api.js
import axios from 'axios';


const MODO = 'PYTHON';

const CONFIG = {
  NODE: {
    url: 'http://localhost:3155',
    nombre: 'node'
  },
  PYTHON: {
    url: 'http://practica1grupo6-867651682.us-east-2.elb.amazonaws.com',
    nombre: 'python'
  }
};

// Seleccionar configuración
const configuracion = CONFIG[MODO] || CONFIG.NODE;
const API_URL = configuracion.url;
const BACKEND_TYPE = configuracion.nombre;

console.log(`🔧 Conectando a backend ${BACKEND_TYPE} en:`, API_URL);
console.log(`💡 Para cambiar de backend, edita la variable MODO en api.js`);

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
    console.log(`📡 [${BACKEND_TYPE}] Enviando ${config.method.toUpperCase()} a:`, config.url);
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
    console.log(`✅ [${BACKEND_TYPE}] Respuesta de ${response.config.url}:`, response.data);
    return response;
  },
  (error) => {
    if (error.code === 'ECONNABORTED') {
      return Promise.reject({ error: 'El servidor no responde. Intenta de nuevo.' });
    }
    
    if (!error.response) {
      return Promise.reject({ 
        error: `Error de conexión con el backend ${BACKEND_TYPE} en ${API_URL}. ¿El servidor está corriendo?` 
      });
    }
    
    return Promise.reject(error);
  }
);

export default API;
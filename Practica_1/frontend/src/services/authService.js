// frontend/src/services/authService.js
import API from './api';

const authService = {
  // Registro de usuario - POST /auth/registro
  register: async (userData) => {
    try {
      // Validar datos antes de enviar
      if (!userData.correo || !userData.nombre || !userData.password) {
        throw { error: 'Todos los campos son obligatorios' };
      }

      console.log('📤 Enviando datos de registro:', {
        correo: userData.correo,
        nombre: userData.nombre,
        tieneFoto: !!userData.foto_url
      });

      const response = await API.post('/auth/registro', {
        correo: userData.correo,
        nombre: userData.nombre,
        password: userData.password,
        foto_url: userData.foto_url || null
      });
      
      console.log(' Registro exitoso:', response.data);
      return response.data;
    } catch (error) {
      console.error(' Error en registro:', error);
      
      // Extraer mensaje de error del backend
      if (error.response?.data?.error) {
        throw { error: error.response.data.error };
      }
      
      throw { error: 'Error en el registro. Intenta de nuevo.' };
    }
  },

  // Login - POST /auth/login
  login: async (correo, password) => {
    try {
      if (!correo || !password) {
        throw { error: 'Correo y contraseña son obligatorios' };
      }

      console.log(' Intentando login para:', correo);

      const response = await API.post('/auth/login', {
        correo,
        password
      });
      
      if (response.data.id_usuario) {
        // Guardar datos del usuario
        localStorage.setItem('userId', response.data.id_usuario.toString());
        localStorage.setItem('userName', response.data.nombre);
        localStorage.setItem('userEmail', correo);
        
        console.log(' Login exitoso para:', response.data.nombre);
      }
      
      return response.data;
    } catch (error) {
      console.error(' Error en login:', error);
      
      if (error.response?.data?.error) {
        throw { error: error.response.data.error };
      }
      
      throw { error: 'Error en el login. Verifica tus credenciales.' };
    }
  },

  // Logout
  logout: () => {
    console.log('👋 Cerrando sesión');
    localStorage.removeItem('userId');
    localStorage.removeItem('userName');
    localStorage.removeItem('userEmail');
  },

  // Obtener usuario actual
  getCurrentUser: () => {
    const userId = localStorage.getItem('userId');
    const userName = localStorage.getItem('userName');
    const userEmail = localStorage.getItem('userEmail');
    
    if (userId && userName) {
      return {
        id_usuario: parseInt(userId),
        nombre: userName,
        correo: userEmail
      };
    }
    return null;
  },

  // Verificar si está autenticado
  isAuthenticated: () => {
    const userId = localStorage.getItem('userId');
    return !!userId;
  }
};

export default authService;
// frontend/src/services/authService.js
import API from './api';

const authService = {
  // Registro de usuario - POST /auth/registro
 // frontend/src/services/authService.js
register: async (formData) => {
  try {
    // Validación básica
    if (!(formData instanceof FormData)) {
      throw { error: 'Los datos deben enviarse como FormData.' };
    }

    const response = await API.post('/auth/registro', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    console.log('✅ Registro exitoso:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Error en registro:', error);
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
        localStorage.setItem('userPhoto', response.data.foto_perfil_url || '');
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
    const userPhoto = localStorage.getItem('userPhoto');
    if (userId && userName) {
      return {
        id_usuario: parseInt(userId),
        nombre: userName,
        correo: userEmail,
        foto_perfil_url: userPhoto || ''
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
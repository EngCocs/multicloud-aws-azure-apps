// frontend/src/services/userService.js
import API from './api';
import authService from './authService';

const userService = {
  // Obtener perfil del usuario actual
  getProfile: async () => {
    try {
      const currentUser = authService.getCurrentUser();
      if (!currentUser) {
        throw { error: 'Usuario no autenticado' };
      }

      console.log('📡 Obteniendo perfil del usuario:', currentUser.id_usuario);
      
      // Como no tienes un endpoint específico de perfil,
      // podrías crear uno en el backend o usar el de login
      const response = await API.post('/auth/login', {
        correo: currentUser.correo,
        // No tenemos la contraseña, así que esto es solo un placeholder
        // Idealmente tendrías un endpoint GET /usuario/{id}
      });
      
      return response.data;
    } catch (error) {
      console.error('❌ Error obteniendo perfil:', error);
      throw error.response?.data || { error: 'Error al cargar perfil' };
    }
  },

  // Actualizar perfil (nombre y foto)
  updateProfile: async (userData) => {
    try {
      const currentUser = authService.getCurrentUser();
      if (!currentUser) {
        throw { error: 'Usuario no autenticado' };
      }

      console.log('📡 Actualizando perfil:', userData);

      // Validar contraseña actual
      if (!userData.currentPassword) {
        throw { error: 'Debes ingresar tu contraseña actual' };
      }

      // Preparar FormData para enviar nombre, correo, contraseña y foto
      const form = new FormData();
      form.append('correo', currentUser.correo);
      form.append('password', userData.currentPassword);
      if (userData.nombre) form.append('nombre', userData.nombre);
      if (userData.foto) form.append('foto', userData.foto);

      const response = await API.post('/auth/editar-perfil', form, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      // Actualizar nombre localmente si fue cambiado
      if (userData.nombre) {
        localStorage.setItem('userName', userData.nombre);
      }

      return {
        success: true,
        message: response.data.mensaje || 'Perfil actualizado correctamente',
        user: {
          ...currentUser,
          nombre: userData.nombre || currentUser.nombre
        }
      };

    } catch (error) {
      console.error('❌ Error actualizando perfil:', error);
      throw error.response?.data || { error: 'Error al actualizar perfil' };
    }
  },

  // Subir foto de perfil (simulado por ahora)
  uploadProfilePhoto: async (photoFile) => {
    try {
      console.log('📡 Subiendo foto de perfil:', photoFile.name);

      // Validaciones
      if (!photoFile) {
        throw new Error('No se proporcionó archivo');
      }

      if (!photoFile.type.startsWith('image/')) {
        throw new Error('El archivo debe ser una imagen');
      }

      if (photoFile.size > 5 * 1024 * 1024) {
        throw new Error('La imagen no debe superar los 5MB');
      }

      // Simular subida (luego aquí irá la integración con S3)
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          // Simular URL de S3
          const fakeUrl = `https://fake-s3-url.com/perfil/${Date.now()}.jpg`;
          resolve({
            success: true,
            url: fakeUrl,
            preview: reader.result
          });
        };
        reader.readAsDataURL(photoFile);
      });

    } catch (error) {
      console.error('❌ Error subiendo foto:', error);
      throw { error: error.message };
    }
  },

  // Verificar contraseña actual
  verifyPassword: async (password) => {
    try {
      const currentUser = authService.getCurrentUser();
      if (!currentUser) {
        throw { error: 'Usuario no autenticado' };
      }

      console.log('🔐 Verificando contraseña...');

      // Usar el endpoint de login para verificar
      const response = await API.post('/auth/login', {
        correo: currentUser.correo,
        password: password
      });

      return response.data.id_usuario ? true : false;

    } catch (error) {
      console.error('❌ Error verificando contraseña:', error);
      return false;
    }
  }
};

export default userService;
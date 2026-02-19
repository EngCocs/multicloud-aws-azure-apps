// frontend/src/services/playlistService.js
import API from './api';

const playlistService = {
  // Agregar película a la lista - POST /lista/agregar
  addToPlaylist: async (userId, movieId) => {
    try {
      console.log(` Agregando película ${movieId} a lista del usuario ${userId}`);
      
      const response = await API.post('/lista/agregar', {
        id_usuario: userId,
        id_pelicula: movieId
      });
      
      console.log(' Película agregada:', response.data);
      return response.data;
    } catch (error) {
      console.error(' Error al agregar a la lista:', error);
      throw error.response?.data || { error: 'Error al agregar a la lista' };
    }
  },

// Obtener lista del usuario - GET /lista/{userId}
getUserPlaylist: async (userId) => {
  try {
    console.log(` Obteniendo lista del usuario ${userId}`);
    
    const response = await API.get(`/lista/${userId}`);
    console.log('✅ Respuesta del backend:', response.data); // ← AGREGAR ESTO
    console.log('✅ Lista obtenida:', response.data);
    return response.data;
  } catch (error) {
    console.error(' Error al cargar la lista:', error);
    throw error.response?.data || { error: 'Error al cargar la lista' };
  }
},

  //  NUEVO: Eliminar película de la lista - DELETE /lista/eliminar
  removeFromPlaylist: async (userId, movieId) => {
    try {
      console.log(` Eliminando película ${movieId} de lista del usuario ${userId}`);
      
      const response = await API.delete('/lista/eliminar', {
        data: {
          id_usuario: userId,
          id_pelicula: movieId
        }
      });
      
      console.log(' Película eliminada:', response.data);
      return response.data;
    } catch (error) {
      console.error(' Error al eliminar de la lista:', error);
      
      // Manejar error específico
      if (error.response?.status === 404) {
        throw { error: 'La película no está en tu lista' };
      }
      
      throw error.response?.data || { error: 'Error al eliminar de la lista' };
    }
  }
};

export default playlistService;
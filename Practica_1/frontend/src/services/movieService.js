// frontend/src/services/movieService.js
import API from './api';

const movieService = {
  // Obtener todas las películas - GET /peliculas/
  getAllMovies: async () => {
    try {
      console.log('📡 Obteniendo películas...');
      const response = await API.get('/peliculas/');
      console.log('Películas obtenidas:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Error al cargar películas:', error);
      throw error.response?.data || { error: 'Error al cargar películas' };
    }
  },

  // Obtener películas por estado
  getMoviesByStatus: async (estado) => {
    try {
      const response = await API.get('/peliculas/');
      return response.data.filter(movie => movie.estado === estado);
    } catch (error) {
      throw error.response?.data || { error: 'Error al cargar películas' };
    }
  },

  // Obtener películas disponibles
  getAvailableMovies: async () => {
    try {
      const response = await API.get('/peliculas/');
      return response.data.filter(movie => movie.estado === 'Disponible');
    } catch (error) {
      throw error.response?.data || { error: 'Error al cargar películas' };
    }
  },

  // Buscar película por ID
  getMovieById: async (movieId) => {
    try {
      const response = await API.get('/peliculas/');
      return response.data.find(movie => movie.id === movieId);
    } catch (error) {
      throw error.response?.data || { error: 'Error al buscar película' };
    }
  }
};

export default movieService;
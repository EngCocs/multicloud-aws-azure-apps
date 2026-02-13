const moviesService = require('./movies_service');

// Mock de listas de reproduccion por usuario
// Estructura: { usuarioId: [{ peliculaId, fechaAgregada }] }
let playlists = {};

/**
  
  @param {number} userId  ID del usuario
  @returns {Array}  Lista de peliculas del usuario con sus datos completos
 */
const getPlaylist = (userId) => {
    const userPlaylist = playlists[userId] || [];
    
    // Obtener datos completos de cada pelicula en la lista
    return userPlaylist.map(item => {
        const pelicula = moviesService.getMovieById(item.peliculaId);
        if (pelicula) {
            return {
                ...pelicula,
                fechaAgregada: item.fechaAgregada
            };
        }
        return null;
    }).filter(p => p !== null);
};

/**
 * Verifica si una pelicula ya está en la lista del usuario
 * @param {number} userId 
 * @param {number} peliculaId 
 * @returns {boolean} 
 */
const isInPlaylist = (userId, peliculaId) => {
    const userPlaylist = playlists[userId] || [];
    return userPlaylist.some(item => item.peliculaId === parseInt(peliculaId));
};

/**
  Agrega una pelicula a la lista de reproduccion del usuario
  @param {number} userId 
  @param {number} peliculaId 
  @returns {Object} 
 */
const addToPlaylist = (userId, peliculaId) => {
    // Verificar que la pelicula existe
    const pelicula = moviesService.getMovieById(peliculaId);
    if (!pelicula) {
        throw new Error('La pelicula no existe');
    }

    
    if (pelicula.estado !== 'Disponible') {
        throw new Error('Solo se pueden agregar peliculas disponibles a la lista');
    }

   
    if (isInPlaylist(userId, peliculaId)) {
        throw new Error('La pelicula ya está en tu lista de reproduccion');
    }

    // Inicializar lista del usuario si no existe
    if (!playlists[userId]) {
        playlists[userId] = [];
    }

    // Agregar pelicula a la lista
    const newItem = {
        peliculaId: parseInt(peliculaId),
        fechaAgregada: new Date().toISOString()
    };
    
    playlists[userId].push(newItem);

    return {
        message: `"${pelicula.titulo}" añadida a tu lista de reproduccion`,
        pelicula: {
            ...pelicula,
            fechaAgregada: newItem.fechaAgregada
        }
    };
};

/**
  Elimina una pelicula
  @param {number} userId 
  @param {number} peliculaId 
  @returns {Object} 
 */
const removeFromPlaylist = (userId, peliculaId) => {
    const userPlaylist = playlists[userId] || [];
    const pelicula = moviesService.getMovieById(peliculaId);
    
    const index = userPlaylist.findIndex(item => item.peliculaId === parseInt(peliculaId));
    
    if (index === -1) {
        throw new Error('La pelicula no esta en tu lista de reproduccion');
    }

    playlists[userId].splice(index, 1);

    return {
        message: `"${pelicula?.titulo || 'Pelicula'}" eliminada de tu lista de reproduccion`
    };
};

/**
 Limpia la lista de reproduccion de un usuario
  @param {number} userId 
  @returns {Object} 
 */
const clearPlaylist = (userId) => {
    playlists[userId] = [];
    return {
        message: 'Lista de reproduccion vacia'
    };
};

module.exports = {
    getPlaylist,
    addToPlaylist,
    removeFromPlaylist,
    clearPlaylist,
    isInPlaylist
};

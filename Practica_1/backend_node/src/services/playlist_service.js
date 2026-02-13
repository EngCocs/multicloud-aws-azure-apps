const db = require('../config/db');
const moviesService = require('./movies_service');

/**
  Obtiene la lista de reproduccion de un usuario
  @param {number} userId 
  @returns {Promise<Array>} Lista de peliculas del usuario con sus datos completos
 */
const getPlaylist = async (userId) => {
    const result = await db.query(
        `SELECT p.id_pelicula, p.titulo, p.director, p.anio_estreno, 
                p.poster_url, p.url_contenido, p.estado, lr.fecha_agregado
         FROM lista_reproduccion lr
         INNER JOIN peliculas p ON lr.id_pelicula = p.id_pelicula
         WHERE lr.id_usuario = $1
         ORDER BY lr.fecha_agregado DESC`,
        [parseInt(userId)]
    );

    return result.rows.map(item => ({
        id: item.id_pelicula,
        titulo: item.titulo,
        director: item.director,
        año: item.anio_estreno.toString(),
        poster: item.poster_url,
        url: item.url_contenido,
        estado: item.estado,
        fechaAgregada: item.fecha_agregado
    }));
};

/**
  Verifica si una pelicula ya esta en la lista del usuario
  @param {number} userId 
  @param {number} peliculaId 
  @returns {Promise<boolean>} 
 */
const isInPlaylist = async (userId, peliculaId) => {
    const result = await db.query(
        `SELECT id_lista FROM lista_reproduccion 
         WHERE id_usuario = $1 AND id_pelicula = $2`,
        [parseInt(userId), parseInt(peliculaId)]
    );
    return result.rows.length > 0;
};

/**
  Agrega una pelicula a la lista de reproduccion del usuario
  @param {number} userId 
  @param {number} peliculaId 
  @returns {Promise<Object>} 
 */
const addToPlaylist = async (userId, peliculaId) => {
    // Verificar que la pelicula existe
    const pelicula = await moviesService.getMovieById(peliculaId);
    if (!pelicula) {
        throw new Error('La pelicula no existe');
    }

    // Verificar que la pelicula esta disponible
    if (pelicula.estado !== 'Disponible') {
        throw new Error('Solo se pueden agregar peliculas disponibles a la lista');
    }

    // Verificar si ya esta en la lista
    if (await isInPlaylist(userId, peliculaId)) {
        throw new Error('La pelicula ya esta en tu lista de reproduccion');
    }

    // Agregar a la lista de reproduccion
    const result = await db.query(
        `INSERT INTO lista_reproduccion (id_usuario, id_pelicula)
         VALUES ($1, $2)
         RETURNING fecha_agregado`,
        [parseInt(userId), parseInt(peliculaId)]
    );

    return {
        message: `"${pelicula.titulo}" añadida a tu lista de reproduccion`,
        pelicula: {
            ...pelicula,
            fechaAgregada: result.rows[0].fecha_agregado
        }
    };
};

/**
  Elimina una pelicula de la lista de reproduccion
  @param {number} userId 
  @param {number} peliculaId 
  @returns {Promise<Object>} 
 */
const removeFromPlaylist = async (userId, peliculaId) => {
    // Obtener info de la pelicula para el mensaje
    const pelicula = await moviesService.getMovieById(peliculaId);
    
    // Verificar si esta en la lista
    if (!(await isInPlaylist(userId, peliculaId))) {
        throw new Error('La pelicula no esta en tu lista de reproduccion');
    }

    // Eliminar de la lista
    await db.query(
        `DELETE FROM lista_reproduccion 
         WHERE id_usuario = $1 AND id_pelicula = $2`,
        [parseInt(userId), parseInt(peliculaId)]
    );

    return {
        message: `"${pelicula?.titulo || 'Pelicula'}" eliminada de tu lista de reproduccion`
    };
};

/**
  Limpia la lista de reproduccion de un usuario
  @param {number} userId 
  @returns {Promise<Object>} 
 */
const clearPlaylist = async (userId) => {
    await db.query(
        'DELETE FROM lista_reproduccion WHERE id_usuario = $1',
        [parseInt(userId)]
    );
    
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

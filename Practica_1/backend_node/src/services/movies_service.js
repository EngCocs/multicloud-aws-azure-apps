const db = require('../config/db');

/**
  Obtiene todas las peliculas
  @returns {Promise<Array>} Lista de todas las peliculas
 */
const getAllMovies = async () => {
    const result = await db.query(
        `SELECT id_pelicula, titulo, director, anio_estreno, poster_url, url_contenido, estado, fecha_creacion
         FROM peliculas
         ORDER BY fecha_creacion DESC`
    );
    return result.rows.map(movie => ({
        id: movie.id_pelicula,
        titulo: movie.titulo,
        director: movie.director,
        año: movie.anio_estreno.toString(),
        poster: movie.poster_url,
        url: movie.url_contenido,
        estado: movie.estado,
        fechaCreacion: movie.fecha_creacion
    }));
};

/**
  Obtiene peliculas filtradas por estado
  @param {string} estado - Disponible o Proximo estreno
  @returns {Promise<Array>} Lista de peliculas filtradas
 */
const getMoviesByStatus = async (estado) => {
    const result = await db.query(
        `SELECT id_pelicula, titulo, director, anio_estreno, poster_url, url_contenido, estado, fecha_creacion
         FROM peliculas
         WHERE estado = $1
         ORDER BY fecha_creacion DESC`,
        [estado]
    );
    return result.rows.map(movie => ({
        id: movie.id_pelicula,
        titulo: movie.titulo,
        director: movie.director,
        año: movie.anio_estreno.toString(),
        poster: movie.poster_url,
        url: movie.url_contenido,
        estado: movie.estado,
        fechaCreacion: movie.fecha_creacion
    }));
};

/**
  Obtiene una pelicula por ID
  @param {number} id  ID de la pelicula
  @returns {Promise<Object|null>} Pelicula encontrada o null
 */
const getMovieById = async (id) => {
    const result = await db.query(
        `SELECT id_pelicula, titulo, director, anio_estreno, poster_url, url_contenido, estado, fecha_creacion
         FROM peliculas
         WHERE id_pelicula = $1`,
        [parseInt(id)]
    );

    if (result.rows.length === 0) {
        return null;
    }

    const movie = result.rows[0];
    return {
        id: movie.id_pelicula,
        titulo: movie.titulo,
        director: movie.director,
        año: movie.anio_estreno.toString(),
        poster: movie.poster_url,
        url: movie.url_contenido,
        estado: movie.estado,
        fechaCreacion: movie.fecha_creacion
    };
};

/**
  Busca peliculas por titulo, director o año
  @param {string} query 
  @returns {Promise<Array>} Lista de peliculas que coinciden
 */
const searchMovies = async (query) => {
    const searchTerm = `%${query}%`;
    const result = await db.query(
        `SELECT id_pelicula, titulo, director, anio_estreno, poster_url, url_contenido, estado, fecha_creacion
         FROM peliculas
         WHERE LOWER(titulo) LIKE LOWER($1) 
            OR LOWER(director) LIKE LOWER($1)
            OR CAST(anio_estreno AS TEXT) LIKE $1
         ORDER BY fecha_creacion DESC`,
        [searchTerm]
    );
    return result.rows.map(movie => ({
        id: movie.id_pelicula,
        titulo: movie.titulo,
        director: movie.director,
        año: movie.anio_estreno.toString(),
        poster: movie.poster_url,
        url: movie.url_contenido,
        estado: movie.estado,
        fechaCreacion: movie.fecha_creacion
    }));
};

module.exports = {
    getAllMovies,
    getMoviesByStatus,
    getMovieById,
    searchMovies
};

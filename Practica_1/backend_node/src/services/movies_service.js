// Mock de peliculas (simulando datos de S3/base de datos)
const peliculas = [
    { 
        id: 1, 
        titulo: 'Dune: Parte 2', 
        director: 'Denis Villeneuve', 
        año: '2024', 
        estado: 'Disponible',
        url: 'https://youtube.com/watch?v=123',
        poster: 'https://via.placeholder.com/300x450/6b46c1/ffffff?text=Dune+2'
    },
    { 
        id: 2, 
        titulo: 'Oppenheimer', 
        director: 'Christopher Nolan', 
        año: '2023', 
        estado: 'Disponible',
        url: 'https://youtube.com/watch?v=456',
        poster: 'https://via.placeholder.com/300x450/6b46c1/ffffff?text=Oppenheimer'
    },
    { 
        id: 3, 
        titulo: 'Poor Things', 
        director: 'Yorgos Lanthimos', 
        año: '2023', 
        estado: 'Disponible',
        url: 'https://youtube.com/watch?v=789',
        poster: 'https://via.placeholder.com/300x450/6b46c1/ffffff?text=Poor+Things'
    },
    { 
        id: 4, 
        titulo: 'The Batman', 
        director: 'Matt Reeves', 
        año: '2022', 
        estado: 'Disponible',
        url: 'https://youtube.com/watch?v=101',
        poster: 'https://via.placeholder.com/300x450/6b46c1/ffffff?text=The+Batman'
    },
    { 
        id: 5, 
        titulo: 'Avatar 3', 
        director: 'James Cameron', 
        año: '2025', 
        estado: 'Proximo estreno',
        url: 'https://youtube.com/watch?v=102',
        poster: 'https://via.placeholder.com/300x450/6b46c1/ffffff?text=Avatar+3'
    },
    { 
        id: 6, 
        titulo: 'Deadpool 3', 
        director: 'Shawn Levy', 
        año: '2024', 
        estado: 'Proximo estreno',
        url: 'https://youtube.com/watch?v=103',
        poster: 'https://via.placeholder.com/300x450/6b46c1/ffffff?text=Deadpool+3'
    },
    { 
        id: 7, 
        titulo: 'Gladiator 2', 
        director: 'Ridley Scott', 
        año: '2024', 
        estado: 'Proximo estreno',
        url: 'https://youtube.com/watch?v=104',
        poster: 'https://via.placeholder.com/300x450/6b46c1/ffffff?text=Gladiator+2'
    },
    { 
        id: 8, 
        titulo: 'Furiosa', 
        director: 'George Miller', 
        año: '2024', 
        estado: 'Disponible',
        url: 'https://youtube.com/watch?v=105',
        poster: 'https://via.placeholder.com/300x450/6b46c1/ffffff?text=Furiosa'
    },
    { 
        id: 9, 
        titulo: 'Kung Fu Panda 4', 
        director: 'Mike Mitchell', 
        año: '2024', 
        estado: 'Disponible',
        url: 'https://youtube.com/watch?v=106',
        poster: 'https://via.placeholder.com/300x450/6b46c1/ffffff?text=Kung+Fu+Panda+4'
    },
];

/**
  Obtiene todas las peliculas
  @returns {Array}  Lista de todas las peliculas
 */
const getAllMovies = () => {
    return peliculas;
};

/**
  Obtiene peliculas filtradas por estado
  @param {string} estado Disponible o Proximo estreno
  @returns {Array}  Lista de peliculas filtradas
 */
const getMoviesByStatus = (estado) => {
    return peliculas.filter(p => p.estado === estado);
};

/**
 
  @param {number} id  ID de la pelicula
  @returns {Object|null} Pelicula encontrada o null
 */
const getMovieById = (id) => {
    return peliculas.find(p => p.id === parseInt(id)) || null;
};

/**
  Busca peliculas por titulo, director o año
  @param {string} query Termino de busqueda
  @returns {Array} 
 */
const searchMovies = (query) => {
    const searchTerm = query.toLowerCase();
    return peliculas.filter(p => 
        p.titulo.toLowerCase().includes(searchTerm) ||
        p.director.toLowerCase().includes(searchTerm) ||
        p.año.includes(searchTerm)
    );
};

module.exports = {
    getAllMovies,
    getMoviesByStatus,
    getMovieById,
    searchMovies
};

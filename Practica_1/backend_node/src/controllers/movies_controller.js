const moviesService = require('../services/movies_service');


  //Obtener todas las peliculas
 
exports.getAllMovies = async (req, res) => {
    try {
        const { estado, search } = req.query;
        
        let movies;
        
        if (search) {
            movies = moviesService.searchMovies(search);
        } else if (estado) {
            movies = moviesService.getMoviesByStatus(estado);
        } else {
            movies = moviesService.getAllMovies();
        }

        res.status(200).json({
            success: true,
            count: movies.length,
            movies
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: 'Error al obtener las peliculas'
        });
    }
};


  //Obtener una pelicula por ID
 
exports.getMovieById = async (req, res) => {
    try {
        const { id } = req.params;
        const movie = moviesService.getMovieById(id);

        if (!movie) {
            return res.status(404).json({
                success: false,
                error: 'Pelicula no encontrada'
            });
        }

        res.status(200).json({
            success: true,
            movie
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: 'Error al obtener la pelicula'
        });
    }
};


  //Obtener peliculas disponibles
 
exports.getAvailableMovies = async (req, res) => {
    try {
        const movies = moviesService.getMoviesByStatus('Disponible');
        
        res.status(200).json({
            success: true,
            count: movies.length,
            movies
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: 'Error al obtener las peliculas disponibles'
        });
    }
};


 // Obtener proximos estrenos
 
exports.getUpcomingMovies = async (req, res) => {
    try {
        const movies = moviesService.getMoviesByStatus('Proximo estreno');
        
        res.status(200).json({
            success: true,
            count: movies.length,
            movies
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: 'Error al obtener los proximos estrenos'
        });
    }
};

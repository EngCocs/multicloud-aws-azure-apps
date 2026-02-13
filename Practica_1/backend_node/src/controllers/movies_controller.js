const moviesService = require('../services/movies_service');


  //Obtener todas las peliculas
 
exports.getAllMovies = async (req, res) => {
    try {
        const { estado, search } = req.query;
        
        let movies;
        
        if (search) {
            movies = await moviesService.searchMovies(search);
        } else if (estado) {
            movies = await moviesService.getMoviesByStatus(estado);
        } else {
            movies = await moviesService.getAllMovies();
        }

        // Respuesta compatible con Python (array directo)
        res.status(200).json(movies.map(m => ({
            id: m.id,
            titulo: m.titulo,
            director: m.director,
            anio: parseInt(m.año),
            poster: m.poster,
            url: m.url,
            estado: m.estado
        })));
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
        const movie = await moviesService.getMovieById(id);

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
        const movies = await moviesService.getMoviesByStatus('Disponible');
        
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
        const movies = await moviesService.getMoviesByStatus('Proximo estreno');
        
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

const express = require('express');
const router = express.Router();
const moviesController = require('../controllers/movies_controller');

// Obtener todas las peliculas 
router.get('/', moviesController.getAllMovies);

// Obtener peliculas disponibles
router.get('/disponibles', moviesController.getAvailableMovies);

// Obtener proximos estrenos
router.get('/proximos', moviesController.getUpcomingMovies);

// Obtener pelicula por ID
router.get('/:id', moviesController.getMovieById);

module.exports = router;

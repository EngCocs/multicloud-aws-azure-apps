// backend_node/src/routers/playlist_routes.js
const express = require('express');
const router = express.Router();
const playlistController = require('../controllers/playlist_controller');

// Obtener lista de reproduccion del usuario
router.get('/:userId', playlistController.getPlaylist);

// Verificar si pelicula esta en la lista
router.get('/:userId/check/:peliculaId', playlistController.checkInPlaylist);

// Agregar pelicula a la lista
router.post('/agregar', playlistController.addToPlaylist);

// ✅ NUEVO: Eliminar pelicula de la lista
router.delete('/eliminar', playlistController.removeFromPlaylist);

// Limpiar toda la lista del usuario
router.delete('/clear/:userId', playlistController.clearPlaylist);

module.exports = router;
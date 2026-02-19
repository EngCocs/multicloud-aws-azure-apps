// backend_node/src/controllers/playlist_controller.js
const playlistService = require('../services/playlist_service');

/**
 * Obtener lista de reproduccion del usuario
 */
/**
 * Obtener lista de reproduccion del usuario
 */
exports.getPlaylist = async (req, res) => {
    try {
        const userId = req.params.userId;

        if (!userId) {
            return res.status(400).json({
                success: false,
                error: 'Se requiere el ID del usuario'
            });
        }

        const playlist = await playlistService.getPlaylist(userId);

        // ✅ VERSIÓN CORREGIDA: Incluir id_pelicula
        res.status(200).json(playlist.map(p => ({
            id_pelicula: p.id_pelicula,  // ← AGREGADO
            titulo: p.titulo,
            director: p.director,
            anio: p.anio,
            poster: p.poster,
            url: p.url,
            fecha: p.fechaAgregada
        })));
    } catch (error) {
        console.error('❌ Error en getPlaylist:', error);
        res.status(500).json({
            success: false,
            error: 'Error al obtener la lista de reproduccion'
        });
    }
};

/**
 * Agregar pelicula a la lista de reproduccion
 */
exports.addToPlaylist = async (req, res) => {
    try {
        // Aceptar campos de Python (id_usuario, id_pelicula) o Node (userId, peliculaId)
        const userId = req.body.id_usuario || req.body.userId;
        const peliculaId = req.body.id_pelicula || req.body.peliculaId;

        if (!userId || !peliculaId) {
            return res.status(400).json({
                success: false,
                error: 'Se requiere el ID del usuario y el ID de la pelicula'
            });
        }

        const result = await playlistService.addToPlaylist(userId, peliculaId);

        // Respuesta compatible con Python
        res.status(201).json({
            mensaje: 'Película agregada a la lista',
            success: true,
            pelicula: result.pelicula
        });
    } catch (error) {
        console.error('❌ Error en addToPlaylist:', error);
        res.status(400).json({
            success: false,
            error: error.message
        });
    }
};

/**
 * ✅ CORREGIDO: Eliminar pelicula de la lista de reproduccion
 */
exports.removeFromPlaylist = async (req, res) => {
    try {
        console.log('='.repeat(50));
        console.log('🔍 DEBUG - DELETE /lista/eliminar');
        console.log('📥 Headers:', req.headers);
        console.log('📥 Body completo:', req.body);
        console.log('📥 req.body.id_usuario:', req.body.id_usuario);
        console.log('📥 req.body.id_pelicula:', req.body.id_pelicula);
        console.log('📥 req.body.userId:', req.body.userId);
        console.log('📥 req.body.peliculaId:', req.body.peliculaId);
        console.log('='.repeat(50));
        
        const userId = req.body.id_usuario || req.body.userId;
        const peliculaId = req.body.id_pelicula || req.body.peliculaId;

        console.log('📤 Procesando:', { userId, peliculaId });

        if (!userId || !peliculaId) {
            return res.status(400).json({
                success: false,
                error: 'Se requiere el ID del usuario y el ID de la pelicula',
                received: req.body
            });
        }

        const result = await playlistService.removeFromPlaylist(userId, peliculaId);

        res.status(200).json({
            success: true,
            message: 'Película eliminada de la lista correctamente'
        });
    } catch (error) {
        console.error('❌ Error en removeFromPlaylist:', error);
        res.status(400).json({
            success: false,
            error: error.message
        });
    }
};

/**
 * Limpiar lista de reproduccion
 */
exports.clearPlaylist = async (req, res) => {
    try {
        const { userId } = req.params;

        if (!userId) {
            return res.status(400).json({
                success: false,
                error: 'Se requiere el ID del usuario'
            });
        }

        const result = await playlistService.clearPlaylist(userId);

        res.status(200).json({
            success: true,
            message: result.message
        });
    } catch (error) {
        console.error('❌ Error en clearPlaylist:', error);
        res.status(500).json({
            success: false,
            error: 'Error al limpiar la lista de reproduccion'
        });
    }
};

/**
 * Verificar si una pelicula esta en la lista
 */
exports.checkInPlaylist = async (req, res) => {
    try {
        const { userId, peliculaId } = req.params;

        if (!userId || !peliculaId) {
            return res.status(400).json({
                success: false,
                error: 'Se requiere el ID del usuario y el ID de la pelicula'
            });
        }

        const isInPlaylist = await playlistService.isInPlaylist(userId, peliculaId);

        res.status(200).json({
            success: true,
            isInPlaylist
        });
    } catch (error) {
        console.error('❌ Error en checkInPlaylist:', error);
        res.status(500).json({
            success: false,
            error: 'Error al verificar la lista de reproduccion'
        });
    }
};
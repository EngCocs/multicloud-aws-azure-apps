const playlistService = require('../services/playlist_service');


 // Obtener lista de reproduccion del usuario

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

        // Respuesta compatible con Python
        res.status(200).json(playlist.map(p => ({
            titulo: p.titulo,
            poster: p.poster,
            url: p.url,
            fecha: p.fechaAgregada
        })));
    } catch (error) {
        res.status(500).json({
            success: false,
            error: 'Error al obtener la lista de reproduccion'
        });
    }
};


 // Agregar pelicula a la lista de reproduccion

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
        res.status(400).json({
            success: false,
            error: error.message
        });
    }
};


  //Eliminar pelicula de la lista de reproduccion
 
exports.removeFromPlaylist = async (req, res) => {
    try {
        const { userId, peliculaId } = req.body;

        if (!userId || !peliculaId) {
            return res.status(400).json({
                success: false,
                error: 'Se requiere el ID del usuario y el ID de la pelicula'
            });
        }

        const result = await playlistService.removeFromPlaylist(userId, peliculaId);

        res.status(200).json({
            success: true,
            message: result.message
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            error: error.message
        });
    }
};


 //Limpiar lista de reproduccion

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
        res.status(500).json({
            success: false,
            error: 'Error al limpiar la lista de reproduccion'
        });
    }
};


 // Verificar si una pelicula esta en la lista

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
        res.status(500).json({
            success: false,
            error: 'Error al verificar la lista de reproduccion'
        });
    }
};

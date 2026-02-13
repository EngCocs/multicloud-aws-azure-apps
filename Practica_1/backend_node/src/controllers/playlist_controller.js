const playlistService = require('../services/playlist_service');


 // Obtener lista de reproduccion del usuario

exports.getPlaylist = async (req, res) => {
    try {
        const { userId } = req.params;

        if (!userId) {
            return res.status(400).json({
                success: false,
                error: 'Se requiere el ID del usuario'
            });
        }

        const playlist = playlistService.getPlaylist(userId);

        res.status(200).json({
            success: true,
            count: playlist.length,
            playlist
        });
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
        const { userId, peliculaId } = req.body;

        if (!userId || !peliculaId) {
            return res.status(400).json({
                success: false,
                error: 'Se requiere el ID del usuario y el ID de la pelicula'
            });
        }

        const result = playlistService.addToPlaylist(userId, peliculaId);

        res.status(201).json({
            success: true,
            message: result.message,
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

        const result = playlistService.removeFromPlaylist(userId, peliculaId);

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

        const result = playlistService.clearPlaylist(userId);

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

        const isInPlaylist = playlistService.isInPlaylist(userId, peliculaId);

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

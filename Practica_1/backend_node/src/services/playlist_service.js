// backend_node/src/services/playlist_service.js
const db = require('../config/db');

const playlistService = {
    /**
     * Obtener lista de reproduccion de un usuario
     * @param {number} userId 
     * @returns {Promise<Array>}
     */
    /**
 * Obtener lista de reproduccion de un usuario
 * @param {number} userId 
 * @returns {Promise<Array>}
 */
getPlaylist: async (userId) => {
    try {
        const query = `
            SELECT 
                p.id_pelicula,
                p.titulo,
                p.director,
                p.anio_estreno as anio,
                p.poster_url as poster,
                p.url_contenido as url,
                l.fecha_agregado as fechaAgregada
            FROM lista_reproduccion l
            JOIN peliculas p ON l.id_pelicula = p.id_pelicula
            WHERE l.id_usuario = $1
            ORDER BY l.fecha_agregado DESC
        `;
        
        const result = await db.query(query, [userId]);
        return result.rows;  // Esto ya incluye id_pelicula
    } catch (error) {
        console.error('❌ Error en getPlaylist:', error);
        throw error;
    }
},

    /**
     * Agregar pelicula a la lista
     * @param {number} userId 
     * @param {number} peliculaId 
     * @returns {Promise<Object>}
     */
    addToPlaylist: async (userId, peliculaId) => {
        try {
            // Verificar si ya existe
            const checkQuery = `
                SELECT id_lista FROM lista_reproduccion 
                WHERE id_usuario = $1 AND id_pelicula = $2
            `;
            const checkResult = await db.query(checkQuery, [userId, peliculaId]);
            
            if (checkResult.rows.length > 0) {
                throw new Error('La película ya está en la lista');
            }

            // Insertar nueva pelicula
            const insertQuery = `
                INSERT INTO lista_reproduccion (id_usuario, id_pelicula)
                VALUES ($1, $2)
                RETURNING id_lista
            `;
            const result = await db.query(insertQuery, [userId, peliculaId]);
            
            // Obtener datos de la pelicula agregada
            const peliculaQuery = `
                SELECT id_pelicula, titulo, poster_url, url_contenido
                FROM peliculas
                WHERE id_pelicula = $1
            `;
            const peliculaResult = await db.query(peliculaQuery, [peliculaId]);
            
            return {
                id_lista: result.rows[0].id_lista,
                pelicula: peliculaResult.rows[0]
            };
        } catch (error) {
            console.error('❌ Error en addToPlaylist:', error);
            throw error;
        }
    },

    /**
     * ✅ CORREGIDO: Eliminar pelicula de la lista
     * @param {number} userId 
     * @param {number} peliculaId 
     * @returns {Promise<Object>}
     */
    removeFromPlaylist: async (userId, peliculaId) => {
        try {
            console.log('🔍 Verificando si existe en lista:', { userId, peliculaId });

            // Verificar si existe en la lista
            const checkQuery = `
                SELECT id_lista FROM lista_reproduccion 
                WHERE id_usuario = $1 AND id_pelicula = $2
            `;
            const checkResult = await db.query(checkQuery, [userId, peliculaId]);

            if (checkResult.rows.length === 0) {
                throw new Error('La película no está en tu lista');
            }

            // Eliminar de la lista
            const deleteQuery = `
                DELETE FROM lista_reproduccion 
                WHERE id_usuario = $1 AND id_pelicula = $2 
                RETURNING id_lista
            `;
            const result = await db.query(deleteQuery, [userId, peliculaId]);

            console.log('✅ Película eliminada, ID lista:', result.rows[0]?.id_lista);

            return {
                success: true,
                message: 'Película eliminada correctamente',
                id_lista: result.rows[0]?.id_lista
            };
        } catch (error) {
            console.error('❌ Error en removeFromPlaylist:', error);
            throw error;
        }
    },

    /**
     * Limpiar toda la lista del usuario
     * @param {number} userId 
     * @returns {Promise<Object>}
     */
    clearPlaylist: async (userId) => {
        try {
            const query = 'DELETE FROM lista_reproduccion WHERE id_usuario = $1';
            await db.query(query, [userId]);
            
            return {
                success: true,
                message: 'Lista de reproduccion limpiada exitosamente'
            };
        } catch (error) {
            console.error('❌ Error en clearPlaylist:', error);
            throw error;
        }
    },

    /**
     * Verificar si una pelicula está en la lista
     * @param {number} userId 
     * @param {number} peliculaId 
     * @returns {Promise<boolean>}
     */
    isInPlaylist: async (userId, peliculaId) => {
        try {
            const query = `
                SELECT id_lista FROM lista_reproduccion 
                WHERE id_usuario = $1 AND id_pelicula = $2
            `;
            const result = await db.query(query, [userId, peliculaId]);
            
            return result.rows.length > 0;
        } catch (error) {
            console.error('❌ Error en isInPlaylist:', error);
            throw error;
        }
    }
};

module.exports = playlistService;
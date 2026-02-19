// backend_node/src/config/db.js
const { Pool } = require('pg');
require('dotenv').config(); // ← Agregar esta línea para cargar variables de entorno

// Configuración de la conexion a PostgreSQL
const pool = new Pool({
    user: process.env.DB_USER || 'postgres',        // ← Cambiado
    host: process.env.DB_HOST || 'mi-catalogo-cine-db.c9auqu6uo3q6.us-east-2.rds.amazonaws.com',
    database: process.env.DB_NAME || 'postgres',      // ← Cambiado
    password: process.env.DB_PASSWORD || 'EU0F2mdxietSRPjJ0D3z', // ← Cambiado
    port: process.env.DB_PORT || 5432,
    // Nota: Para RDS a veces es necesario agregar ssl para mayor seguridad
    ssl: {
        rejectUnauthorized: false
    }
});

// Verificar conexion
pool.on('connect', () => {
    console.log('✅ Conectado a PostgreSQL');
});

pool.on('error', (err) => {
    console.error('❌ Error en la conexión a PostgreSQL:', err);
});

/**
  Ejecuta una consulta SQL
  @param {string} text
  @param {Array} params 
  @returns {Promise}  Resultado de la consulta
 */
const query = async (text, params) => {
    const start = Date.now();
    try {
        const res = await pool.query(text, params);
        const duration = Date.now() - start;
        console.log('📊 Query ejecutada', { text, duration, rows: res.rowCount });
        return res;
    } catch (error) {
        console.error('❌ Error en query:', error);
        throw error;
    }
};

module.exports = {
    query,
    pool
};
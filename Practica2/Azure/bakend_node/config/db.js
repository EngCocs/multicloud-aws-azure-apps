// config/db.js
require('dotenv').config();
const { Pool } = require('pg');


const pool = new Pool({
  host: process.env.PGHOST || 'CHANGE_ME_DB_HOST',
  port: parseInt(process.env.PGPORT || '5432'),
  database: process.env.PGDATABASE || 'postgres',
  user: process.env.PGUSER || 'postgres',
  password: process.env.PGPASSWORD || 'CHANGE_ME_DB_PASSWORD',
  ssl: {
    rejectUnauthorized: false
  },
  // Timeout para no esperar demasiado
  connectionTimeoutMillis: 5000,
});


// Probar la conexión inmediatamente
pool.connect((err, client, release) => {
  if (err) {
    console.error('     Error conectando a PostgreSQL:');
    console.error('   Código:', err.code);
    console.error('   Mensaje:', err.message);
    
    if (err.code === '28P01') {
      console.error('         Contraseña incorrecta');
    } else if (err.code === '3D000') {
      console.error('         La base de datos no existe');
    } else if (err.code === 'ECONNREFUSED') {
      console.error('         PostgreSQL no está corriendo');
    }
    return;
  }
  
  release();
});

pool.on('error', (err) => {
  console.error(' Error inesperado en PostgreSQL:', err);
});

module.exports = {
  query: (text, params) => pool.query(text, params),
  pool
};
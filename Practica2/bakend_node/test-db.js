// test-db.js
require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.PGHOST || 'localhost',
  port: parseInt(process.env.PGPORT || '5432'),
  database: process.env.PGDATABASE || 'mydatabase',
  user: process.env.PGUSER || 'postgres',
  password: process.env.PGPASSWORD || 'postgres',
});

async function testConnection() {
  try {
    console.log('🔍 Probando conexión a PostgreSQL...');
    const res = await pool.query('SELECT NOW()');
    console.log('✅ Conexión exitosa!');
    console.log('   Hora del servidor:', res.rows[0].now);
    
    // Probar que la tabla usuarios existe
    const tables = await pool.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
    `);
    
    console.log('\n📊 Tablas en la base de datos:');
    tables.rows.forEach(row => {
      console.log('   -', row.table_name);
    });
    
  } catch (err) {
    console.error('❌ Error:', err.message);
    console.error('   Código:', err.code);
  } finally {
    await pool.end();
  }
}

testConnection();
require('dotenv').config();

const { Pool } = require('pg');

const pool = new Pool(
	process.env.DATABASE_URL
		? {
				connectionString: process.env.DATABASE_URL,
				ssl: process.env.PGSSLMODE === 'require' ? { rejectUnauthorized: false } : false,
			}
		: {
				host: process.env.PGHOST || 'localhost',
				port: Number(process.env.PGPORT || 5432),
				database: process.env.PGDATABASE || 'mydatabase',
				user: process.env.PGUSER || 'postgres',
				password: process.env.PGPASSWORD || 'postgres',
			}
);

pool.on('error', (error) => {
	console.error('Error inesperado en PostgreSQL:', error);
});

module.exports = {
	pool,
	query: (text, params) => pool.query(text, params),
};

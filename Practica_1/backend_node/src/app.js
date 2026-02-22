const express = require('express');
const cors = require('cors');
const path = require('path');
const authRoutes = require('./routers/auth_routes');
const moviesRoutes = require('./routers/movies_routes');
const playlistRoutes = require('./routers/playlist_routes');

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// (fotos de perfil)
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Rutas 
app.use('/auth', authRoutes);
app.use('/peliculas', moviesRoutes);
app.use('/lista', playlistRoutes);

// Ruta de prueba
app.get('/api/health', (req, res) => {x
    res.json({ status: 'ok', message: 'Backend funcionando correctamente' });
});

//  Endpoint de verificación de estado /check
app.get('/check', (req, res) => {
    res.status(200).send('OK');
});

module.exports = app;
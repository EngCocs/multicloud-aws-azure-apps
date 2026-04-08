require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const userRoutes = require('./userRoutes');

const app = express();

// Middlewares
app.use(cors({
  origin: ['http://localhost:5173', 'http://127.0.0.1:5173', 'http://localhost:5174', 'http://127.0.0.1:5174', 'http://localhost:5175', 'http://127.0.0.1:5175'],
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.resolve(__dirname, '..', 'uploads')));

// Logger
app.use((req, res, next) => {
  console.log(`\n ${new Date().toISOString()} - ${req.method} ${req.url}`);
  if (req.body && Object.keys(req.body).length > 0) {
    console.log(' Body:', req.body);
  }
  next();
});

// Ruta de prueba
app.get('/', (req, res) => {
  res.json({ 
    message: 'API de TaskFlow + CloudDrive funcionando correctamente',
    backend: 'Node.js',
    endpoints: {
      register: 'POST /register',
      login: 'POST /login',
      tasks: 'POST /tasks, GET /tasks/:userId, PUT /tasks/:taskId, DELETE /tasks/:taskId',
      files: 'POST /upload/:userId, GET /files/:userId, GET /file-content/:fileId, DELETE /files/:fileId'
    }
  });
});

// IMPORTANTE: Rutas directas, sin prefijo /api/users
app.use('/', userRoutes);

// Manejo de errores 404
app.use((req, res) => {
  res.status(404).json({ 
    message: 'Ruta no encontrada',
    detail: `No se encontró la ruta ${req.method} ${req.url}`
  });
});

// Manejo de errores general
app.use((err, req, res, next) => {
  console.error(' Error:', err);
  res.status(500).json({ 
    message: 'Error interno del servidor',
    detail: err.message 
  });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`\n Servidor Node corriendo en http://localhost:${PORT}`);
  console.log(`   - POST   http://localhost:${PORT}/register`);
  console.log(`   - POST   http://localhost:${PORT}/login`);
  console.log(`   - POST   http://localhost:${PORT}/tasks`);
  console.log(`   - GET    http://localhost:${PORT}/tasks/:userId`);
  console.log(`   - PUT    http://localhost:${PORT}/tasks/:taskId`);
  console.log(`   - DELETE http://localhost:${PORT}/tasks/:taskId`);
  console.log(`   - POST   http://localhost:${PORT}/upload/:userId`);
  console.log(`   - GET    http://localhost:${PORT}/files/:userId`);
  console.log(`   - GET    http://localhost:${PORT}/file-content/:fileId`);
  console.log(`   - DELETE http://localhost:${PORT}/files/:fileId`);
});
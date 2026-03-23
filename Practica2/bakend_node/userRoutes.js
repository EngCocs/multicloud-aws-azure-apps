const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const router = express.Router();
const userController = require('./userController');

// Configuración de directorios
const uploadDir = path.resolve(__dirname, '..', 'uploads');
const profileDir = path.join(uploadDir, 'profile-images');
const filesDir = path.join(uploadDir, 'files');

// console.log("🚀 userRoutes cargado");
// console.log("📁 uploadDir:", uploadDir);
// console.log("📁 profileDir:", profileDir);
// console.log("📁 filesDir:", filesDir);

// Crear directorios si no existen
[uploadDir, profileDir, filesDir].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
    //console.log("Creando carpeta si no existe:", dir);
  }
});

// Configuración para imágenes de perfil
const profileStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, profileDir),
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, unique + path.extname(file.originalname));
  }
});

const profileUpload = multer({ 
  storage: profileStorage,
  limits: { fileSize: 5 * 1024 * 1024 }
});

// Configuración para archivos generales
const fileStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, filesDir),
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, unique + path.extname(file.originalname));
  }
});

const fileUpload = multer({ 
  storage: fileStorage,
  limits: { fileSize: 20 * 1024 * 1024 }
});

// Logger específico para rutas
router.use((req, res, next) => {
  console.log(` [Route] ${req.method} ${req.url}`);
  next();
});

// ============================================
// ENDPOINTS DE AUTENTICACIÓN (igual que Python)
// ============================================
router.post('/register', profileUpload.single('profileImage'), userController.registerUser);
router.post('/login', userController.loginUser);
router.get('/user/:userId', userController.getUser);
router.post('/upload-profile-image/:userId', profileUpload.single('file'), userController.uploadProfileImage);

// ============================================
// ENDPOINTS DE TAREAS (igual que Python)
// ============================================
router.post('/tasks', userController.createTask);
router.get('/tasks/:userId', userController.listTasksForUser);
router.put('/tasks/:taskId', userController.updateTask);
router.delete('/tasks/:taskId', userController.deleteTask);

// ============================================
// ENDPOINTS DE ARCHIVOS (igual que Python)
// ============================================
router.post('/upload/:userId', fileUpload.single('file'), userController.uploadFile);
router.get('/files/:userId', userController.listFilesForUser);
router.get('/file-content/:fileId', userController.getFileContent);

module.exports = router;
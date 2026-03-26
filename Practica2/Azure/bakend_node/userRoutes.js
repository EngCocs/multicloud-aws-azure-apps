const express = require('express');
const multer = require('multer');

const router = express.Router();
const userController = require('./userController');

// Configuración en memoria para subir luego a Azure Blob
const profileStorage = multer.memoryStorage();

const profileUpload = multer({ 
  storage: profileStorage,
  limits: { fileSize: 5 * 1024 * 1024 }
});

const fileStorage = multer.memoryStorage();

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
router.delete('/files/:fileId', userController.deleteFile);

module.exports = router;
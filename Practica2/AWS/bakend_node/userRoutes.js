const express = require('express');
const router = express.Router();
const userController = require('./userController');

// Logger específico para rutas
router.use((req, res, next) => {
  console.log(` [Route] ${req.method} ${req.url}`);
  next();
});


// ============================================
// ENDPOINTS DE AUTENTICACIÓN (igual que Python)
// ============================================
router.post('/register', userController.registerUser);
router.post('/login', userController.loginUser);
router.get('/user/:userId', userController.getUser);
//router.post('/upload-profile-image/:userId', profileUpload.single('file'), userController.uploadProfileImage);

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
router.post('/register-file/:userId', userController.uploadFile);
router.get('/files/:userId', userController.listFilesForUser);
router.get('/file-content/:fileId', userController.getFileContent);
router.delete('/files/:fileId', userController.deleteFile);


//  Endpoint de verificación de estado /check
router.get('/check', (req, res) => {
  res.status(200).send('OK');
});

module.exports = router;




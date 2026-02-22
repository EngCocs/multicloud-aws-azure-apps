const express = require('express');
const router = express.Router();
const multer = require('multer');
const authController = require('../controllers/auth_controllers');


// El archivo se guarda en memoria
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
    // Solo permitir imagenes
    if (file.mimetype.startsWith('image/')) {
        cb(null, true);
    } else {
        cb(new Error('Solo se permiten archivos de imagen'), false);
    }
};

const upload = multer({ 
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB máximo
    }
});

// Rutas (mismas que backend Python)
router.post('/login', authController.login);
router.post('/registro', upload.single('fotografia'), authController.register);
router.get('/users', authController.getAllUsers);
router.get('/user/:userId', authController.getUserById);
router.put('/profile/:userId', upload.single('fotografia'), authController.updateProfile);

module.exports = router;
const express = require('express');
const fs = require('fs');
const path = require('path');
const multer = require('multer');

const router = express.Router();
const userController = require('./userController');

const profileImagesDirectory = path.join(__dirname, 'uploads', 'profile-images');
const filesDirectory = path.join(__dirname, 'uploads', 'files');

fs.mkdirSync(profileImagesDirectory, { recursive: true });
fs.mkdirSync(filesDirectory, { recursive: true });

const profileStorage = multer.diskStorage({
	destination: (_req, _file, cb) => {
		cb(null, profileImagesDirectory);
	},
	filename: (_req, file, cb) => {
		const extension = path.extname(file.originalname).toLowerCase();
		const baseName = path
			.basename(file.originalname, extension)
			.replace(/[^a-zA-Z0-9_-]/g, '-')
			.slice(0, 40) || 'profile';

		cb(null, `${Date.now()}-${baseName}${extension}`);
	},
});

const profileUpload = multer({
	storage: profileStorage,
	limits: { fileSize: 5 * 1024 * 1024 },
	fileFilter: (_req, file, cb) => {
		if (!file.mimetype?.startsWith('image/')) {
			cb(new Error('Solo se permiten archivos de imagen'));
			return;
		}

		cb(null, true);
	},
});

const filesStorage = multer.diskStorage({
	destination: (_req, _file, cb) => {
		cb(null, filesDirectory);
	},
	filename: (_req, file, cb) => {
		const extension = path.extname(file.originalname).toLowerCase();
		const baseName = path
			.basename(file.originalname, extension)
			.replace(/[^a-zA-Z0-9_-]/g, '-')
			.slice(0, 60) || 'file';

		cb(null, `${Date.now()}-${baseName}${extension}`);
	},
});

const filesUpload = multer({
	storage: filesStorage,
	limits: { fileSize: 20 * 1024 * 1024 },
});

router.post(
	'/register',
	profileUpload.any(),
	userController.registerUser
);

router.post('/login', userController.loginUser);

// TAREAS (alineadas con backend Python)
// POST   /api/users/tasks        -> body.usuario_id, titulo, descripcion
// GET    /api/users/tasks/:userId
// PUT    /api/users/tasks/:taskId
// DELETE /api/users/tasks/:taskId
router.post('/tasks', userController.createTask);
router.get('/tasks/:userId', userController.listTasksForUser);
router.put('/tasks/:taskId', userController.updateTask);
router.patch('/tasks/:taskId/complete', userController.completeTask);
router.delete('/tasks/:taskId', userController.deleteTask);

// ARCHIVOS (alineados con backend Python)
// POST /api/users/upload/:userId
// GET  /api/users/files/:userId
router.post('/upload/:userId', filesUpload.any(), userController.uploadFile);
router.get('/files/:userId', userController.listFilesForUser);

router.use((error, _req, res, next) => {
	if (error instanceof multer.MulterError) {
		return res.status(400).json({ message: error.message });
	}

	if (error) {
		return res.status(400).json({ message: error.message });
	}

	return next();
});

module.exports = router;
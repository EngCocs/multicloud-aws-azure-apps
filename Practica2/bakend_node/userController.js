const bcrypt = require('bcryptjs');
const fs = require('fs/promises');
const path = require('path');

const db = require('./config/db');

const getUploadedProfileFile = (req) => {
    if (Array.isArray(req.files) && req.files[0]) {
        return req.files[0];
    }

    if (req.files?.profileImage?.[0]) {
        return req.files.profileImage[0];
    }

    if (req.files?.profilePic?.[0]) {
        return req.files.profilePic[0];
    }

    return null;
};

const removeUploadedFile = async (filePath) => {
    if (!filePath) {
        return;
    }

    try {
        await fs.unlink(filePath);
    } catch (error) {
        if (error.code !== 'ENOENT') {
            console.error('No se pudo eliminar el archivo subido:', error.message);
        }
    }
};

const buildPublicImageUrl = (req, imagePath) => {
    if (!imagePath) {
        return null;
    }

    return `${req.protocol}://${req.get('host')}/${imagePath.replace(/\\/g, '/')}`;
};

const registerUser = async (req, res) => {
    const profileFile = getUploadedProfileFile(req);

    try {
        const { username, email, password, confirmPassword } = req.body;

        if (!username || !email || !password || !confirmPassword) {
            await removeUploadedFile(profileFile?.path);
            return res.status(400).json({ message: 'Todos los campos son obligatorios' });
        }

        if (!profileFile) {
            return res.status(400).json({ message: 'La imagen de perfil es obligatoria' });
        }

        if (password !== confirmPassword) {
            await removeUploadedFile(profileFile.path);
            return res.status(400).json({ message: 'Las contraseñas no coinciden' });
        }

        const normalizedUsername = username.trim();
        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await db.query(
            'SELECT id, username, email FROM usuarios WHERE username = $1 OR email = $2',
            [normalizedUsername, normalizedEmail]
        );

        if (existingUser.rowCount > 0) {
            await removeUploadedFile(profileFile.path);

            const duplicatedField = existingUser.rows[0].username === normalizedUsername
                ? 'El nombre de usuario ya esta registrado'
                : 'El correo electrónico ya esta registrado';

            return res.status(409).json({ message: duplicatedField });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const relativeImagePath = path.relative(__dirname, profileFile.path).replace(/\\/g, '/');

        const result = await db.query(
            `INSERT INTO usuarios (username, email, password_hash, profile_image_url)
             VALUES ($1, $2, $3, $4)
             RETURNING id, username, email, profile_image_url, fecha_registro`,
            [normalizedUsername, normalizedEmail, hashedPassword, relativeImagePath]
        );

        const user = result.rows[0];

        return res.status(201).json({
            message: 'Usuario registrado exitosamente',
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
                profile_image_url: buildPublicImageUrl(req, user.profile_image_url),
                fecha_registro: user.fecha_registro,
            },
        });
    } catch (error) {
        await removeUploadedFile(profileFile?.path);
        console.error(error);
        return res.status(500).json({ message: 'Error en el servidor' });
    }
};

const loginUser = async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({ message: 'Username y password son obligatorios' });
        }

        const result = await db.query(
            `SELECT id, username, email, password_hash, profile_image_url, fecha_registro
             FROM usuarios
             WHERE username = $1`,
            [username.trim()]
        );

        if (result.rowCount === 0) {
            return res.status(401).json({ message: 'Credenciales incorrectas' });
        }

        const user = result.rows[0];
        const isPasswordValid = await bcrypt.compare(password, user.password_hash);

        if (!isPasswordValid) {
            return res.status(401).json({ message: 'Credenciales incorrectas' });
        }

        return res.status(200).json({
            message: 'Login exitoso',
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
                profile_image_url: buildPublicImageUrl(req, user.profile_image_url),
                fecha_registro: user.fecha_registro,
            },
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Error en el servidor' });
    }
};

const createTask = async (req, res) => {
    try {
        const { usuario_id, titulo, descripcion } = req.body || {};

        if (!usuario_id || !titulo) {
            return res.status(400).json({ message: 'El usuario y el titulo de la tarea son obligatorios' });
        }

        const userResult = await db.query('SELECT id FROM usuarios WHERE id = $1', [usuario_id]);
        if (userResult.rowCount === 0) {
            return res.status(404).json({ message: 'Usuario no encontrado' });
        }

        const result = await db.query(
            `INSERT INTO tareas (usuario_id, titulo, descripcion)
             VALUES ($1, $2, $3)
             RETURNING id, usuario_id, titulo, descripcion, completada, fecha_creacion`,
            [usuario_id, titulo.trim(), descripcion || null]
        );

        return res.status(201).json({
            message: 'Tarea creada correctamente',
            task: result.rows[0],
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Error en el servidor' });
    }
};

const listTasksForUser = async (req, res) => {
    try {
        const { userId } = req.params;

        const result = await db.query(
            `SELECT id, usuario_id, titulo, descripcion, completada, fecha_creacion
             FROM tareas
             WHERE usuario_id = $1
             ORDER BY fecha_creacion DESC, id DESC`,
            [userId]
        );

        return res.status(200).json(result.rows);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Error en el servidor' });
    }
};

const updateTask = async (req, res) => {
    try {
        const { taskId } = req.params;
        const { titulo, descripcion } = req.body || {};

        if (!titulo && typeof descripcion === 'undefined') {
            return res.status(400).json({ message: 'Debe enviar al menos un campo para actualizar' });
        }

        const result = await db.query(
            `UPDATE tareas
             SET titulo = COALESCE($1, titulo),
                 descripcion = COALESCE($2, descripcion)
             WHERE id = $3
             RETURNING id, usuario_id, titulo, descripcion, completada, fecha_creacion`,
            [titulo ? titulo.trim() : null, typeof descripcion !== 'undefined' ? descripcion : null, taskId]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({ message: 'Tarea no encontrada' });
        }

        return res.status(200).json({
            message: 'Tarea actualizada correctamente',
            task: result.rows[0],
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Error en el servidor' });
    }
};

const completeTask = async (req, res) => {
    try {
        const { taskId } = req.params;
        const { completada } = req.body;

        const value = typeof completada === 'boolean' ? completada : true;

        const result = await db.query(
            `UPDATE tareas
             SET completada = $1
             WHERE id = $2
             RETURNING id, usuario_id, titulo, descripcion, completada, fecha_creacion`,
            [value, taskId]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({ message: 'Tarea no encontrada' });
        }

        return res.status(200).json({
            message: 'Estado de la tarea actualizado',
            task: result.rows[0],
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Error en el servidor' });
    }
};

const deleteTask = async (req, res) => {
    try {
        const { taskId } = req.params;

        const result = await db.query('DELETE FROM tareas WHERE id = $1 RETURNING id', [taskId]);

        if (result.rowCount === 0) {
            return res.status(404).json({ message: 'Tarea no encontrada' });
        }

        return res.status(200).json({ message: 'Tarea eliminada correctamente' });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Error en el servidor' });
    }
};

const uploadFile = async (req, res) => {
    try {
        const { userId } = req.params;
        const file = Array.isArray(req.files) && req.files[0]
            ? req.files[0]
            : req.file || null;

        if (!file) {
            return res.status(400).json({ message: 'Debe enviar un archivo' });
        }

        const userResult = await db.query('SELECT id FROM usuarios WHERE id = $1', [userId]);
        if (userResult.rowCount === 0) {
            return res.status(404).json({ message: 'Usuario no encontrado' });
        }

        const relativePath = path.relative(__dirname, file.path).replace(/\\/g, '/');

        const result = await db.query(
            `INSERT INTO archivos (usuario_id, nombre_archivo, tipo_archivo, ruta_archivo)
             VALUES ($1, $2, $3, $4)
             RETURNING id, usuario_id, nombre_archivo, tipo_archivo, ruta_archivo, fecha_carga`,
            [userId, file.originalname, file.mimetype || 'application/octet-stream', relativePath]
        );

        const saved = result.rows[0];

        return res.status(201).json({
            message: 'Archivo cargado correctamente',
            file: {
                ...saved,
                url: buildPublicImageUrl(req, saved.ruta_archivo),
            },
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Error en el servidor' });
    }
};

const listFilesForUser = async (req, res) => {
    try {
        const { userId } = req.params;

        const result = await db.query(
            `SELECT id, usuario_id, nombre_archivo, tipo_archivo, ruta_archivo, fecha_carga
             FROM archivos
             WHERE usuario_id = $1
             ORDER BY fecha_carga DESC, id DESC`,
            [userId]
        );

        const base = result.rows.map((file) => ({
            ...file,
            url: buildPublicImageUrl(req, file.ruta_archivo),
        }));

        return res.status(200).json(base);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Error en el servidor' });
    }
};

module.exports = {
    registerUser,
    loginUser,
    createTask,
    listTasksForUser,
    updateTask,
    completeTask,
    deleteTask,
    uploadFile,
    listFilesForUser,
};
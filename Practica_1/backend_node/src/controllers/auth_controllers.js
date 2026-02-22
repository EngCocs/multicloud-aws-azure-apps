const authService = require('../services/auth_service');
const s3Service = require('../services/s3_service');


exports.register = async (req, res) => {
    try {
        // Aceptar campos de Python o Node
        const nombreCompleto = req.body.nombre || req.body.nombreCompleto;
        const email = req.body.correo || req.body.email;
        const password = req.body.contrasena || req.body.password;
        const confirmPassword = req.body.confirmarContrasena || req.body.confirmPassword;
        
        // Subir foto a S3 si se envio un archivo
        let fotografia = req.body.foto_url || null;
        
        if (req.file) {
            // Subir la imagen a S3 en la carpeta Fotos_Perfil
            fotografia = await s3Service.uploadProfileImage(req.file);
            console.log(' Foto de perfil subida a S3:', fotografia);
        }

        const result = await authService.createUser({
            nombreCompleto,
            email,
            password,
            confirmPassword, // Ahora es obligatorio
            fotografia
        });

        // Respuesta compatible con Python
        res.status(201).json({
            mensaje: 'Usuario registrado correctamente',
            success: true,
            user: result
        });
    } catch (error) {
        console.error(' Error en registro:', error);
        res.status(400).json({
            success: false,
            error: error.message
        });
    }
};



exports.login = async (req, res) => {
    try {
        // Aceptar campos de Python
        const email = req.body.correo || req.body.email;
        const password = req.body.contrasena || req.body.password;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                error: 'Email y contraseña son obligatorios'
            });
        }

        const user = await authService.findUserByCredentials(email, password);

        if (!user) {
            return res.status(401).json({
                error: 'Credenciales inválidas'
            });
        }

        // Respuesta compatible con Python
        res.status(200).json({
            id_usuario: user.id,
            nombre: user.nombreCompleto,
            success: true,
            user
        });
    } catch (error) {
        console.error(' Error en login:', error);
        res.status(500).json({
            success: false,
            error: 'Error interno del servidor'
        });
    }
};

// Obtener todos los usuarios (sin contraseñas)
exports.getAllUsers = async (req, res) => {
    try {
        const users = await authService.getAllUsers();
        res.status(200).json({
            success: true,
            users
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: 'Error interno del servidor'
        });
    }
};


  //Obtener un usuario por ID
 
exports.getUserById = async (req, res) => {
    try {
        const { userId } = req.params;

        const user = await authService.getUserById(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                error: 'Usuario no encontrado'
            });
        }

        res.status(200).json({
            success: true,
            user
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: 'Error interno del servidor'
        });
    }
};


  //Actualizar perfil de usuario
  
 
exports.updateProfile = async (req, res) => {
    try {
        const { userId } = req.params;
        const { nombreCompleto, currentPassword } = req.body;
        
        // Subir nueva foto a S3 si se envio
        let fotografia = undefined;
        if (req.file) {
            fotografia = await s3Service.uploadProfileImage(req.file, userId);
            console.log(' Foto de perfil actualizada en S3:', fotografia);
        }

        const result = await authService.updateProfile(userId, {
            nombreCompleto,
            fotografia,
            currentPassword
        });

        res.status(200).json({
            success: true,
            message: 'Perfil actualizado exitosamente',
            user: result
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            error: error.message
        });
    }
};
const authService = require('../services/auth_service');


exports.register = async (req, res) => {
    try {
        // Aceptar campos de Python (correo, nombre) o Node (email, nombreCompleto)
        const nombreCompleto = req.body.nombre || req.body.nombreCompleto;
        const email = req.body.correo || req.body.email;
        const { password, confirmPassword } = req.body;
        
        // Validar que se proporcione confirmPassword
        if (!confirmPassword) {
            return res.status(400).json({
                success: false,
                error: 'Debe confirmar la contraseña'
            });
        }

        // Validar que las contraseñas coincidan
        if (password !== confirmPassword) {
            return res.status(400).json({
                success: false,
                error: 'Las contraseñas no coinciden'
            });
        }
        
        // Obtener ruta de la foto si se subio
        const fotografia = req.body.foto_url || (req.file ? `/uploads/${req.file.filename}` : null);

        const result = await authService.createUser({
            nombreCompleto,
            email,
            password,
            confirmPassword,
            fotografia
        });

        // Respuesta compatible con Python
        res.status(201).json({
            mensaje: 'Usuario registrado correctamente',
            success: true,
            user: result
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            error: error.message
        });
    }
};

//login controller
exports.login = async (req, res) => {
    try {
        // Aceptar campos de Python (correo) o Node (email)
        const email = req.body.correo || req.body.email;
        const { password } = req.body;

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
        
        // Obtener ruta de la nueva foto si se subio
        const fotografia = req.file ? `/uploads/${req.file.filename}` : undefined;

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
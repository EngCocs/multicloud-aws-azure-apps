const authService = require('../services/auth_service');


exports.register = async (req, res) => {
    try {
        const { nombreCompleto, email, password, confirmPassword } = req.body;
        
        // Obtener ruta de la foto si se subio
        const fotografia = req.file ? `/uploads/${req.file.filename}` : null;

        const result = authService.createUser({
            nombreCompleto,
            email,
            password,
            confirmPassword,
            fotografia
        });

        res.status(201).json({
            success: true,
            message: 'Usuario registrado exitosamente',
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
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                error: 'Email y contraseña son obligatorios'
            });
        }

        const user = authService.findUserByCredentials(email, password);

        if (!user) {
            return res.status(401).json({
                success: false,
                error: 'Credenciales inválidas'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Login exitoso',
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
        const users = authService.getAllUsers();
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

        const user = authService.getUserById(userId);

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

        const result = authService.updateProfile(userId, {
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
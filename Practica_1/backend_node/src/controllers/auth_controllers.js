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
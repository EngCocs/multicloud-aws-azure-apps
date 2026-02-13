const crypto = require('crypto');

// Mock de base de datos - Array de usuarios
let users = [];

/**
 Encripta una contraseña usando MD5
 @param {string} password 
 @returns {string} - Hash MD5 de la contraseña
 */
const encryptPassword = (password) => {
    return crypto.createHash('md5').update(password).digest('hex');
};

/**
  Verifica si un email ya esta registrado
  @param {string} email Email a verificar
  @returns {boolean} 
 */
const emailExists = (email) => {
    return users.some(user => user.email.toLowerCase() === email.toLowerCase());
};

/**
  Crea un nuevo usuario mockse guarda en el array 
  @param {Object} userData 
  @param {string} userData.nombreCompleto -
  @param {string} userData.email 
  @param {string} userData.password 
  @param {string} userData.confirmPassword 
  @param {string} userData.fotografia - Ruta de la foto de perfil (opcional)
  @returns {Object}  
 */
const createUser = (userData) => {
    const { nombreCompleto, email, password, confirmPassword, fotografia } = userData;

    // Validaciones
    if (!nombreCompleto || !email || !password || !confirmPassword) {
        throw new Error('Todos los campos son obligatorios');
    }

    // Validar formato de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        throw new Error('El formato del correo electronico no es válido');
    }

   
    if (emailExists(email)) {
        throw new Error('El correo electronico ya esta registrado');
    }

   
    if (password !== confirmPassword) {
        throw new Error('Las contraseñas no coinciden');
    }

   
    if (password.length < 6) {
        throw new Error('La contraseña debe tener al menos 6 caracteres');
    }

    // Crear nuevo usuario
    const newUser = {
        id: users.length + 1,
        nombreCompleto: nombreCompleto.trim(),
        email: email.toLowerCase().trim(),
        password: encryptPassword(password),
        fotografia: fotografia || null,
        fechaCreacion: new Date().toISOString()
    };

    // Guardar en el mock
    users.push(newUser);

    // Retornar usuario sin contraseña
    const { password: _, ...userWithoutPassword } = newUser;
    return userWithoutPassword;
};

/**
  Busca un usuario por email y verifica la contraseña
  @param {string} email Correo 
  @param {string} password  Contraseña
  @returns {Object|null} Usuario o null
 */
const findUserByCredentials = (email, password) => {
    const hashedPassword = encryptPassword(password);
    const user = users.find(
        u => u.email.toLowerCase() === email.toLowerCase() && u.password === hashedPassword
    );

    if (!user) {
        return null;
    }

    // Retornar usuario sin contraseña
    const { password: _, ...userWithoutPassword } = user;
    return userWithoutPassword;
};

/**
  Obtiene todos los usuarios esto para debugging
  @returns {Array} Lista de usuarios sin contraseñas
 */
const getAllUsers = () => {
    return users.map(({ password, ...user }) => user);
};

/**
  Obtiene un usuario por ID
  @param {number} userId 
  @returns {Object|null} 
 */
const getUserById = (userId) => {
    const user = users.find(u => u.id === parseInt(userId));
    if (!user) {
        return null;
    }
    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
};

/**
  Verifica la contraseña actual de un usuario
  @param {number} userId 
  @param {string} currentPassword 
  @returns {boolean} 
 */
const verifyPassword = (userId, currentPassword) => {
    const user = users.find(u => u.id === parseInt(userId));
    if (!user) {
        return false;
    }
    const hashedPassword = encryptPassword(currentPassword);
    return user.password === hashedPassword;
};

/**
  
  Requiere verificación de contraseña actual
  @param {number} userId 
  @param {Object} updateData 
  @param {string} updateData.nombreCompleto 
  @param {string} updateData.fotografia 
  @param {string} updateData.currentPassword 
  @returns {Object} 
 */
const updateProfile = (userId, updateData) => {
    const { nombreCompleto, fotografia, currentPassword } = updateData;

    // Validar que se proporcione la contraseña actual
    if (!currentPassword) {
        throw new Error('La contraseña actual es obligatoria para guardar cambios');
    }

    // Verificar que el usuario existe
    const userIndex = users.findIndex(u => u.id === parseInt(userId));
    if (userIndex === -1) {
        throw new Error('Usuario no encontrado');
    }

    // Verificar la contraseña actual
    if (!verifyPassword(userId, currentPassword)) {
        throw new Error('La contraseña actual es incorrecta');
    }

    // Verificar que haya al menos un campo para actualizar
    if (!nombreCompleto && fotografia === undefined) {
        throw new Error('Debe proporcionar al menos un campo para actualizar (nombre o foto)');
    }

    // Actualizar campos
    if (nombreCompleto) {
        users[userIndex].nombreCompleto = nombreCompleto.trim();
    }

    if (fotografia !== undefined) {
        users[userIndex].fotografia = fotografia;
    }

    // Retornar usuario actualizado sin contraseña
    const { password, ...userWithoutPassword } = users[userIndex];
    return userWithoutPassword;
};

module.exports = {
    createUser,
    findUserByCredentials,
    emailExists,
    getAllUsers,
    encryptPassword,
    getUserById,
    verifyPassword,
    updateProfile
};
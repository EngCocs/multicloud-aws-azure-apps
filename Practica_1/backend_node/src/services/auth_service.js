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

module.exports = {
    createUser,
    findUserByCredentials,
    emailExists,
    getAllUsers,
    encryptPassword
};
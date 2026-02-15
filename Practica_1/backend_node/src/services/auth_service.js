// backend_node/services/auth_service.js
const crypto = require('crypto');
const db = require('../config/db');

/**
  Encripta una contraseña usando MD5
  @param {string} password 
  @returns {string}  Hash MD5 
 */
const encryptPassword = (password) => {
    return crypto.createHash('md5').update(password).digest('hex');
};

/**
  Verifica si un email ya esta registrado
  @param {string} email Email a verificar
  @returns {Promise<boolean>} 
 */
const emailExists = async (email) => {
    const result = await db.query(
        'SELECT id_usuario FROM usuarios WHERE LOWER(correo) = LOWER($1)',
        [email]
    );
    return result.rows.length > 0;
};

/**
  Crea un nuevo usuario en la base de datos
  @param {Object} userData 
  @param {string} userData.nombreCompleto
  @param {string} userData.email 
  @param {string} userData.password 
  @param {string} userData.confirmPassword (opcional)
  @param {string} userData.fotografia  URL de la foto de perfil (opcional)
  @returns {Promise<Object>}  
 */
const createUser = async (userData) => {
    const { nombreCompleto, email, password, fotografia } = userData;
    // ✅ confirmPassword ya no es obligatorio

    // Validaciones básicas
    if (!nombreCompleto || !email || !password) {
        throw new Error('Todos los campos son obligatorios');
    }

    // Validar formato de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        throw new Error('El formato del correo electronico no es válido');
    }

    // Verificar si el email ya existe
    if (await emailExists(email)) {
        throw new Error('El correo electronico ya esta registrado');
    }

    // ✅ Validar confirmPassword SOLO si viene en los datos
    const confirmPassword = userData.confirmPassword || password;
    if (userData.confirmPassword && password !== confirmPassword) {
        throw new Error('Las contraseñas no coinciden');
    }

    if (password.length < 6) {
        throw new Error('La contraseña debe tener al menos 6 caracteres');
    }

    // Insertar usuario en la base de datos
    const hashedPassword = encryptPassword(password);
    const result = await db.query(
        `INSERT INTO usuarios (correo, nombre_completo, password_md5, foto_perfil_url)
         VALUES ($1, $2, $3, $4)
         RETURNING id_usuario, correo, nombre_completo, foto_perfil_url, fecha_registro`,
        [email.toLowerCase().trim(), nombreCompleto.trim(), hashedPassword, fotografia || null]
    );

    const user = result.rows[0];
    return {
        id: user.id_usuario,
        email: user.correo,
        nombreCompleto: user.nombre_completo,
        fotografia: user.foto_perfil_url,
        fechaCreacion: user.fecha_registro
    };
};

/**
  Busca un usuario por email y verifica la contraseña
  @param {string} email Correo 
  @param {string} password Contraseña
  @returns {Promise<Object|null>} Usuario o null
 */
const findUserByCredentials = async (email, password) => {
    const hashedPassword = encryptPassword(password);
    const result = await db.query(
        `SELECT id_usuario, correo, nombre_completo, foto_perfil_url, fecha_registro
         FROM usuarios 
         WHERE LOWER(correo) = LOWER($1) AND password_md5 = $2`,
        [email, hashedPassword]
    );

    if (result.rows.length === 0) {
        return null;
    }

    const user = result.rows[0];
    return {
        id: user.id_usuario,
        email: user.correo,
        nombreCompleto: user.nombre_completo,
        fotografia: user.foto_perfil_url,
        fechaCreacion: user.fecha_registro
    };
};

/**
  Obtiene todos los usuarios (para debugging)
  @returns {Promise<Array>} Lista de usuarios sin contraseñas
 */
const getAllUsers = async () => {
    const result = await db.query(
        'SELECT id_usuario, correo, nombre_completo, foto_perfil_url, fecha_registro FROM usuarios'
    );
    return result.rows.map(user => ({
        id: user.id_usuario,
        email: user.correo,
        nombreCompleto: user.nombre_completo,
        fotografia: user.foto_perfil_url,
        fechaCreacion: user.fecha_registro
    }));
};

/**
  Obtiene un usuario por ID
  @param {number} userId 
  @returns {Promise<Object|null>} 
 */
const getUserById = async (userId) => {
    const result = await db.query(
        `SELECT id_usuario, correo, nombre_completo, foto_perfil_url, fecha_registro
         FROM usuarios WHERE id_usuario = $1`,
        [parseInt(userId)]
    );

    if (result.rows.length === 0) {
        return null;
    }

    const user = result.rows[0];
    return {
        id: user.id_usuario,
        email: user.correo,
        nombreCompleto: user.nombre_completo,
        fotografia: user.foto_perfil_url,
        fechaCreacion: user.fecha_registro
    };
};

/**
  Verifica la contraseña actual de un usuario
  @param {number} userId 
  @param {string} currentPassword 
  @returns {Promise<boolean>} 
 */
const verifyPassword = async (userId, currentPassword) => {
    const hashedPassword = encryptPassword(currentPassword);
    const result = await db.query(
        'SELECT id_usuario FROM usuarios WHERE id_usuario = $1 AND password_md5 = $2',
        [parseInt(userId), hashedPassword]
    );
    return result.rows.length > 0;
};

/**
  Actualiza el perfil del usuario
  Requiere verificacion 
  @param {number} userId 
  @param {Object} updateData 
  @param {string} updateData.nombreCompleto 
  @param {string} updateData.fotografia 
  @param {string} updateData.currentPassword 
  @returns {Promise<Object>} 
 */
const updateProfile = async (userId, updateData) => {
    const { nombreCompleto, fotografia, currentPassword } = updateData;

    // Validar que se proporcione la contraseña actual
    if (!currentPassword) {
        throw new Error('La contraseña actual es obligatoria para guardar cambios');
    }

    // Verificar que el usuario existe
    const user = await getUserById(userId);
    if (!user) {
        throw new Error('Usuario no encontrado');
    }

    // Verificar la contraseña actual
    if (!(await verifyPassword(userId, currentPassword))) {
        throw new Error('La contraseña actual es incorrecta');
    }

    // Verificar que haya al menos un campo para actualizar
    if (!nombreCompleto && fotografia === undefined) {
        throw new Error('Debe proporcionar al menos un campo para actualizar (nombre o foto)');
    }

    // Construir query de actualizacion dinámicamente
    const updates = [];
    const values = [];
    let paramIndex = 1;

    if (nombreCompleto) {
        updates.push(`nombre_completo = $${paramIndex}`);
        values.push(nombreCompleto.trim());
        paramIndex++;
    }

    if (fotografia !== undefined) {
        updates.push(`foto_perfil_url = $${paramIndex}`);
        values.push(fotografia);
        paramIndex++;
    }

    values.push(parseInt(userId));

    const result = await db.query(
        `UPDATE usuarios SET ${updates.join(', ')} 
         WHERE id_usuario = $${paramIndex}
         RETURNING id_usuario, correo, nombre_completo, foto_perfil_url, fecha_registro`,
        values
    );

    const updatedUser = result.rows[0];
    return {
        id: updatedUser.id_usuario,
        email: updatedUser.correo,
        nombreCompleto: updatedUser.nombre_completo,
        fotografia: updatedUser.foto_perfil_url,
        fechaCreacion: updatedUser.fecha_registro
    };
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
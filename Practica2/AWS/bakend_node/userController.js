const bcrypt = require('bcryptjs');
const db = require('./config/db');
const axios = require('axios'); 


// ============================================
// REGISTRO
// ============================================
const registerUser = async (req, res) => {
  try {
    console.log('     [Register] Datos recibidos:', req.body);

    // Extraemos profile_image_url directamente del body (enviado desde el Frontend)
    const { username, email, password, profile_image_url } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({
        detail: 'Todos los campos son obligatorios'
      });
    }

    // Verificar si el usuario ya existe
    const existingUser = await db.query(
      'SELECT id FROM usuarios WHERE username = $1 OR email = $2',
      [username, email]
    );

    if (existingUser.rows.length > 0) {
      return res.status(400).json({
        detail: 'Username o Email ya registrado'
      });
    }

    // Hash de contraseña (usando bcrypt)
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insertar usuario guardando la URL de AWS directamente
    const result = await db.query(
      `INSERT INTO usuarios (username, email, password_hash, profile_image_url)
       VALUES ($1, $2, $3, $4)
       RETURNING id, username, email`,
      [username, email, hashedPassword, profile_image_url || null]
    );

    const user = result.rows[0];

    console.log(`✅ Usuario registrado en BD con ID: ${user.id}`);

    return res.status(200).json({
      message: "Usuario creado con éxito",
      user_id: user.id,
      username: user.username
    });

  } catch (error) {
    console.error(' ❌ Error en registro:', error);
    return res.status(500).json({
      detail: 'Error en el servidor'
    });
  }
};

// ============================================
// LOGIN (Corregido para AWS S3)
// ============================================
const loginUser = async (req, res) => {
  try {
    console.log('     [Login] Datos:', req.body);

    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        detail: 'Username y password son obligatorios'
      });
    }

    const result = await db.query(
      'SELECT id, username, email, password_hash, profile_image_url FROM usuarios WHERE username = $1',
      [username]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        detail: 'Credenciales incorrectas'
      });
    }

    const user = result.rows[0];
    const validPassword = await bcrypt.compare(password, user.password_hash);

    if (!validPassword) {
      return res.status(401).json({
        detail: 'Credenciales incorrectas'
      });
    }

    console.log(`Login exitoso para usuario: ${user.username} (ID: ${user.id})`);

    // RESPUESTA LIMPIA: Enviamos la URL tal cual viene de la BD
    return res.status(200).json({
      message: "Login exitoso",
      user_id: user.id,
      profile_image_url: user.profile_image_url, // URL directa de S3
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        profile_image_url: user.profile_image_url // URL directa de S3
      }
    });

  } catch (error) {
    console.error(' ❌ Error en login:', error);
    return res.status(500).json({
      detail: 'Error en el servidor'
    });
  }
};



// ============================================
// OBTENER USUARIO (Versión S3)
// ============================================
const getUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const result = await db.query(
      `SELECT id, username, email, profile_image_url, fecha_registro
       FROM usuarios
       WHERE id = $1`,
      [userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ detail: 'Usuario no encontrado' });
    }

    const user = result.rows[0];

    // Simplemente retornamos el objeto 'user' tal cual viene de la BD.
    // profile_image_url ya es el link de Amazon.
    return res.status(200).json({
      ...user
    });

  } catch (error) {
    console.error(' Error obteniendo usuario:', error);
    return res.status(500).json({ detail: 'Error en el servidor' });
  }
};



// ============================================
// SUBIR IMAGEN DE PERFIL
// ============================================
const uploadProfileImage = async (req, res) => {
  try {
    const { userId } = req.params;
    const file = req.file;

    if (!file) {
      return res.status(400).json({ detail: 'No se envió ninguna imagen' });
    }

    if (!file.mimetype || !file.mimetype.startsWith('image/')) {
      return res.status(400).json({ detail: 'El archivo debe ser una imagen' });
    }

    const userResult = await db.query(
      'SELECT id FROM usuarios WHERE id = $1',
      [userId]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({ detail: 'Usuario no encontrado' });
    }

    const profilePath = toRelativeUploadPath(file.path);

    await db.query(
      'UPDATE usuarios SET profile_image_url = $1 WHERE id = $2',
      [profilePath, userId]
    );

    const fullUrl = buildFileUrl(req, profilePath);

    return res.status(200).json({
      message: 'Imagen de perfil actualizada',
      profile_image_url: profilePath,
      full_url: fullUrl
    });
  } catch (error) {
    console.error('    Error subiendo imagen de perfil:', error);
    return res.status(500).json({ detail: 'Error en el servidor' });
  }
};

// ============================================
// CREAR TAREA (igual que Python)
// ============================================
const createTask = async (req, res) => {
  try {
    const { usuario_id, titulo, descripcion } = req.body;

    if (!usuario_id || !titulo) {
      return res.status(400).json({ 
        detail: 'usuario_id y titulo son obligatorios' 
      });
    }

    // Verificar que el usuario existe
    const userResult = await db.query(
      'SELECT id FROM usuarios WHERE id = $1',
      [usuario_id]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({ 
        detail: 'Usuario no encontrado' 
      });
    }

    const result = await db.query(
      `INSERT INTO tareas (usuario_id, titulo, descripcion)
       VALUES ($1, $2, $3)
       RETURNING id, usuario_id, titulo, descripcion, completada, fecha_creacion`,
      [usuario_id, titulo, descripcion || null]
    );

    console.log(`     Tarea creada para usuario ${usuario_id}: ${titulo}`);
    
    return res.status(200).json(result.rows[0]);

  } catch (error) {
    console.error('    Error creando tarea:', error);
    return res.status(500).json({ 
      detail: 'Error en el servidor' 
    });
  }
};

// ============================================
// LISTAR TAREAS (igual que Python)
// ============================================
const listTasksForUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const result = await db.query(
      `SELECT id, usuario_id, titulo, descripcion, completada, fecha_creacion
       FROM tareas
       WHERE usuario_id = $1
       ORDER BY fecha_creacion DESC`,
      [userId]
    );

    return res.status(200).json(result.rows);

  } catch (error) {
    console.error('    Error listando tareas:', error);
    return res.status(500).json({ 
      detail: 'Error en el servidor' 
    });
  }
};

// ============================================
// ACTUALIZAR TAREA (igual que Python)
// ============================================
const updateTask = async (req, res) => {
  try {
    const { taskId } = req.params;
    const { titulo, descripcion, completada } = req.body;

    // Construir la consulta dinámicamente
    let updates = [];
    let values = [];
    let paramCount = 1;

    if (titulo !== undefined) {
      updates.push(`titulo = $${paramCount++}`);
      values.push(titulo);
    }
    if (descripcion !== undefined) {
      updates.push(`descripcion = $${paramCount++}`);
      values.push(descripcion);
    }
    if (completada !== undefined) {
      updates.push(`completada = $${paramCount++}`);
      values.push(completada);
    }

    if (updates.length === 0) {
      return res.status(400).json({ 
        detail: 'No hay campos para actualizar' 
      });
    }

    values.push(taskId);
    const query = `UPDATE tareas SET ${updates.join(', ')} WHERE id = $${paramCount} RETURNING *`;
    
    const result = await db.query(query, values);

    if (result.rows.length === 0) {
      return res.status(404).json({ 
        detail: 'Tarea no encontrada' 
      });
    }

    console.log(`     Tarea ${taskId} actualizada`);
    
    return res.status(200).json({
      message: "Tarea actualizada"
    });

  } catch (error) {
    console.error('    Error actualizando tarea:', error);
    return res.status(500).json({ 
      detail: 'Error en el servidor' 
    });
  }
};

// ============================================
// ELIMINAR TAREA (igual que Python)
// ============================================
const deleteTask = async (req, res) => {
  try {
    const { taskId } = req.params;

    const result = await db.query(
      'DELETE FROM tareas WHERE id = $1 RETURNING id',
      [taskId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ 
        detail: 'Tarea no encontrada' 
      });
    }

    console.log(`     Tarea ${taskId} eliminada`);
    
    return res.status(200).json({
      message: "Tarea eliminada"
    });

  } catch (error) {
    console.error('    Error eliminando tarea:', error);
    return res.status(500).json({ 
      detail: 'Error en el servidor' 
    });
  }
};

// ============================================
// SUBIR ARCHIVO (igual que Python)
// ============================================
// Ejemplo de cómo debería quedar tu función en el controlador
const uploadFile = async (req, res) => {
  try {
    const { userId } = req.params;
    const { nombre_archivo, tipo_archivo, url } = req.body; // Datos enviados por registerFileAWS del frontend

    if (!url || !nombre_archivo) {
      return res.status(400).json({ detail: "Faltan datos del archivo" });
    }

    // Insertar en la tabla de archivos
    const result = await db.query(
      `INSERT INTO archivos (usuario_id, nombre_archivo, tipo_archivo, ruta_archivo)
       VALUES ($1, $2, $3, $4)
       RETURNING id`,
      [userId, nombre_archivo, tipo_archivo, url] // Guardamos la URL de AWS en ruta y url
    );

    res.status(200).json({
      message: "Archivo registrado exitosamente",
      file_id: result.rows[0].id,
      url: url
    });
  } catch (error) {
    console.error("Error al registrar archivo:", error);
    res.status(500).json({ detail: "Error interno del servidor" });
  }
};



// ============================================
// LISTAR ARCHIVOS (Corregido para AWS S3)
// ============================================
const listFilesForUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const result = await db.query(
      `SELECT id, usuario_id, nombre_archivo, tipo_archivo, ruta_archivo, fecha_carga
       FROM archivos
       WHERE usuario_id = $1
       ORDER BY fecha_carga DESC`,
      [userId]
    );

    // Mapeamos los resultados para que el frontend reciba la propiedad 'url'
    // que es idéntica a 'ruta_archivo' (el link de S3)
    const files = result.rows.map(file => ({
      ...file,
      url: file.ruta_archivo // Usamos el link directo de la base de datos
    }));

    console.log(` Listando ${files.length} archivos para el usuario ${userId}`);
    return res.status(200).json(files);

  } catch (error) {
    console.error(' Error listando archivos:', error);
    return res.status(500).json({
      detail: 'Error en el servidor al listar archivos'
    });
  }
};



// ============================================
// OBTENER CONTENIDO DE ARCHIVO (igual que Python)
// ============================================
const getFileContent = async (req, res) => {
  try {
    const { fileId } = req.params;

    const result = await db.query(
      'SELECT id, nombre_archivo, tipo_archivo, ruta_archivo FROM archivos WHERE id = $1',
      [fileId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ detail: 'Archivo no encontrado' });
    }

    const file = result.rows[0];

    // Verificamos si es un archivo de texto o código
    const esTexto = file.tipo_archivo.startsWith('text/') ||
      file.nombre_archivo.endsWith('.txt') ||
      file.nombre_archivo.endsWith('.md');

    if (!esTexto) {
      return res.status(400).json({ detail: 'El archivo no es de tipo texto' });
    }

    console.log(`Descargando contenido desde AWS: ${file.ruta_archivo}`);

    // DESCARGA: Obtenemos el contenido directamente desde la URL de AWS S3
    const response = await axios.get(file.ruta_archivo);
    const content = response.data;

    return res.status(200).json({
      id: file.id,
      nombre: file.nombre_archivo,
      contenido: typeof content === 'object' ? JSON.stringify(content, null, 2) : content,
      tipo: file.tipo_archivo
    });

  } catch (error) {
    console.error(' Error leyendo archivo desde AWS:', error.message);
    return res.status(500).json({
      detail: 'No se pudo obtener el contenido del archivo desde la nube'
    });
  }
};


// ============================================
// ELIMINAR ARCHIVO
// ============================================
const deleteFile = async (req, res) => {
  try {
    const { fileId } = req.params;

    console.log(` Intentando eliminar archivo con ID: ${fileId}`);

    // Ejecutamos la eliminación en la base de datos
    const result = await db.query(
      'DELETE FROM archivos WHERE id = $1 RETURNING id, nombre_archivo',
      [fileId]
    );

    // Si no se eliminó nada, es porque el ID no existe
    if (result.rows.length === 0) {
      return res.status(404).json({
        detail: 'El archivo no existe o ya fue eliminado'
      });
    }

    const archivoEliminado = result.rows[0];
    console.log(` Archivo "${archivoEliminado.nombre_archivo}" eliminado de la BD`);

    return res.status(200).json({
      message: 'Archivo eliminado correctamente',
      id: archivoEliminado.id
    });

  } catch (error) {
    console.error(' Error eliminando archivo:', error);
    return res.status(500).json({
      detail: 'Error interno del servidor al intentar eliminar el archivo'
    });
  }
};



module.exports = {
  registerUser,
  loginUser,
  getUser,
  uploadProfileImage,
  createTask,
  listTasksForUser,
  updateTask,
  deleteTask,
  uploadFile,
  listFilesForUser,
  getFileContent,
  deleteFile
};
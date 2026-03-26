const bcrypt = require('bcryptjs');
const db = require('./config/db');
const { BlobServiceClient } = require('@azure/storage-blob');
const path = require('path');
const fs = require('fs').promises;

const AZURE_STORAGE_CONNECTION_STRING = process.env.AZURE_STORAGE_CONNECTION_STRING;
const AZURE_STORAGE_CONTAINER = (process.env.AZURE_STORAGE_CONTAINER || '').trim().toLowerCase();

if (!AZURE_STORAGE_CONNECTION_STRING || !AZURE_STORAGE_CONTAINER) {
  throw new Error('Faltan variables de entorno: AZURE_STORAGE_CONNECTION_STRING y AZURE_STORAGE_CONTAINER');
}

const blobServiceClient = BlobServiceClient.fromConnectionString(AZURE_STORAGE_CONNECTION_STRING);
const containerClient = blobServiceClient.getContainerClient(AZURE_STORAGE_CONTAINER);

containerClient.createIfNotExists({ access: 'blob' }).catch(() => {});

// Helper para construir URL de archivos (igual que Python)
const buildFileUrl = (req, filePath) => {
  if (!filePath) return null;
  const normalizedPath = String(filePath).replace(/\\/g, '/');

  if (normalizedPath.startsWith('http://') || normalizedPath.startsWith('https://')) {
    return normalizedPath;
  }

  if (normalizedPath.startsWith('uploads/')) {
    return `${req.protocol}://${req.get('host')}/${normalizedPath}`;
  }

  if (normalizedPath.startsWith('/uploads/')) {
    return `${req.protocol}://${req.get('host')}${normalizedPath}`;
  }

  const uploadsSegment = '/uploads/';
  const uploadsIndex = normalizedPath.lastIndexOf(uploadsSegment);

  if (uploadsIndex === -1) {
    return null;
  }

  const relativePath = normalizedPath.slice(uploadsIndex + 1);
  return `${req.protocol}://${req.get('host')}/${relativePath}`;
};

const toRelativeUploadPath = (filePath) => {
  if (!filePath) return null;
  const normalizedPath = String(filePath).replace(/\\/g, '/');

  if (normalizedPath.startsWith('uploads/') || normalizedPath.startsWith('/uploads/')) {
    return normalizedPath.replace(/^\//, '');
  }

  const uploadsSegment = '/uploads/';
  const uploadsIndex = normalizedPath.lastIndexOf(uploadsSegment);

  if (uploadsIndex === -1) {
    return normalizedPath;
  }

  return normalizedPath.slice(uploadsIndex + 1);
};

const resolveStoredFilePath = (storedPath) => {
  if (!storedPath) return null;
  const normalizedPath = String(storedPath).replace(/\\/g, '/');

  if (normalizedPath.startsWith('uploads/')) {
    return path.resolve(__dirname, '..', normalizedPath);
  }

  if (normalizedPath.startsWith('/uploads/')) {
    return path.resolve(__dirname, '..', normalizedPath.slice(1));
  }

  return storedPath;
};

const buildBlobName = (prefix, originalFilename = '') => {
  const extension = path.extname(originalFilename || '');
  return `${prefix}/${Date.now()}-${Math.round(Math.random() * 1e9)}${extension}`;
};

const uploadBufferToBlob = async (buffer, blobName, contentType) => {
  const blockBlobClient = containerClient.getBlockBlobClient(blobName);
  await blockBlobClient.uploadData(buffer, {
    blobHTTPHeaders: {
      blobContentType: contentType || 'application/octet-stream'
    }
  });
  return blockBlobClient.url;
};

const getBlobNameFromUrl = (blobUrl) => {
  const parsed = new URL(blobUrl);
  const pathParts = parsed.pathname.replace(/^\//, '').split('/');
  if (pathParts.length < 2) {
    throw new Error('URL de blob inválida');
  }
  return pathParts.slice(1).join('/');
};

const streamToBuffer = async (readable) => {
  const chunks = [];
  for await (const chunk of readable) {
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
};

// ============================================
// REGISTRO (igual que Python)
// ============================================
const registerUser = async (req, res) => {
  try {
    console.log('     [Register] Datos:', req.body);
    
    const { username, email, password } = req.body;

    let imageUrl = null;
    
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
        detail: 'Username ya registrado' 
      });
    }

    // Hash de contraseña
    const hashedPassword = await bcrypt.hash(password, 10);

    if (req.file) {
      if (!req.file.mimetype || !req.file.mimetype.startsWith('image/')) {
        return res.status(400).json({ detail: 'La imagen de perfil debe ser una imagen válida' });
      }
      const blobName = buildBlobName('profiles', req.file.originalname);
      imageUrl = await uploadBufferToBlob(req.file.buffer, blobName, req.file.mimetype);
    }
    
    // Insertar usuario
    const result = await db.query(
      `INSERT INTO usuarios (username, email, password_hash, profile_image_url)
       VALUES ($1, $2, $3, $4)
       RETURNING id, username, email, profile_image_url`,
      [username, email, hashedPassword, imageUrl]
    );

    const user = result.rows[0];
    
    console.log(`     Usuario registrado con ID: ${user.id}`);
    
    return res.status(200).json({
      message: "Usuario creado con éxito",
      user_id: user.id
    });

  } catch (error) {
    console.error('    Error en registro:', error);
    return res.status(500).json({ 
      detail: 'Error en el servidor' 
    });
  }
};

// ============================================
// LOGIN (igual que Python)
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

    console.log(`     Login exitoso para usuario: ${user.username} (ID: ${user.id})`);
    
    return res.status(200).json({
      message: "Login exitoso",
      user_id: user.id,
      profile_image_url: buildFileUrl(req, user.profile_image_url),
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        profile_image_url: buildFileUrl(req, user.profile_image_url)
      }
    });

  } catch (error) {
    console.error('    Error en login:', error);
    return res.status(500).json({ 
      detail: 'Error en el servidor' 
    });
  }
};

// ============================================
// OBTENER USUARIO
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
    return res.status(200).json({
      ...user,
      profile_image_url: buildFileUrl(req, user.profile_image_url)
    });
  } catch (error) {
    console.error('    Error obteniendo usuario:', error);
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

    const blobName = buildBlobName('profiles', file.originalname);
    const profilePath = await uploadBufferToBlob(file.buffer, blobName, file.mimetype);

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
const uploadFile = async (req, res) => {
  try {
    const { userId } = req.params;
    const file = req.file;

    if (!file) {
      return res.status(400).json({ 
        detail: 'No se envió ningún archivo' 
      });
    }

    // Verificar que el usuario existe
    const userResult = await db.query(
      'SELECT id FROM usuarios WHERE id = $1',
      [userId]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({ 
        detail: 'Usuario no encontrado' 
      });
    }

    const blobName = buildBlobName('files', file.originalname);
    const fileUrl = await uploadBufferToBlob(file.buffer, blobName, file.mimetype);

    const result = await db.query(
      `INSERT INTO archivos (usuario_id, nombre_archivo, tipo_archivo, ruta_archivo)
       VALUES ($1, $2, $3, $4)
       RETURNING id`,
      [userId, file.originalname, file.mimetype, fileUrl]
    );

    console.log(`     Archivo subido: ${file.originalname} para usuario ${userId}`);
    
    return res.status(200).json({
      message: "Archivo cargado",
      file_id: result.rows[0].id
    });

  } catch (error) {
    console.error('    Error subiendo archivo:', error);
    return res.status(500).json({ 
      detail: 'Error en el servidor' 
    });
  }
};

// ============================================
// LISTAR ARCHIVOS (igual que Python)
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

    // Construir URLs completas (como Python)
    const files = result.rows.map(file => ({
      ...file,
      url: buildFileUrl(req, file.ruta_archivo)
    }));

    return res.status(200).json(files);

  } catch (error) {
    console.error('    Error listando archivos:', error);
    return res.status(500).json({ 
      detail: 'Error en el servidor' 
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
      return res.status(404).json({ 
        detail: 'Archivo no encontrado' 
      });
    }

    const file = result.rows[0];

    if (!file.tipo_archivo.startsWith('text/')) {
      return res.status(400).json({ 
        detail: 'El archivo no es de tipo texto' 
      });
    }

    let content;

    if (String(file.ruta_archivo).startsWith('http://') || String(file.ruta_archivo).startsWith('https://')) {
      const blobName = getBlobNameFromUrl(file.ruta_archivo);
      const blobClient = containerClient.getBlobClient(blobName);
      const downloadResponse = await blobClient.download();
      const buffer = await streamToBuffer(downloadResponse.readableStreamBody);
      content = buffer.toString('utf-8');
    } else {
      const absolutePath = resolveStoredFilePath(file.ruta_archivo);
      content = await fs.readFile(absolutePath, 'utf-8');
    }

    return res.status(200).json({
      id: file.id,
      nombre: file.nombre_archivo,
      contenido: content,
      tipo: file.tipo_archivo
    });

  } catch (error) {
    console.error('    Error leyendo archivo:', error);
    return res.status(500).json({ 
      detail: 'Error al leer el archivo' 
    });
  }
};

// ============================================
// ELIMINAR ARCHIVO (igual que Python)
// ============================================
const deleteFile = async (req, res) => {
  try {
    const { fileId } = req.params;

    const result = await db.query(
      'SELECT id, ruta_archivo FROM archivos WHERE id = $1',
      [fileId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ detail: 'Archivo no encontrado' });
    }

    const file = result.rows[0];

    if (String(file.ruta_archivo).startsWith('http://') || String(file.ruta_archivo).startsWith('https://')) {
      try {
        const blobName = getBlobNameFromUrl(file.ruta_archivo);
        await containerClient.deleteBlob(blobName);
      } catch (error) {
        console.warn('No se pudo eliminar el blob, se continuará eliminando el registro en BD');
      }
    } else {
      const absolutePath = resolveStoredFilePath(file.ruta_archivo);
      if (absolutePath) {
        await fs.unlink(absolutePath).catch(() => {});
      }
    }

    await db.query('DELETE FROM archivos WHERE id = $1', [fileId]);

    return res.status(200).json({ message: 'Archivo eliminado' });
  } catch (error) {
    console.error('    Error eliminando archivo:', error);
    return res.status(500).json({ detail: 'Error en el servidor' });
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
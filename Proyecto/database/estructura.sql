-- 1. Tipos de datos personalizados
CREATE TYPE status_solicitud AS ENUM ('pendiente', 'aceptada', 'rechazada');

-- 2. Módulo de Usuarios
CREATE TABLE usuarios (
    usuario_id SERIAL PRIMARY KEY, -- Cambio a SERIAL (Integer)
    cognito_id VARCHAR(255) UNIQUE, 
    username VARCHAR(50) UNIQUE NOT NULL,
    nombre_completo VARCHAR(100) NOT NULL,
    correo VARCHAR(100) UNIQUE NOT NULL,
    dpi VARCHAR(20) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    foto_perfil_url TEXT NOT NULL,
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Módulo de Amistades (Cambio de UUID a INTEGER en las FK)
CREATE TABLE solicitudes_amistad (
    solicitud_id SERIAL PRIMARY KEY,
    emisor_id INTEGER REFERENCES usuarios(usuario_id) ON DELETE CASCADE, -- Ahora INTEGER
    receptor_id INTEGER REFERENCES usuarios(usuario_id) ON DELETE CASCADE, -- Ahora INTEGER
    estado status_solicitud DEFAULT 'pendiente',
    fecha_envio TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT no_auto_solicitud CHECK (emisor_id <> receptor_id)
);

CREATE TABLE amigos (
    usuario_id INTEGER REFERENCES usuarios(usuario_id) ON DELETE CASCADE, -- Ahora INTEGER
    amigo_id INTEGER REFERENCES usuarios(usuario_id) ON DELETE CASCADE,   -- Ahora INTEGER
    fecha_amistad TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (usuario_id, amigo_id)
);

-- 4. Módulo de Publicaciones
CREATE TABLE publicaciones (
    publicacion_id SERIAL PRIMARY KEY,
    usuario_id INTEGER REFERENCES usuarios(usuario_id) ON DELETE CASCADE, -- Ahora INTEGER
    imagen_url TEXT NOT NULL,
    descripcion TEXT,
    fecha_publicacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE etiquetas_publicacion (
    etiqueta_id SERIAL PRIMARY KEY,
    publicacion_id INTEGER REFERENCES publicaciones(publicacion_id) ON DELETE CASCADE,
    etiqueta VARCHAR(50) NOT NULL
);

-- 5. Módulo de Interacción (Comentarios y Chat)
CREATE TABLE comentarios (
    comentario_id SERIAL PRIMARY KEY,
    publicacion_id INTEGER REFERENCES publicaciones(publicacion_id) ON DELETE CASCADE,
    usuario_id INTEGER REFERENCES usuarios(usuario_id) ON DELETE CASCADE, -- Ahora INTEGER
    contenido TEXT NOT NULL,
    fecha_comentario TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE mensajes_chat (
    mensaje_id SERIAL PRIMARY KEY,
    emisor_id INTEGER REFERENCES usuarios(usuario_id) ON DELETE CASCADE, -- Ahora INTEGER
    receptor_id INTEGER REFERENCES usuarios(usuario_id) ON DELETE CASCADE, -- Ahora INTEGER
    contenido TEXT NOT NULL,
    leido BOOLEAN DEFAULT FALSE,
    fecha_envio TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
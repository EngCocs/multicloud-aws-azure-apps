-- 1. Crear extensión para UUID (opcional, pero recomendado para sistemas distribuidos)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Tabla de Usuarios
CREATE TABLE usuarios (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    profile_image_url TEXT,
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Tabla de Tareas
CREATE TABLE tareas (
    id SERIAL PRIMARY KEY,
    usuario_id INTEGER NOT NULL,
    titulo VARCHAR(150) NOT NULL,
    descripcion TEXT,
    completada BOOLEAN DEFAULT FALSE,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_usuario_tareas FOREIGN KEY (usuario_id) 
        REFERENCES usuarios(id) ON DELETE CASCADE
);

-- 4. Tabla de Archivos
CREATE TABLE archivos (
    id SERIAL PRIMARY KEY,
    usuario_id INTEGER NOT NULL,
    nombre_archivo TEXT NOT NULL,
    tipo_archivo VARCHAR(100) NOT NULL,
    ruta_archivo TEXT NOT NULL,
    fecha_carga TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_usuario_archivos FOREIGN KEY (usuario_id) 
        REFERENCES usuarios(id) ON DELETE CASCADE
);

-- 5. Índices para mejorar rendimiento en búsquedas comunes
CREATE INDEX idx_tareas_usuario ON tareas(usuario_id);
CREATE INDEX idx_archivos_usuario ON archivos(usuario_id);



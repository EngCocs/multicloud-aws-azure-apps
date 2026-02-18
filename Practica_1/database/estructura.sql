-- 1. Creación de la base de datos
CREATE DATABASE catalogo_cine;


/*
2. Tabla de Usuarios

Cumple con:
Correo único
Contraseña en MD5
Foto de perfil como URL
Edición de nombre y foto
*/
CREATE TABLE usuarios (
    id_usuario SERIAL PRIMARY KEY,
    correo VARCHAR(150) NOT NULL UNIQUE,
    nombre_completo VARCHAR(150) NOT NULL,
    password_md5 CHAR(32) NOT NULL,
    foto_perfil_url TEXT,
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);



/*
3. Tabla de Películas

Cumple con:
Galería / cartelera
Estado (Disponible / Próximo estreno)
Póster en S3 (URL)
Enlace a YouTube
*/
CREATE TABLE peliculas (
    id_pelicula SERIAL PRIMARY KEY,
    titulo VARCHAR(200) NOT NULL,
    director VARCHAR(150) NOT NULL,
    anio_estreno INT CHECK (anio_estreno >= 1888),
    poster_url TEXT NOT NULL,
    url_contenido TEXT NOT NULL,
    estado VARCHAR(20) NOT NULL CHECK (estado IN ('Disponible', 'Proximo estreno')),
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);



/*
4. Tabla Mi Lista de Reproducción

Relaciona:
Usuarios
Películas
Orden cronológico (más reciente primero)
*/
CREATE TABLE lista_reproduccion (
    id_lista SERIAL PRIMARY KEY,
    id_usuario INT NOT NULL,
    id_pelicula INT NOT NULL,
    fecha_agregado TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_usuario
        FOREIGN KEY (id_usuario)
        REFERENCES usuarios(id_usuario)
        ON DELETE CASCADE,

    CONSTRAINT fk_pelicula
        FOREIGN KEY (id_pelicula)
        REFERENCES peliculas(id_pelicula)
        ON DELETE CASCADE,

    CONSTRAINT usuario_pelicula_unica
        UNIQUE (id_usuario, id_pelicula)
);



/*
5. Índices recomendados (rendimiento)

Especialmente útiles para galerías grandes.
*/
CREATE INDEX idx_peliculas_estado ON peliculas(estado);
CREATE INDEX idx_lista_usuario_fecha 
ON lista_reproduccion(id_usuario, fecha_agregado DESC);







-- Extra, para agregar datos quemados de las peliculas
/*
Estados Disponible y Proximo estreno
URLs simuladas (S3 para pósters, YouTube para contenido)
*/
INSERT INTO peliculas (
    titulo,
    director,
    anio_estreno,
    poster_url,
    url_contenido,
    estado
) VALUES
(
    'Inception',
    'Christopher Nolan',
    2010,
    'https://practica1-images-g6.s3.us-east-2.amazonaws.com/Inception.png',
    'https://www.youtube.com/watch?v=YoHD9XEInc0',
    'Disponible'
),
(
    'Interstellar',
    'Christopher Nolan',
    2014,
    'https://practica1-images-g6.s3.us-east-2.amazonaws.com/Interstellar.jpg',
    'https://www.youtube.com/watch?v=zSWdZVtXT7E',
    'Disponible'
),
(
    'The Matrix',
    'Lana Wachowski & Lilly Wachowski',
    1999,
    'https://practica1-images-g6.s3.us-east-2.amazonaws.com/The+Matrix.jpg',
    'https://www.youtube.com/watch?v=vKQi3bBA1y8',
    'Disponible'
),
(
    'The Godfather',
    'Francis Ford Coppola',
    1972,
    'https://practica1-images-g6.s3.us-east-2.amazonaws.com/The+Godfather.jpg',
    'https://www.youtube.com/watch?v=sY1S34973zA',
    'Disponible'
),
(
    'Avatar 3',
    'James Cameron',
    2025,
    'https://practica1-images-g6.s3.us-east-2.amazonaws.com/Avatar+3.jpg',
    'https://www.youtube.com/watch?v=d9MyW72ELq0',
    'Proximo estreno'
),
(
    'Dune: Part Two',
    'Denis Villeneuve',
    2024,
    'https://practica1-images-g6.s3.us-east-2.amazonaws.com/Dune+Part+Two.jpg',
    'https://www.youtube.com/watch?v=Way9Dexny3w',
    'Disponible'
),
(
    'Oppenheimer',
    'Christopher Nolan',
    2023,
    'https://practica1-images-g6.s3.us-east-2.amazonaws.com/Oppenheimer.jpg',
    'https://www.youtube.com/watch?v=uYPbbksJxIg',
    'Disponible'
),
(
    'Joker',
    'Todd Phillips',
    2019,
    'https://practica1-images-g6.s3.us-east-2.amazonaws.com/Joker.jpg',
    'https://www.youtube.com/watch?v=zAGVQLHvwOY',
    'Disponible'
),
(
    'Gladiator 2',
    'Ridley Scott',
    2024,
    'https://practica1-images-g6.s3.us-east-2.amazonaws.com/Gladiator+2.jpg',
    'https://www.youtube.com/watch?v=Yt7h8m8yE6A',
    'Proximo estreno'
),
(
    'The Batman',
    'Matt Reeves',
    2022,
    'https://practica1-images-g6.s3.us-east-2.amazonaws.com/The+Batman.jpg',
    'https://www.youtube.com/watch?v=mqqft2x_Aa4',
    'Disponible'
);




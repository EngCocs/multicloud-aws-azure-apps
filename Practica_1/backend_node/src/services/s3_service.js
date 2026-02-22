// backend_node/src/services/s3_service.js
const { PutObjectCommand, DeleteObjectCommand, GetObjectCommand } = require('@aws-sdk/client-s3');
const { s3Client, BUCKET_NAME, FOLDERS, getPublicUrl } = require('../config/s3');
const path = require('path');

/**
  Sube una imagen de perfil a S3
  @param {Object} file 
  @param {string} userId 
  @returns {Promise<string>} URL publica de la imagen
 */
const uploadProfileImage = async (file, userId = null) => {
    try {
        // Generar nombre unico para el archivo
        const timestamp = Date.now();
        const randomString = Math.random().toString(36).substring(2, 15);
        const extension = path.extname(file.originalname) || '.jpg';
        const fileName = userId 
            ? `perfil_${userId}_${timestamp}${extension}`
            : `perfil_${timestamp}_${randomString}${extension}`;
        
        // Key completo en S3 
        const key = `${FOLDERS.FOTOS_PERFIL}/${fileName}`;

        // Comando para subir a S3
        const uploadParams = {
            Bucket: BUCKET_NAME,
            Key: key,
            Body: file.buffer,
            ContentType: file.mimetype,
            
        };

        const command = new PutObjectCommand(uploadParams);
        await s3Client.send(command);

        // Retornar la URL publica
        const publicUrl = getPublicUrl(key);
        console.log(' Imagen subida a S3:', publicUrl);
        
        return publicUrl;
    } catch (error) {
        console.error(' Error subiendo imagen a S3:', error);
        throw new Error(`Error al subir imagen: ${error.message}`);
    }
};

/**
  Sube una imagen de pelicula a S3
  @param {Object} file 
  @param {string} movieId 
  @returns {Promise<string>} URL publica de la imagen
 */
const uploadMovieImage = async (file, movieId = null) => {
    try {
        const timestamp = Date.now();
        const randomString = Math.random().toString(36).substring(2, 15);
        const extension = path.extname(file.originalname) || '.jpg';
        const fileName = movieId 
            ? `pelicula_${movieId}_${timestamp}${extension}`
            : `pelicula_${timestamp}_${randomString}${extension}`;
        
        const key = `${FOLDERS.FOTOS_PELICULAS}/${fileName}`;

        const uploadParams = {
            Bucket: BUCKET_NAME,
            Key: key,
            Body: file.buffer,
            ContentType: file.mimetype
        };

        const command = new PutObjectCommand(uploadParams);
        await s3Client.send(command);

        const publicUrl = getPublicUrl(key);
        console.log(' Imagen de pelicula subida a S3:', publicUrl);
        
        return publicUrl;
    } catch (error) {
        console.error(' Error subiendo imagen de pelicula a S3:', error);
        throw new Error(`Error al subir imagen de pelicula: ${error.message}`);
    }
};

/**
  Elimina una imagen de S3
  @param {string} imageUrl - URL completa de la imagen
  @returns {Promise<boolean>}
 */
const deleteImage = async (imageUrl) => {
    try {
        // Extraer el key de la URL
        const url = new URL(imageUrl);
        const key = url.pathname.substring(1); 

        const deleteParams = {
            Bucket: BUCKET_NAME,
            Key: key
        };

        const command = new DeleteObjectCommand(deleteParams);
        await s3Client.send(command);

        console.log(' Imagen eliminada de S3:', key);
        return true;
    } catch (error) {
        console.error(' Error eliminando imagen de S3:', error);
        return false;
    }
};

module.exports = {
    uploadProfileImage,
    uploadMovieImage,
    deleteImage
};

// backend_node/src/config/s3.js
const { S3Client } = require('@aws-sdk/client-s3');
require('dotenv').config();

// Nombre del bucket
const BUCKET_NAME = process.env.S3_BUCKET_NAME || 'practica1-images-g6';

// Carpetas dentro del bucket
const FOLDERS = {
    FOTOS_PERFIL: 'Fotos_Perfil',
    FOTOS_PELICULAS: 'Fotos_Peliculas'
};

// Region del bucket
const REGION = process.env.AWS_REGION || 'us-east-2';

// Configuracion del cliente S3
const s3Client = new S3Client({
    region: REGION,
    credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
    }
});

/**
  Genera la URL publica de un objeto en S3
  @param {string} key 
  @returns {string} URL publica
 */
const getPublicUrl = (key) => {
    return `https://${BUCKET_NAME}.s3.${REGION}.amazonaws.com/${key}`;
};

module.exports = {
    s3Client,
    BUCKET_NAME,
    FOLDERS,
    REGION,
    getPublicUrl
};

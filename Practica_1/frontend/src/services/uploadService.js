// frontend/src/services/uploadService.js
import API from './api';

// Por ahora, como no tienes un endpoint específico para subir fotos,
// simularemos la subida o prepararemos la imagen para enviarla en el registro
// frontend/src/services/uploadService.js
const uploadService = {
  // Preparar archivo para subida (simulado)
  preparePhoto: async (file) => {  // <-- Asegúrate de que esta función existe
    try {
      if (!file) {
        throw new Error('No se proporcionó ningún archivo');
      }

      if (!file.type.startsWith('image/')) {
        throw new Error('El archivo debe ser una imagen');
      }

      if (file.size > 5 * 1024 * 1024) {
        throw new Error('La imagen no debe superar los 5MB');
      }

      console.log('📸 Foto seleccionada:', {
        nombre: file.name,
        tipo: file.type,
        tamaño: `${(file.size / 1024).toFixed(2)}KB`
      });
      
      // Por ahora retornamos null porque no tenemos S3
      return null;
      
    } catch (error) {
      console.error('Error preparando foto:', error);
      throw error;
    }
  },

  // Convertir archivo a base64 para vista previa
  fileToBase64: (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
    });
  },

  // Función adicional para validar foto (puedes usarla si quieres)
  validatePhoto: (file) => {
    if (!file) {
      throw new Error('No se proporcionó ningún archivo');
    }

    if (!file.type.startsWith('image/')) {
      throw new Error('El archivo debe ser una imagen');
    }

    if (file.size > 5 * 1024 * 1024) {
      throw new Error('La imagen no debe superar los 5MB');
    }

    return true;
  }
};

export default uploadService;
// src/services/upload.service.ts

// URL de tu API Gateway en AWS
const AWS_API_GATEWAY_URL = 'https://wx2fyad0md.execute-api.us-east-1.amazonaws.com/prod/procesar';

class UploadService {
  /**
   * Sube una imagen a AWS S3 a través de API Gateway + Lambda
   * @param file - Archivo de imagen
   * @param tipo - 'perfil' o 'publicacion'
   * @returns URL pública de la imagen en S3
   */
  async subirImagen(file: File, tipo: 'perfil' | 'publicacion' = 'perfil'): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onloadend = async () => {
        try {
          // Obtener solo el base64 (sin el prefijo "data:image/jpeg;base64,")
          const base64String = (reader.result as string).split(',')[1];
          
          if (!base64String) {
            throw new Error('No se pudo convertir la imagen a base64');
          }
          
          console.log(`Subiendo imagen a AWS (${tipo}):`, file.name);
          
          // Llamar a API Gateway
          const response = await fetch(AWS_API_GATEWAY_URL, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              imagen: base64String,
              tipo: tipo,
              nombre: file.name,
              content_type: file.type
            }),
          });
          
          if (!response.ok) {
            const errorText = await response.text();
            console.error('Error response:', errorText);
            throw new Error(`Error al subir imagen a AWS: ${response.status}`);
          }
          
          const data = await response.json();
          console.log('Respuesta de AWS:', data);
          
          // La Lambda debe devolver la URL pública de S3
          if (data.url) {
            resolve(data.url);
          } else if (data.mensaje && data.key) {
            // Construir URL si solo viene la key
            const bucketUrl = 'https://semii1proyecto-g61s.s3.amazonaws.com';
            resolve(`${bucketUrl}/${data.key}`);
          } else {
            throw new Error('La respuesta de AWS no contiene la URL de la imagen');
          }
          
        } catch (error) {
          console.error('Error subiendo imagen a AWS:', error);
          reject(error);
        }
      };
      
      reader.onerror = () => {
        reject(new Error('Error al leer el archivo'));
      };
      
      reader.readAsDataURL(file);
    });
  }
}

export const uploadService = new UploadService();
export default uploadService;
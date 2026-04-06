// src/services/registro.adapter.ts
import { authService } from './auth.service';
import type { RegistroData } from './auth.service';
import { uploadService } from './upload.service';

export interface RegistroFormData {
  nombre: string;
  email: string;
  dpi: string;
  password: string;
  foto?: File;
}

class RegistroAdapter {
  /**
   * Genera un username a partir del nombre y email
   */
  private generateUsername(nombre: string, email: string): string {
    const base = nombre.toLowerCase().replace(/\s+/g, '');
    const emailPrefix = email.split('@')[0];
    const random = Math.random().toString(36).substring(2, 6);
    return `${base}_${emailPrefix}_${random}`;
  }

  /**
   * Genera un cognito_id temporal (en producción vendría de AWS Cognito)
   */
  private generateCognitoId(): string {
    return `cognito_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
  }

  /**
   * Convierte los datos del formulario al formato que espera el backend
   * y maneja la subida de la foto
   */
  async adaptAndRegister(formData: RegistroFormData): Promise<{ message: string }> {
    try {
      // 1. Subir la foto (si existe)
      let fotoUrl = '';
      if (formData.foto) {
        try {
          // Intenta subir la foto al servidor
          const uploadResult = await uploadService.uploadPhoto(formData.foto);
          fotoUrl = uploadResult.url;
        } catch (uploadError) {
          console.warn('Error subiendo foto, usando URL local temporal:', uploadError);
          // Fallback: crear URL local temporal
          fotoUrl = uploadService.getPlaceholderUrl(formData.foto);
        }
      }

      // 2. Preparar datos para el backend
      const username = this.generateUsername(formData.nombre, formData.email);
      const cognitoId = this.generateCognitoId();

      const backendData: RegistroData = {
        nombre_completo: formData.nombre,
        correo: formData.email,
        dpi: formData.dpi,
        username: username,
        cognito_id: cognitoId,
        password_hash: formData.password,
        foto_perfil_url: fotoUrl,
      };

      console.log('Enviando al backend:', {
        ...backendData,
        password_hash: '***'
      });

      // 3. Registrar en el backend
      const result = await authService.register(backendData);
      
      // 4. Guardar información útil en localStorage
      localStorage.setItem('user_username', username);
      localStorage.setItem('user_cognito_id', cognitoId);
      
      return result;
    } catch (error) {
      console.error('Error en adaptador de registro:', error);
      throw error;
    }
  }
}

export const registroAdapter = new RegistroAdapter();
export default registroAdapter;
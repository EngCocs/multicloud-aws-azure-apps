// src/services/registro.adapter.ts
import { authService } from './auth.service';
import type { RegistroData } from './auth.service';
import type { RegistroResponse } from './auth.service';
import uploadService from './upload.service';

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

  private fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        const base64 = result?.split(',')[1];
        if (!base64) {
          reject(new Error('No se pudo convertir imagen a base64'));
          return;
        }
        resolve(base64);
      };
      reader.onerror = () => reject(new Error('Error al leer archivo de imagen'));
      reader.readAsDataURL(file);
    });
  }

  /**
   * Convierte los datos del formulario al formato que espera el backend
   * y maneja la subida de la foto
   */
  async adaptAndRegister(formData: RegistroFormData): Promise<RegistroResponse> {
    try {
      // 1. Subir la foto a AWS (si existe)
      let fotoUrl = '';
      let fotoPerfilBase64: string | undefined;
      if (formData.foto) {
        try {
          // Usar subirImagen con tipo 'perfil'
          fotoPerfilBase64 = await this.fileToBase64(formData.foto);
          fotoUrl = await uploadService.subirImagen(formData.foto, 'perfil');
          console.log('Foto de perfil subida a AWS:', fotoUrl);
        } catch (uploadError) {
          console.error('Error subiendo foto a AWS:', uploadError);
          // Fallback: usar placeholder
          fotoUrl = 'https://semii1proyecto-g61s.s3.amazonaws.com/Fotos_Perfil/default-avatar.jpg';
        }
      } else {
        // Foto por defecto
        fotoUrl = 'https://semii1proyecto-g61s.s3.amazonaws.com/Fotos_Perfil/default-avatar.jpg';
      }

      // 2. Preparar datos para el backend
      const username = this.generateUsername(formData.nombre, formData.email);

      const backendData: RegistroData = {
        nombre_completo: formData.nombre,
        correo: formData.email,
        dpi: formData.dpi,
        username: username,
        password_hash: formData.password,
        foto_perfil_url: fotoUrl,
        foto_perfil_base64: fotoPerfilBase64,
      };

      console.log('Enviando al backend:', {
        ...backendData,
        password_hash: '***'
      });

      // 3. Registrar en el backend
      const result = await authService.register(backendData);
      
      
      localStorage.setItem('user_username', username);
      if (result.cognito_id) {
        localStorage.setItem('user_cognito_id', result.cognito_id);
      }
      
      return result;
    } catch (error) {
      console.error('Error en adaptador de registro:', error);
      throw error;
    }
  }
}

export const registroAdapter = new RegistroAdapter();
export default registroAdapter;
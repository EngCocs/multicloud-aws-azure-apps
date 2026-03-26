
// constante para el manejo del backend hacia donde va dirigido y que espera para responder
// 'PYTHON' → http://localhost:8001
// 'NODE'   → http://localhost:3000
const MODO = 'NODE'; // Í

const CONFIG = {
  NODE: {
    url: 'http://practica2grupo6-1892897611.us-east-2.elb.amazonaws.com',
    nombre: 'node'
  },
  PYTHON: {
    url: 'http://localhost:8000',
    nombre: 'python'
  }
};

// Seleccionar configuración
const configuracion = CONFIG[MODO] || CONFIG.PYTHON;
const API_BASE_URL = configuracion.url;
const BACKEND_TYPE = configuracion.nombre;

console.log(` Conectando a backend ${BACKEND_TYPE} en:`, API_BASE_URL);
console.log(` Para cambiar de backend, edita la variable MODO en client.ts`);

class ApiClient {
  private baseUrl: string;
  private backendType: string;

  constructor() {
    this.baseUrl = API_BASE_URL;
    this.backendType = BACKEND_TYPE;
    console.log(` Cliente API inicializado para backend: ${this.backendType}`);
  }

  async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    console.log(`📡 [${this.backendType}] ${options.method || 'GET'} ${url}`);
    
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...options.headers as Record<string, string>,
    };

    const config: RequestInit = {
      ...options,
      headers,
    };

    try {
      const response = await fetch(url, config);
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        // Manejar diferentes formatos de error según el backend
        let errorMessage = `Error ${response.status}: ${response.statusText}`;
        
        if (this.backendType === 'python') {
          errorMessage = errorData.detail || errorMessage;
        } else {
          errorMessage = errorData.message || errorMessage;
        }
        
        throw new Error(errorMessage);
      }

      if (response.status === 204 || response.headers.get('content-length') === '0') {
        return {} as T;
      }

      const data = await response.json();
      console.log(`  [${this.backendType}] Respuesta:`, data);
      return data;
    } catch (error) {
      console.error(`   [${this.backendType}] Error:`, error);
      
      if (error instanceof TypeError && error.message === 'Failed to fetch') {
        throw new Error(`Error de conexión con el backend ${this.backendType} en ${this.baseUrl}. ¿El servidor está corriendo?`);
      }
      
      throw error;
    }
  }

  get<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: 'GET' });
  }

  post<T>(endpoint: string, data?: any, options: RequestInit = {}): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  put<T>(endpoint: string, data?: any, options: RequestInit = {}): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  // NUEVO: Método PATCH
  patch<T>(endpoint: string, data?: any, options: RequestInit = {}): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      method: 'PATCH',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  delete<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: 'DELETE' });
  }

  async uploadFile<T>(
    endpoint: string,
    file: File,
    onProgress?: (progress: number) => void
  ): Promise<T> {
    return new Promise((resolve, reject) => {
      const formData = new FormData();
      formData.append('file', file);

      const xhr = new XMLHttpRequest();
      
      xhr.upload.addEventListener('progress', (event) => {
        if (event.lengthComputable && onProgress) {
          const progress = (event.loaded / event.total) * 100;
          onProgress(progress);
        }
      });

      xhr.addEventListener('load', () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            const response = JSON.parse(xhr.responseText);
            console.log(`  [${this.backendType}] Archivo subido:`, response);
            resolve(response);
          } catch {
            resolve({} as T);
          }
        } else {
          try {
            const error = JSON.parse(xhr.responseText);
            let errorMessage = 'Error uploading file';
            
            if (this.backendType === 'python') {
              errorMessage = error.detail || errorMessage;
            } else {
              errorMessage = error.message || errorMessage;
            }
            
            reject(new Error(errorMessage));
          } catch {
            reject(new Error(`Error ${xhr.status}: ${xhr.statusText}`));
          }
        }
      });

      xhr.addEventListener('error', () => {
        reject(new Error(`Error de conexión con el backend ${this.backendType} en ${this.baseUrl}`));
      });

      xhr.addEventListener('timeout', () => {
        reject(new Error('La solicitud excedió el tiempo de espera'));
      });

      xhr.open('POST', `${this.baseUrl}${endpoint}`);
      xhr.send(formData);
    });
  }

  // Método para obtener el contenido de un archivo de texto
  async getFileContent(fileId: number): Promise<any> {
    return this.get<any>(`/file-content/${fileId}`);
  }

  // Método para obtener información del backend actual
  getBackendInfo() {
    return {
      type: this.backendType,
      url: this.baseUrl
    };
  }
}

export const apiClient = new ApiClient();
export default apiClient;
// services/api/endpoints/tasks.ts
import { apiClient } from '../client';

export interface Task {
  id: number;
  usuario_id: number;
  titulo: string;
  descripcion?: string;
  completada: boolean;
  fecha_creacion?: string;
}

export interface CreateTaskData {
  usuario_id: number;
  titulo: string;
  descripcion?: string;
}

export interface UpdateTaskData {
  titulo?: string;
  descripcion?: string;
  completada?: boolean;
}

export const tasksApi = {
  // Obtener todas las tareas de un usuario
  listByUser: (userId: number) => 
    apiClient.get<Task[]>(`/tasks/${userId}`),

  // Crear una nueva tarea
  create: (task: CreateTaskData) => 
    apiClient.post<Task>('/tasks', task),

  // Actualizar una tarea existente
  update: (taskId: number, task: UpdateTaskData) => 
    apiClient.put<{ message: string }>(`/tasks/${taskId}`, task),

  // Completar tarea (endpoint específico de Node)
  complete: (taskId: number, completada: boolean) => 
    apiClient.patch<{ message: string }>(`/tasks/${taskId}/complete`, { completada }),

  // Eliminar una tarea
  delete: (taskId: number) => 
    apiClient.delete<{ message: string }>(`/tasks/${taskId}`),
};
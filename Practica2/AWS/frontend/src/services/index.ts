// services/index.ts
export { apiClient } from './api/client';
export { authApi } from './api/endpoints/auth';
export { tasksApi } from './api/endpoints/tasks';
export { filesApi } from './api/endpoints/files';

// Tipos
export type { RegisterData, LoginData, AuthResponse } from './api/endpoints/auth';
export type { Task, CreateTaskData, UpdateTaskData } from './api/endpoints/tasks';
export type { FileMetadata, UploadResponse } from './api/endpoints/files';
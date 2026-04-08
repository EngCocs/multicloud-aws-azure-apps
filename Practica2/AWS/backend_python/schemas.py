from pydantic import BaseModel, EmailStr
from typing import Optional
from uuid import UUID
from datetime import datetime

# Esquemas de Usuario
class UserCreate(BaseModel):
    username: str
    email: EmailStr
    password: str
    profile_image_url: Optional[str] = None # Nuevo campo

class LoginData(BaseModel):
    username: str
    password: str

# Esquemas de Tareas
class TaskCreate(BaseModel):
    usuario_id: int
    titulo: str
    descripcion: Optional[str] = None

class TaskUpdate(BaseModel):
    titulo: Optional[str] = None
    descripcion: Optional[str] = None
    completada: Optional[bool] = None

# Esquema para registrar archivo subido a AWS
class RegisterFileAWS(BaseModel):
    nombre_archivo: str
    tipo_archivo: str
    url: str
    fecha_carga: Optional[datetime] = None
from pydantic import BaseModel, EmailStr
from typing import Optional
from uuid import UUID
from datetime import datetime

# Esquemas de Usuario
class UserCreate(BaseModel):
    username: str
    email: EmailStr
    password: str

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
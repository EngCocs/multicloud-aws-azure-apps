from sqlalchemy import Column, String, Integer, Boolean, ForeignKey, DateTime, Text
from sqlalchemy.sql import func
from database import Base

class User(Base):
    __tablename__ = "usuarios"
    
    id = Column(Integer, primary_key=True, autoincrement=True)
    username = Column(String(50), unique=True, nullable=False, index=True)
    email = Column(String(100), unique=True, nullable=False, index=True)
    password_hash = Column(String(200), nullable=False)
    profile_image_url = Column(String(500), nullable=True)
    fecha_registro = Column(DateTime, server_default=func.now())

class Task(Base):
    __tablename__ = "tareas"
    
    id = Column(Integer, primary_key=True, index=True)
    usuario_id = Column(Integer, ForeignKey("usuarios.id", ondelete="CASCADE"), nullable=False)
    titulo = Column(String(150), nullable=False)
    descripcion = Column(Text)
    completada = Column(Boolean, default=False)
    fecha_creacion = Column(DateTime, server_default=func.now())

class File(Base):
    __tablename__ = "archivos"
    
    id = Column(Integer, primary_key=True, index=True)
    usuario_id = Column(Integer, ForeignKey("usuarios.id", ondelete="CASCADE"), nullable=False)
    nombre_archivo = Column(String(255), nullable=False)
    tipo_archivo = Column(String(100), nullable=False)
    ruta_archivo = Column(String(500), nullable=False)
    fecha_carga = Column(DateTime, server_default=func.now())  # Cambiado a fecha_carga
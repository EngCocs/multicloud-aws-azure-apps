from fastapi import FastAPI, Depends, HTTPException, UploadFile, File as FastFile
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
import os
import uuid
import uvicorn
from urllib.parse import urlparse
from dotenv import load_dotenv
from azure.storage.blob import BlobServiceClient, ContentSettings
import models
import schemas
import auth
import database

load_dotenv()

app = FastAPI()

# ============================================
# CONFIGURACIÓN DE ARCHIVOS ESTÁTICOS
# ============================================
BLOB_CONNECTION_STRING = os.getenv("AZURE_STORAGE_CONNECTION_STRING")
BLOB_CONTAINER_NAME = (os.getenv("AZURE_STORAGE_CONTAINER") or "").strip().lower()

if not BLOB_CONNECTION_STRING or not BLOB_CONTAINER_NAME:
    raise RuntimeError("Faltan variables de entorno: AZURE_STORAGE_CONNECTION_STRING y AZURE_STORAGE_CONTAINER")

blob_service_client = BlobServiceClient.from_connection_string(BLOB_CONNECTION_STRING)
container_client = blob_service_client.get_container_client(BLOB_CONTAINER_NAME)

try:
    container_client.create_container()
except Exception:
    pass


def build_blob_name(prefix: str, original_filename: str) -> str:
    file_extension = os.path.splitext(original_filename)[1]
    return f"{prefix}/{uuid.uuid4()}{file_extension}"


def upload_to_blob(file_obj, blob_name: str, content_type: str) -> str:
    blob_client = container_client.get_blob_client(blob_name)
    content_settings = ContentSettings(content_type=content_type or "application/octet-stream")
    blob_client.upload_blob(file_obj, overwrite=True, content_settings=content_settings)
    return blob_client.url


def get_blob_name_from_url(blob_url: str) -> str:
    parsed_url = urlparse(blob_url)
    path_parts = parsed_url.path.lstrip("/").split("/", 1)
    if len(path_parts) != 2:
        raise HTTPException(status_code=400, detail="URL de blob inválida")
    return path_parts[1]

# ============================================
# CONFIGURACIÓN DE CORS
# ============================================
origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:5174",
    "http://127.0.0.1:5174",
    "http://localhost:5175",
    "http://127.0.0.1:5175",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost:8000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization", "Accept", "Origin", "X-Requested-With"],
)

# ============================================
# RUTAS DE PRUEBA
# ============================================
@app.get("/")
def root():
    return {"message": "API de TaskFlow + CloudDrive funcionando correctamente"}

@app.options("/{full_path:path}")
async def options_route(full_path: str):
    """Manejar explícitamente las peticiones OPTIONS para CORS"""
    return {}

# ============================================
# REGISTRO Y LOGIN
# ============================================

@app.get("/user/{user_id}")
def get_user(user_id: int, db: Session = Depends(database.get_db)):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    
    profile_url = user.profile_image_url
    
    return {
        "id": user.id,
        "username": user.username,
        "email": user.email,
        "profile_image_url": profile_url,
        "fecha_registro": user.fecha_registro
    }

@app.post("/register")
def register(user_data: schemas.UserCreate, db: Session = Depends(database.get_db)):
    print("[DEBUG] user_data:", user_data)

    # Verificar si el usuario ya existe
    db_user = db.query(models.User).filter(models.User.username == user_data.username).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Username ya registrado")
    
    db_email = db.query(models.User).filter(models.User.email == user_data.email).first()
    if db_email:
        raise HTTPException(status_code=400, detail="Email ya registrado")

    hashed_pwd = auth.get_password_hash(user_data.password)
    
    # Crear nuevo usuario (la imagen se subirá después del registro)
    new_user = models.User(
        username=user_data.username,
        email=user_data.email,
        password_hash=hashed_pwd,
        profile_image_url=None  # Inicialmente sin imagen
    )
    
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    print(f"✅ Usuario registrado con ID: {new_user.id}")
    
    return {
        "message": "Usuario creado con éxito",
        "user_id": new_user.id,
        "username": new_user.username
    }
@app.post("/login")
def login(data: schemas.LoginData, db: Session = Depends(database.get_db)):
    user = db.query(models.User).filter(models.User.username == data.username).first()
    if not user or not auth.verify_password(data.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Credenciales incorrectas")
    
    print(f"  Login exitoso para usuario: {user.username} (ID: {user.id})")
    return {"message": "Login exitoso", "user_id": user.id}

# ============================================
# SECCIÓN DE TAREAS
# ============================================

@app.post("/tasks")
def create_task(task: schemas.TaskCreate, db: Session = Depends(database.get_db)):
    # Verificar que el usuario existe
    user = db.query(models.User).filter(models.User.id == task.usuario_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    
    new_task = models.Task(**task.dict())
    db.add(new_task)
    db.commit()
    db.refresh(new_task)
    
    print(f"  Tarea creada para usuario {task.usuario_id}: {task.titulo}")
    return new_task

@app.get("/tasks/{user_id}")
def list_tasks(user_id: int, db: Session = Depends(database.get_db)):
    tasks = db.query(models.Task).filter(models.Task.usuario_id == user_id).all()
    return tasks

@app.put("/tasks/{task_id}")
def update_task(task_id: int, task_update: schemas.TaskUpdate, db: Session = Depends(database.get_db)):
    db_task = db.query(models.Task).filter(models.Task.id == task_id).first()
    if not db_task:
        raise HTTPException(status_code=404, detail="Tarea no encontrada")
    
    for key, value in task_update.dict(exclude_unset=True).items():
        setattr(db_task, key, value)
    
    db.commit()
    print(f"  Tarea {task_id} actualizada")
    return {"message": "Tarea actualizada"}

@app.delete("/tasks/{task_id}")
def delete_task(task_id: int, db: Session = Depends(database.get_db)):
    db_task = db.query(models.Task).filter(models.Task.id == task_id).first()
    if not db_task:
        raise HTTPException(status_code=404, detail="Tarea no encontrada")
    
    db.delete(db_task)
    db.commit()
    print(f"  Tarea {task_id} eliminada")
    return {"message": "Tarea eliminada"}

# ============================================
# SECCIÓN DE ARCHIVOS
# ============================================

@app.post("/upload/{user_id}")
async def upload_file(user_id: int, file: UploadFile = FastFile(...), db: Session = Depends(database.get_db)):
    # Verificar que el usuario existe
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    
    # Subir archivo a Azure Blob
    blob_name = build_blob_name("files", file.filename)
    file_url = upload_to_blob(file.file, blob_name, file.content_type)
    
    # Guardar referencia en BD (guardar ruta relativa para acceso web)
    new_file = models.File(
        usuario_id=user_id,
        nombre_archivo=file.filename,
        tipo_archivo=file.content_type,
        ruta_archivo=file_url
    )
    db.add(new_file)
    db.commit()
    db.refresh(new_file)
    
    print(f"  Archivo subido: {file.filename} para usuario {user_id}")
    return {"message": "Archivo cargado", "file_id": new_file.id}

@app.get("/files/{user_id}")
def list_files(user_id: int, db: Session = Depends(database.get_db)):
    files = db.query(models.File).filter(models.File.usuario_id == user_id).all()
    
    # Construir URLs completas para los archivos
    result = []
    for file in files:
        file_dict = {
            "id": file.id,
            "usuario_id": file.usuario_id,
            "nombre_archivo": file.nombre_archivo,
            "tipo_archivo": file.tipo_archivo,
            "ruta_archivo": file.ruta_archivo,
            "fecha_carga": file.fecha_carga.isoformat() if file.fecha_carga else None,  # Usar fecha_carga
            "url": file.ruta_archivo
        }
        result.append(file_dict)
    
    print(f" Enviando {len(result)} archivos para usuario {user_id}")
    return result


@app.post("/upload-profile-image/{user_id}")
async def upload_profile_image(user_id: int, file: UploadFile = FastFile(...), db: Session = Depends(database.get_db)):
    # Verificar que el usuario existe
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    
    # Validar que es una imagen
    if not file.content_type.startswith('image/'):
        raise HTTPException(status_code=400, detail="El archivo debe ser una imagen")
    
    # Actualizar URL en la base de datos
    blob_name = build_blob_name("profiles", file.filename)
    profile_url = upload_to_blob(file.file, blob_name, file.content_type)
    user.profile_image_url = profile_url
    db.commit()
    
    print(f"   Imagen de perfil actualizada para usuario {user_id}: {profile_url}")
    
    return {
        "message": "Imagen de perfil actualizada",
        "profile_image_url": profile_url,
        "full_url": profile_url
    }
@app.get("/file-content/{file_id}")
def get_file_content(file_id: int, db: Session = Depends(database.get_db)):
    """Endpoint para obtener el contenido de un archivo de texto"""
    # Buscar el archivo en la BD
    db_file = db.query(models.File).filter(models.File.id == file_id).first()
    if not db_file:
        raise HTTPException(status_code=404, detail="Archivo no encontrado")
    
    # Verificar que es un archivo de texto
    if not db_file.tipo_archivo.startswith('text/'):
        raise HTTPException(status_code=400, detail="El archivo no es de tipo texto")
    
    try:
        blob_name = get_blob_name_from_url(db_file.ruta_archivo)
        blob_client = container_client.get_blob_client(blob_name)
        blob_data = blob_client.download_blob().readall()
        content = blob_data.decode('utf-8')
        
        return {
            "id": db_file.id,
            "nombre": db_file.nombre_archivo,
            "contenido": content,
            "tipo": db_file.tipo_archivo
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error al leer el archivo: {str(e)}")

@app.delete("/files/{file_id}")
def delete_file(file_id: int, db: Session = Depends(database.get_db)):
    db_file = db.query(models.File).filter(models.File.id == file_id).first()
    if not db_file:
        raise HTTPException(status_code=404, detail="Archivo no encontrado")
    
    # Eliminar blob en Azure
    try:
        blob_name = get_blob_name_from_url(db_file.ruta_archivo)
        container_client.delete_blob(blob_name)
    except Exception:
        pass
    
    # Eliminar registro de BD
    db.delete(db_file)
    db.commit()
    
    print(f"  Archivo {file_id} eliminado")
    return {"message": "Archivo eliminado"}

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
import requests # Agrega este import al inicio
from fastapi import FastAPI, Depends, HTTPException, UploadFile, File as FastFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session
from . import models, schemas

import shutil
import os
import uuid
import uvicorn
import models
import schemas
import auth
import database





app = FastAPI()

# ============================================
# CONFIGURACIÓN DE ARCHIVOS ESTÁTICOS
# ============================================
UPLOAD_DIR = "uploads"

# Crear directorio de uploads si no existe
os.makedirs(UPLOAD_DIR, exist_ok=True)

# Servir archivos estáticos desde la carpeta uploads
app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")

# ============================================
# CONFIGURACIÓN DE CORS
# ============================================
origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost:8000",
    "http://practica2semi1a1s2026paginawebg6.s3-website.us-east-2.amazonaws.com",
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
    
    # Construir URL completa de la imagen
    url = user.profile_image_url
    # Lógica inteligente: Si no empieza con http, es local. Si empieza con http, es S3.
    if url and not url.startswith("http"):
        url = f"http://localhost:8000/{url}"
    
    return {
        "id": user.id,
        "username": user.username,
        "email": user.email,
        "profile_image_url": url,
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
        profile_image_url=user_data.profile_image_url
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

@app.post("/register-file/{user_id}")
async def upload_file(user_id: int, data: schemas.RegisterFileAWS, db: Session = Depends(database.get_db)):
    # 1. Verificar que el usuario existe
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    
    # 2. Guardar referencia en BD (usando la URL de AWS que viene en 'data')
    new_file = models.File(
        usuario_id=user_id,
        nombre_archivo=data.nombre_archivo,
        tipo_archivo=data.tipo_archivo,
        ruta_archivo=data.url,  # Guardamos el link de S3 en la columna de ruta
        fecha_carga=data.fecha_carga or datetime.utcnow()
    )
    
    try:
        db.add(new_file)
        db.commit()
        db.refresh(new_file)
        
        print(f"✅ Archivo registrado en Python: {data.nombre_archivo} para usuario {user_id}")
        
        return {
            "message": "Archivo registrado exitosamente", 
            "file_id": new_file.id,
            "url": data.url
        }
    except Exception as e:
        db.rollback()
        print(f"❌ Error al registrar en BD: {str(e)}")
        raise HTTPException(status_code=500, detail="Error al guardar en la base de datos")

@app.get("/files/{user_id}")
def list_files(user_id: int, db: Session = Depends(database.get_db)):
    files = db.query(models.File).filter(models.File.usuario_id == user_id).all()
    
    # Construir URLs completas para los archivos
    result = []
    base_url = "http://localhost:8000"
    
    for file in files:
        file_dict = {
            "id": file.id,
            "usuario_id": file.usuario_id,
            "nombre_archivo": file.nombre_archivo,
            "tipo_archivo": file.tipo_archivo,
            "ruta_archivo": file.ruta_archivo,
            "fecha_carga": file.fecha_carga.isoformat() if file.fecha_carga else None,  # Usar fecha_carga
            "url": f"{base_url}/{file.ruta_archivo}"  # URL completa para acceso
        }
        result.append(file_dict)
    
    print(f" Enviando {len(result)} archivos para usuario {user_id}")
    return result


@app.post("/upload-profile-image/{user_id}")
def upload_profile_image(user_id: int, data: dict, db: Session = Depends(database.get_db)):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    # Espera un JSON: { "url": "https://..." }
    url = data.get("url")
    if not url:
        raise HTTPException(status_code=400, detail="No se proporcionó la URL de la imagen")
    user.profile_image_url = url
    db.commit()
    print(f"   Imagen de perfil actualizada para usuario {user_id}: {url}")
    return {
        "message": "Imagen de perfil actualizada",
        "profile_image_url": url
    }



# Aca se obtiene el contenido de un archivo
@app.get("/file-content/{file_id}")
def get_file_content(file_id: int, db: Session = Depends(database.get_db)):
    """Endpoint para obtener el contenido de un archivo de texto desde S3 o local"""
    
    db_file = db.query(models.File).filter(models.File.id == file_id).first()
    if not db_file:
        raise HTTPException(status_code=404, detail="Archivo no encontrado")
    
    # 1. Usar la URL de S3 si existe, de lo contrario usar ruta local
    # IMPORTANTE: Asegúrate de que tu modelo tenga el campo 'url'
    file_url = db_file.url if hasattr(db_file, 'url') and db_file.url else db_file.ruta_archivo

    if not file_url:
        raise HTTPException(status_code=400, detail="El archivo no tiene una ruta o URL válida")

    try:
        # 2. CASO AWS S3: Si es una URL absoluta
        if file_url.startswith("http"):
            response = requests.get(file_url)
            if response.status_code != 200:
                raise HTTPException(status_code=404, detail="No se pudo obtener el archivo desde S3")
            content = response.text
            
        # 3. CASO LOCAL: Si es una ruta de archivo en el servidor
        else:
            if not os.path.exists(file_url):
                raise HTTPException(status_code=404, detail="Archivo local no encontrado")
            with open(file_url, 'r', encoding='utf-8') as f:
                content = f.read()

        return {
            "id": db_file.id,
            "nombre": db_file.nombre_archivo,
            "contenido": content,
            "tipo": db_file.tipo_archivo
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error al procesar el archivo: {str(e)}")


@app.delete("/files/{file_id}")
def delete_file(file_id: int, db: Session = Depends(database.get_db)):
    db_file = db.query(models.File).filter(models.File.id == file_id).first()
    if not db_file:
        raise HTTPException(status_code=404, detail="Archivo no encontrado")
    
    # Eliminar archivo físico
    if os.path.exists(db_file.ruta_archivo):
        os.remove(db_file.ruta_archivo)
    
    # Eliminar registro de BD
    db.delete(db_file)
    db.commit()
    
    print(f"  Archivo {file_id} eliminado")
    return {"message": "Archivo eliminado"}


@app.get("/check")
def check():
    """Endpoint de verificación de estado"""
    return 'OK', 200


# if __name__ == "__main__":
#     uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)


if __name__ == "__main__":
    import uvicorn
    # Nota que aquí usamos "main:app" (nombre del archivo : nombre de la variable FastAPI)
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
from fastapi import FastAPI, Depends, HTTPException, UploadFile, File as FastFile
from sqlalchemy.orm import Session
import shutil
import os
import uvicorn
import models
import schemas
import auth
import database

app = FastAPI()

# importaciones
# pip install fastapi uvicorn sqlalchemy psycopg2 passlib[bcrypt] python-multipart

# --- REGISTRO Y LOGIN ---

@app.post("/register")
def register(user_data: schemas.UserCreate, db: Session = Depends(database.get_db)):
    # LOGS DE DEPURACIÓN
    print("[DEBUG] user_data:", user_data)
    print("[DEBUG] user_data.password:", user_data.password)
    print("[DEBUG] type(user_data.password):", type(user_data.password))
    print("[DEBUG] len(user_data.password):", len(user_data.password) if isinstance(user_data.password, str) else 'NO ES STRING') 

    # Verificar si el usuario ya existe
    db_user = db.query(models.User).filter(models.User.username == user_data.username).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Username ya registrado")

    hashed_pwd = auth.get_password_hash(user_data.password)
    new_user = models.User(
        username=user_data.username,
        email=user_data.email,
        password_hash=hashed_pwd
    )
    db.add(new_user)
    db.commit()
    return {"message": "Usuario creado con éxito"}

@app.post("/login")
def login(data: schemas.LoginData, db: Session = Depends(database.get_db)):
    user = db.query(models.User).filter(models.User.username == data.username).first()
    if not user or not auth.verify_password(data.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Credenciales incorrectas")
    return {"message": "Login exitoso", "user_id": user.id}

# --- SECCIÓN DE TAREAS ---

@app.post("/tasks")
def create_task(task: schemas.TaskCreate, db: Session = Depends(database.get_db)):
    new_task = models.Task(**task.dict())
    db.add(new_task)
    db.commit()
    return new_task

@app.get("/tasks/{user_id}")
def list_tasks(user_id: str, db: Session = Depends(database.get_db)):
    return db.query(models.Task).filter(models.Task.usuario_id == user_id).all()

@app.put("/tasks/{task_id}")
def update_task(task_id: int, task_update: schemas.TaskUpdate, db: Session = Depends(database.get_db)):
    db_task = db.query(models.Task).filter(models.Task.id == task_id).first()
    if not db_task:
        raise HTTPException(status_code=404, detail="Tarea no encontrada")
    
    for key, value in task_update.dict(exclude_unset=True).items():
        setattr(db_task, key, value)
    
    db.commit()
    return {"message": "Tarea actualizada"}

# --- SECCIÓN DE ARCHIVOS ---

UPLOAD_DIR = "uploads"

@app.post("/upload/{user_id}")
async def upload_file(user_id: str, file: UploadFile = FastFile(...), db: Session = Depends(database.get_db)):
    file_path = os.path.join(UPLOAD_DIR, file.filename)
    
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    
    new_file = models.File(
        usuario_id=user_id,
        nombre_archivo=file.filename,
        tipo_archivo=file.content_type,
        ruta_archivo=file_path
    )
    db.add(new_file)
    db.commit()
    return {"message": "Archivo cargado"}




if __name__ == "__main__":
    # host "0.0.0.0" permite conexiones externas (necesario para cuando uses AWS)
    # port 8000 es el estándar de FastAPI
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)

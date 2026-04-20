# app/extensions.py
from flask import Flask
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
from flask_socketio import SocketIO
from dotenv import load_dotenv
import os

# Cargar variables de entorno
load_dotenv()

# Inicializar extensiones
db = SQLAlchemy()
socketio = SocketIO(cors_allowed_origins="*")

def create_app():
    app = Flask(__name__)
    
    # Configuración
    app.config['SECRET_KEY'] = os.getenv('SECRET_KEY', 'dev')
    app.config['SQLALCHEMY_DATABASE_URI'] = os.getenv('DATABASE_URL')
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
    
    # Configurar CORS - Permitir frontend
    CORS(app, 
         origins=["http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:3000"],
         supports_credentials=True,
         allow_headers=["Content-Type", "Authorization", "Access-Control-Allow-Credentials"],
         methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"])
    
    # Inicializar extensiones con la app
    db.init_app(app)
    socketio.init_app(app, cors_allowed_origins="*")
    
    # Crear tablas si no existen
    with app.app_context():
        # Importar modelos antes de create_all para registrar metadata completa.
        from app import models  # noqa: F401
        db.create_all()
        print("✅ Base de datos inicializada")
    
    # Importar y registrar blueprints - Cambiar de app.api a app.routes
    from app.routes import register_blueprints
    register_blueprints(app)
    
    @app.route('/')
    def index():
        return {'message': 'API de Red Social funcionando'}
    
    return app
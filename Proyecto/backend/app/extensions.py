import os
from flask_sqlalchemy import SQLAlchemy
from flask_socketio import SocketIO
from flask import Flask
from dotenv import load_dotenv

# Cargar variables de entorno
load_dotenv()

db = SQLAlchemy()
socketio = SocketIO(cors_allowed_origins="*")

def create_app():
    app = Flask(__name__)
    app.config['SQLALCHEMY_DATABASE_URI'] = os.getenv('DATABASE_URL', 'sqlite:///../database/app.db')
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
    db.init_app(app)
    socketio.init_app(app)

    # Registrar blueprints aquí
    from app.routes import register_blueprints
    register_blueprints(app)

    return app

# app/__init__.py
from flask import Flask
from flask_cors import CORS
from flask_socketio import SocketIO
from .routes import register_blueprints
import os

# Inicializar SocketIO
socketio = SocketIO(cors_allowed_origins="*")

def create_app():
    app = Flask(__name__)
    
    # Configuración
    app.config['SECRET_KEY'] = os.getenv('SECRET_KEY', 'dev')
    
    # Configuración CORS completa
    CORS(app, 
         origins=["http://localhost:5173", "http://127.0.0.1:5173"],
         supports_credentials=True,
         allow_headers=["Content-Type", "Authorization", "Access-Control-Allow-Credentials","X-Requested-With"],
         methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
         expose_headers=["Content-Type", "Authorization"])
    
    # Registrar blueprints
    register_blueprints(app)
    
    # Inicializar SocketIO con la app
    socketio.init_app(app, cors_allowed_origins="*")
    
    @app.route('/')
    def index():
        return {'message': 'API de Red Social funcionando'}
    
    # Imprimir rutas registradas para debug
    print("\n📋 RUTAS REGISTRADAS:")
    for rule in app.url_map.iter_rules():
        methods = ','.join(sorted(rule.methods - {'HEAD', 'OPTIONS'}))
        print(f"  {rule.endpoint:40s} {methods:10s} -> {rule}")
    
    return app

# Para ejecución directa
if __name__ == '__main__':
    app = create_app()
    socketio.run(app, debug=True, host='0.0.0.0', port=5000)
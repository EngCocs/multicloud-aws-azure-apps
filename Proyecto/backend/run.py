# run.py (en la raíz de backend, junto a la carpeta app/)
from app.extensions import create_app, socketio
from flask import send_from_directory
from flask_cors import CORS 
import os

app = create_app()
CORS(app)  # 2. Habilita CORS para todas las rutas y orígenes

# Crear directorio para uploads si no existe
os.makedirs('uploads/perfil', exist_ok=True)

# Servir archivos subidos
@app.route('/uploads/perfil/<path:filename>')
def uploaded_file(filename):
    return send_from_directory('uploads/perfil', filename)

@app.route('/check', methods=['GET'])
def check():
    """Endpoint de verificación de estado"""
    return 'OK', 200

if __name__ == "__main__":
    print(" Servidor iniciando en http://localhost:5000")
    socketio.run(app, debug=True, host='0.0.0.0', port=5000)
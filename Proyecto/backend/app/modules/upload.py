# app/modules/upload.py
from flask import Blueprint, request, jsonify
import os
import uuid
from werkzeug.utils import secure_filename

upload_bp = Blueprint('upload', __name__)

# Configuración
UPLOAD_FOLDER = 'uploads/perfil'
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'webp'}

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

@upload_bp.route('/upload/foto-perfil', methods=['POST', 'OPTIONS'])
def upload_foto_perfil():
    # Manejar preflight CORS
    if request.method == 'OPTIONS':
        response = jsonify({'message': 'OK'})
        response.headers.add('Access-Control-Allow-Origin', '*')
        response.headers.add('Access-Control-Allow-Headers', 'Content-Type')
        response.headers.add('Access-Control-Allow-Methods', 'POST')
        return response
    
    try:
        # Crear directorio si no existe
        os.makedirs(UPLOAD_FOLDER, exist_ok=True)
        
        if 'foto' not in request.files:
            return jsonify({'error': 'No se encontró el archivo'}), 400
        
        file = request.files['foto']
        
        if file.filename == '':
            return jsonify({'error': 'No se seleccionó ningún archivo'}), 400
        
        if file and allowed_file(file.filename):
            # Generar nombre único
            ext = file.filename.rsplit('.', 1)[1].lower()
            filename = f"{uuid.uuid4().hex}.{ext}"
            
            # Guardar archivo
            filepath = os.path.join(UPLOAD_FOLDER, filename)
            file.save(filepath)
            
            # URL pública
            url = f"/uploads/perfil/{filename}"
            
            response = jsonify({
                'url': url,
                'message': 'Foto subida exitosamente'
            })
            response.headers.add('Access-Control-Allow-Origin', '*')
            return response, 200
        
        return jsonify({'error': 'Tipo de archivo no permitido'}), 400
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500
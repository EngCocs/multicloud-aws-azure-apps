# app/modules/registro.py
from flask import Blueprint, request, jsonify
from app.extensions import db
from app.models import Usuario
from werkzeug.security import generate_password_hash

registro_bp = Blueprint('registro', __name__)

@registro_bp.route('/registro', methods=['POST', 'OPTIONS'])
def registrar_usuario():
    # Manejar preflight CORS
    if request.method == 'OPTIONS':
        response = jsonify({'message': 'OK'})
        response.headers.add('Access-Control-Allow-Origin', '*')
        response.headers.add('Access-Control-Allow-Headers', 'Content-Type')
        response.headers.add('Access-Control-Allow-Methods', 'POST')
        return response
    
    try:
        data = request.get_json()
        print("Datos recibidos:", data)  # Para debugging
        
        required_fields = ['nombre_completo', 'correo', 'dpi', 'username', 'cognito_id', 'password_hash']
        
        for field in required_fields:
            if field not in data or not data[field]:
                return jsonify({'error': f'El campo {field} es obligatorio'}), 400

        # Validar unicidad
        if Usuario.query.filter_by(correo=data['correo']).first():
            return jsonify({'error': 'El correo ya está registrado'}), 400
        if Usuario.query.filter_by(cognito_id=data['cognito_id']).first():
            return jsonify({'error': 'El cognito_id ya está registrado'}), 400
        if Usuario.query.filter_by(dpi=data['dpi']).first():
            return jsonify({'error': 'El DPI ya está registrado'}), 400
        if Usuario.query.filter_by(username=data['username']).first():
            return jsonify({'error': 'El nombre de usuario ya está registrado'}), 400

        # Encriptar contraseña
        password_hash = generate_password_hash(data['password_hash'])
        
        nuevo_usuario = Usuario(
            nombre_completo=data['nombre_completo'],
            correo=data['correo'],
            dpi=data['dpi'],
            username=data['username'],
            cognito_id=data['cognito_id'],
            password_hash=password_hash,
            foto_perfil_url=data.get('foto_perfil_url', ''),
        )
        
        db.session.add(nuevo_usuario)
        db.session.commit()
        
        response = jsonify({'message': 'Usuario registrado exitosamente'})
        response.headers.add('Access-Control-Allow-Origin', '*')
        return response, 201
        
    except Exception as e:
        print("Error en registro:", str(e))
        db.session.rollback()
        return jsonify({'error': str(e)}), 500
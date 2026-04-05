
from flask import Blueprint, request, jsonify
from app.extensions import db
from app.models import Usuario
from werkzeug.security import generate_password_hash
# Aquí se importarán los servicios de AWS Cognito y Rekognition

registro_bp = Blueprint('registro', __name__)

@registro_bp.route('/registro', methods=['POST'])
def registrar_usuario():
    data = request.json
    required_fields = ['nombre_completo', 'correo', 'dpi', 'username', 'cognito_id', 'password_hash', 'foto_perfil_url']
    for field in required_fields:
        if field not in data or not data[field]:
            return jsonify({'error': f'El campo {field} es obligatorio'}), 400

    # Validar que el correo, dpi, cognito_id y username sean únicos
    if Usuario.query.filter_by(correo=data['correo']).first():
        return jsonify({'error': 'El correo ya está registrado'}), 400
    if Usuario.query.filter_by(cognito_id=data['cognito_id']).first():
        return jsonify({'error': 'El cognito_id ya está registrado'}), 400
    if Usuario.query.filter_by(dpi=data['dpi']).first():
        return jsonify({'error': 'El DPI ya está registrado'}), 400
    if Usuario.query.filter_by(username=data['username']).first():
        return jsonify({'error': 'El nombre de usuario ya está registrado'}), 400

    # Encriptar la contraseña antes de guardar
    password_hash = generate_password_hash(data['password_hash'])
    nuevo_usuario = Usuario(
        nombre_completo=data['nombre_completo'],
        correo=data['correo'],
        dpi=data['dpi'],
        username=data['username'],
        cognito_id=data['cognito_id'],
        password_hash=password_hash,
        foto_perfil_url=data['foto_perfil_url'],
    )
    db.session.add(nuevo_usuario)
    db.session.commit()
    return jsonify({'message': 'Usuario registrado exitosamente'}), 201
